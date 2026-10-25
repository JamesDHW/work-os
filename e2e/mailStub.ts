import { createServer, type Server, type Socket } from "net";

import { MAIL_STUB_INCOMING } from "./e2e.constants.ts";

// Just enough IMAP (for imapflow) and SMTP (for nodemailer) for the email package: one INBOX that receives one message
// from its second SELECT on, a Drafts folder that keeps what is appended, and an SMTP server that keeps what is sent.

export type SentMail = { readonly subject: string; readonly text: string };

export type MailStub = {
  readonly sentMessages: readonly SentMail[];
  readonly drafts: readonly string[];
  readonly close: () => Promise<void>;
};

type StoredMessage = { readonly uid: number; readonly source: string };

const FOLDERS = ['(\\HasNoChildren) "/" INBOX', '(\\HasNoChildren \\Drafts) "/" Drafts', '(\\HasNoChildren \\Archive) "/" Archive'];

const parseRange = (range: string, maxUid: number): readonly number[] => {
  const [startText = "1", endText = startText] = range.split(":");
  const start = Number(startText);
  const end = endText === "*" ? Math.max(maxUid, start) : Number(endText);
  return Array.from({ length: Math.max(0, end - start + 1) }, (_unused, index) => start + index);
};

const isPastEnd = (found: readonly StoredMessage[], range: string, maxUid: number): boolean => found.length === 0 && range.endsWith(":*") && maxUid > 0;

const fetchResponse = (messages: readonly StoredMessage[], range: string, partial: number): string => {
  const maxUid = messages.at(-1)?.uid ?? 0;
  const wanted = parseRange(range, maxUid);
  const found = messages.filter((message) => wanted.includes(message.uid));
  // As on a real server, `n:*` past the end still returns the newest message.
  const answered = isPastEnd(found, range, maxUid) ? messages.slice(-1) : found;
  return answered
    .map((message) => {
      const body = Buffer.from(message.source).subarray(0, partial);
      return `* ${String(messages.indexOf(message) + 1)} FETCH (UID ${String(message.uid)} BODY[]<0> {${String(body.length)}}\r\n${body.toString("utf8")})\r\n`;
    })
    .join("");
};

type ImapCommand = { readonly tag: string; readonly command: string; readonly rest: string; readonly literal: string | null };

/** Splits the buffer at the next complete command, whose literals ({n}) have all arrived; null while one is incomplete. */
type Taken = { readonly kind: "incomplete" } | { readonly kind: "awaitingLiteral" } | { readonly kind: "command"; readonly command: ImapCommand; readonly remaining: string };

const takeCommand = (text: string): Taken => {
  const end = text.indexOf("\r\n");
  if (end === -1) return { kind: "incomplete" };
  const line = text.slice(0, end);
  const literalSize = /\{(\d+)\}$/u.exec(line)?.[1];
  if (literalSize === undefined) {
    const [tag = "*", command = "", ...rest] = line.split(" ");
    return { kind: "command", command: { tag, command: command.toUpperCase(), rest: rest.join(" "), literal: null }, remaining: text.slice(end + 2) };
  }

  const after = Buffer.from(text.slice(end + 2));
  const size = Number(literalSize);
  if (after.length < size + 2) return { kind: "awaitingLiteral" };
  const [tag = "*", command = ""] = line.split(" ");
  const literal = after.subarray(0, size).toString("utf8");
  const remaining = after.subarray(size).toString("utf8").replace(/^[^\r\n]*\r\n/u, "");
  return { kind: "command", command: { tag, command: command.toUpperCase(), rest: line, literal }, remaining };
};

const subjectOf = (message: string): string => /^Subject: (.*)$/mu.exec(message)?.[1]?.trim() ?? "";

const textOf = (message: string): string => message.split(/\r?\n\r?\n/u).slice(1).join("\n\n").trim();

const isGreeting = (verb: string): boolean => verb === "EHLO" || verb === "HELO";

const listen = async (server: Server, port: number): Promise<void> => new Promise((resolve) => server.listen(port, "127.0.0.1", resolve));

const closeServer = async (server: Server): Promise<void> => new Promise((resolve) => server.close(() => resolve()));

export const startMailStub = async (imapPort: number, smtpPort: number): Promise<MailStub> => {
  const inbox: StoredMessage[] = [];
  const drafts: string[] = [];
  const sentMessages: SentMail[] = [];
  const counters = { selects: 0 };

  const select = (tag: string): string => {
    counters.selects += 1;
    if (counters.selects === 2) {
      inbox.push({ uid: 1, source: MAIL_STUB_INCOMING });
    }
    const uidNext = (inbox.at(-1)?.uid ?? 0) + 1;
    return `* FLAGS (\\Seen \\Draft)\r\n* ${String(inbox.length)} EXISTS\r\n* 0 RECENT\r\n* OK [UIDVALIDITY 7] ok\r\n* OK [UIDNEXT ${String(uidNext)}] ok\r\n${tag} OK [READ-WRITE] done\r\n`;
  };

  const list = ({ tag, command, rest }: ImapCommand): string => {
    // `LIST "" ""` asks only for the hierarchy delimiter.
    if (rest.trim() === '"" ""') return `* ${command} (\\Noselect) "/" ""\r\n${tag} OK done\r\n`;
    return `${FOLDERS.map((folder) => `* ${command} ${folder}\r\n`).join("")}${tag} OK done\r\n`;
  };

  const uidCommand = ({ tag, rest }: ImapCommand): string => {
    const [subcommand = "", range = "", ...items] = rest.split(" ");
    if (subcommand.toUpperCase() !== "FETCH") return `${tag} OK done\r\n`;
    const partial = Number(/<0\.(\d+)>/u.exec(items.join(" "))?.[1] ?? "1000000");
    return `${fetchResponse(inbox, range, partial)}${tag} OK done\r\n`;
  };

  const answerImap = (command: ImapCommand): string => {
    const { tag } = command;
    switch (command.command) {
      case "CAPABILITY":
        return `* CAPABILITY IMAP4rev1 UIDPLUS MOVE\r\n${tag} OK done\r\n`;
      case "ID":
        return `* ID NIL\r\n${tag} OK done\r\n`;
      case "NAMESPACE":
        return `* NAMESPACE (("" "/")) NIL NIL\r\n${tag} OK done\r\n`;
      case "LIST":
      case "LSUB":
        return list(command);
      case "SELECT":
      case "EXAMINE":
        return select(tag);
      case "STATUS":
        return `* STATUS INBOX (MESSAGES ${String(inbox.length)} UNSEEN ${String(inbox.length)})\r\n${tag} OK done\r\n`;
      case "UID":
        return uidCommand(command);
      case "APPEND":
        drafts.push(command.literal ?? "");
        return `${tag} OK [APPENDUID 7 ${String(drafts.length)}] done\r\n`;
      case "LOGOUT":
        return `* BYE bye\r\n${tag} OK done\r\n`;
      default:
        return `${tag} OK done\r\n`;
    }
  };

  const serveImap = (socket: Socket): void => {
    const buffer = { text: "", hasContinued: false };
    const drain = (): void => {
      const next = takeCommand(buffer.text);
      switch (next.kind) {
        case "incomplete":
          return undefined;
        case "awaitingLiteral":
          return askForLiteral();
        case "command":
          return answer(next);
        default:
          return next satisfies never;
      }
    };
    const askForLiteral = (): void => {
      if (buffer.hasContinued) return;
      buffer.hasContinued = true;
      socket.write("+ go ahead\r\n");
    };
    const answer = (next: Extract<Taken, { readonly kind: "command" }>): void => {
      buffer.text = next.remaining;
      buffer.hasContinued = false;
      socket.write(answerImap(next.command));
      if (next.command.command === "LOGOUT") {
        socket.end();
        return;
      }
      drain();
    };
    socket.on("error", () => undefined);
    socket.on("data", (chunk: Buffer) => {
      buffer.text += chunk.toString("utf8");
      drain();
    });
    socket.write("* OK [CAPABILITY IMAP4rev1 UIDPLUS MOVE] work-os mail stub ready\r\n");
  };

  type SmtpStep = { readonly reply: string; readonly isAuth: boolean; readonly isData: boolean };

  // While waiting for AUTH PLAIN's credentials, the next line is them.
  const answerSmtp = (line: string, isAuth: boolean): SmtpStep => {
    const verb = (line.split(" ")[0] ?? "").toUpperCase();
    if (isAuth) return { reply: "235 accepted\r\n", isAuth: false, isData: false };
    if (isGreeting(verb)) return { reply: "250-work-os\r\n250-AUTH PLAIN LOGIN\r\n250 OK\r\n", isAuth: false, isData: false };
    switch (verb) {
      case "AUTH":
        return line.split(" ").length < 3 ? { reply: "334 \r\n", isAuth: true, isData: false } : { reply: "235 accepted\r\n", isAuth: false, isData: false };
      case "DATA":
        return { reply: "354 go ahead\r\n", isAuth: false, isData: true };
      case "QUIT":
        return { reply: "221 bye\r\n", isAuth: false, isData: false };
      default:
        return { reply: "250 OK\r\n", isAuth: false, isData: false };
    }
  };

  const serveSmtp = (socket: Socket): void => {
    const session = { buffer: "", isData: false, isAuth: false };
    const drain = (): void => {
      if (session.isData) {
        const end = session.buffer.indexOf("\r\n.\r\n");
        if (end === -1) return;
        const message = session.buffer.slice(0, end);
        session.buffer = session.buffer.slice(end + 5);
        session.isData = false;
        sentMessages.push({ subject: subjectOf(message), text: textOf(message) });
        socket.write("250 queued\r\n");
        drain();
        return;
      }
      const end = session.buffer.indexOf("\r\n");
      if (end === -1) return;
      const line = session.buffer.slice(0, end);
      session.buffer = session.buffer.slice(end + 2);
      const step = answerSmtp(line, session.isAuth);
      session.isAuth = step.isAuth;
      session.isData = step.isData;
      socket.write(step.reply);
      drain();
    };
    socket.on("error", () => undefined);
    socket.on("data", (chunk: Buffer) => {
      session.buffer += chunk.toString("utf8");
      drain();
    });
    socket.write("220 work-os mail stub ESMTP\r\n");
  };

  const imap = createServer(serveImap);
  const smtp = createServer(serveSmtp);
  await Promise.all([listen(imap, imapPort), listen(smtp, smtpPort)]);
  const close = async (): Promise<void> => {
    await Promise.all([closeServer(imap), closeServer(smtp)]);
  };
  return { sentMessages, drafts, close };
};
