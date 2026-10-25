import { attempt } from "@work-os/sdk/attempt";
import { CapabilityError } from "@work-os/sdk/CapabilityError";

/** What work-os reads from a message: the envelope headers and the start of its plain text. */
export type ParsedMessage = {
  readonly from: string;
  readonly to: readonly string[];
  readonly cc: readonly string[];
  readonly subject: string;
  readonly messageId: string | null;
  readonly inReplyTo: string | null;
  readonly references: readonly string[];
  readonly date: string | null;
  readonly text: string;
};

type Headers = ReadonlyMap<string, string>;

const decodeBase64 = (text: string): string => Buffer.from(text.replaceAll(/\s+/gu, ""), "base64").toString("utf8");

const decodeQuotedPrintable = (text: string, isHeader: boolean): string => {
  const unwrapped = (isHeader ? text.replaceAll("_", " ") : text).replaceAll(/=\r?\n/gu, "");
  const percentEncoded = unwrapped.replaceAll("%", "%25").replaceAll(/=([0-9A-Fa-f]{2})/gu, (_match, hex: string) => `%${hex}`);
  // Text that is not UTF-8 (Latin-1 without a charset change) stays as it came rather than failing the read.
  const decoded = attempt("Decoding quoted-printable text", () => decodeURIComponent(percentEncoded));
  return decoded instanceof CapabilityError ? unwrapped : decoded;
};

/** RFC 2047 encoded words such as =?UTF-8?B?…?= in a header. */
const decodeWords = (value: string): string =>
  value.replaceAll(/=\?[^?]+\?([BbQq])\?([^?]*)\?=(\s+(?==\?))?/gu, (_match, encoding: string, encoded: string) => decodeWord(encoding, encoded));

const decodeWord = (encoding: string, encoded: string): string => {
  if (encoding.toUpperCase() === "B") return decodeBase64(encoded);

  return decodeQuotedPrintable(encoded, true);
};

const parseHeaders = (block: string): Headers => {
  const unfolded = block.replaceAll(/\r?\n[ \t]+/gu, " ");
  const entries = unfolded.split(/\r?\n/u).flatMap((line) => {
    const colon = line.indexOf(":");
    return colon <= 0 ? [] : [[line.slice(0, colon).trim().toLowerCase(), decodeWords(line.slice(colon + 1).trim())] as const];
  });
  return new Map(entries.toReversed());
};

const splitHead = (source: string): { readonly head: string; readonly body: string } => {
  const separator = /\r?\n\r?\n/u.exec(source);
  if (separator === null) return { head: source, body: "" };

  return { head: source.slice(0, separator.index), body: source.slice(separator.index + separator[0].length) };
};

const decodeBody = (body: string, headers: Headers): string => {
  switch ((headers.get("content-transfer-encoding") ?? "").toLowerCase()) {
    case "base64":
      return decodeBase64(body);
    case "quoted-printable":
      return decodeQuotedPrintable(body, false);
    default:
      return body;
  }
};

const boundaryOf = (contentType: string): string | null => /boundary="?([^";]+)"?/iu.exec(contentType)?.[1] ?? null;

/** The first text/plain part, looking inside nested multiparts; HTML-only messages give their text with tags removed. */
const plainText = (body: string, headers: Headers): string => {
  const contentType = headers.get("content-type") ?? "text/plain";
  const boundary = boundaryOf(contentType);
  if (boundary === null) {
    const decoded = decodeBody(body, headers);
    return /text\/html/iu.test(contentType) ? decoded.replaceAll(/<[^>]+>/gu, " ").replaceAll(/\s+/gu, " ").trim() : decoded;
  }

  const parts = body.split(`--${boundary}`).slice(1).filter((part) => !part.startsWith("--"));
  const texts = parts.map((part) => {
    const { head, body: partBody } = splitHead(part.replace(/^\r?\n/u, ""));
    const partHeaders = parseHeaders(head);
    return { isPlain: /text\/plain/iu.test(partHeaders.get("content-type") ?? "text/plain"), text: plainText(partBody, partHeaders) };
  });
  return (texts.find((part) => part.isPlain) ?? texts[0])?.text ?? "";
};

const addressList = (value: string | undefined): readonly string[] =>
  (value ?? "")
    .split(/,(?=(?:[^"]*"[^"]*")*[^"]*$)/u)
    .map((address) => address.trim())
    .filter((address) => address.length > 0);

const messageIds = (value: string | undefined): readonly string[] => (value ?? "").match(/<[^>]+>/gu) ?? [];

/** Headers and plain text from a message's source, which may be cut off after its first few kilobytes. */
export const parseMessage = (source: string): ParsedMessage => {
  const { head, body } = splitHead(source);
  const headers = parseHeaders(head);
  return {
    from: headers.get("from") ?? "",
    to: addressList(headers.get("to")),
    cc: addressList(headers.get("cc")),
    subject: headers.get("subject") ?? "",
    messageId: messageIds(headers.get("message-id"))[0] ?? null,
    inReplyTo: messageIds(headers.get("in-reply-to"))[0] ?? null,
    references: messageIds(headers.get("references")),
    date: headers.get("date") ?? null,
    text: plainText(body, headers).trim(),
  };
};

/** The bare address in `Name <address>` or `address`, lower-cased. */
export const bareAddress = (address: string): string => (/<([^>]+)>/u.exec(address)?.[1] ?? address).trim().toLowerCase();

/** The display name in `Name <address>`, or the address. */
export const displayName = (address: string): string => {
  const name = /^"?([^"<]+?)"?\s*</u.exec(address)?.[1]?.trim() ?? "";
  return name.length === 0 ? bareAddress(address) : name;
};
