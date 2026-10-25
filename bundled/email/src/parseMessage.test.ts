import { describe, expect, it } from "vitest";

import { bareAddress, displayName, parseMessage } from "./parseMessage.ts";

const multipart = [
  "From: =?UTF-8?B?Qm9iIFNtaXRo?= <bob@acme.test>",
  "To: Ada <ada@example.test>, \"Lovelace, Ada\" <ada2@example.test>",
  "Subject: =?UTF-8?Q?Invoice_for_October_=E2=80=94_due?=",
  "Message-ID: <m1@acme.test>",
  "References: <m0@acme.test>",
  " <m00@acme.test>",
  "Content-Type: multipart/alternative; boundary=\"b1\"",
  "",
  "--b1",
  "Content-Type: text/plain; charset=utf-8",
  "Content-Transfer-Encoding: quoted-printable",
  "",
  "Hi Ada, the invoice is attached =E2=80=94 can you pay by Friday?=",
  "",
  "--b1",
  "Content-Type: text/html",
  "",
  "<p>Hi</p>",
  "--b1--",
].join("\r\n");

describe("parseMessage", () => {
  it("decodes encoded headers, folded references and the plain-text part", () => {
    expect(parseMessage(multipart)).toEqual({
      from: "Bob Smith <bob@acme.test>",
      to: ["Ada <ada@example.test>", "\"Lovelace, Ada\" <ada2@example.test>"],
      cc: [],
      subject: "Invoice for October — due",
      messageId: "<m1@acme.test>",
      inReplyTo: null,
      references: ["<m0@acme.test>", "<m00@acme.test>"],
      date: null,
      text: "Hi Ada, the invoice is attached — can you pay by Friday?",
    });
  });

  it("reads a single-part message cut off mid-body", () => {
    expect(parseMessage("Subject: Lunch\r\n\r\nAre you free at one? I was thinking of the pl").text).toBe("Are you free at one? I was thinking of the pl");
  });

  it("splits names from addresses", () => {
    expect(bareAddress("Bob <Bob@Acme.test>")).toBe("bob@acme.test");
    expect(displayName("\"Bob Smith\" <bob@acme.test>")).toBe("Bob Smith");
    expect(displayName("bob@acme.test")).toBe("bob@acme.test");
  });
});
