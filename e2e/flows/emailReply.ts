import { expect, type Page } from "@playwright/test";

import { MAIL_STUB_IMAP_PORT, MAIL_STUB_SMTP_PORT, RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { startMailStub } from "../mailStub.ts";
import { addConnection, createTrigger, openSection } from "../workOsPage.ts";

/** A new email starts a draft reply; once its exact text is approved, it is sent over SMTP as a threaded reply. */
export const replyToEmail = async (page: Page, stubs: Set<{ readonly close: () => Promise<void> }>): Promise<void> => {
  const mail = await startMailStub(MAIL_STUB_IMAP_PORT, MAIL_STUB_SMTP_PORT);
  stubs.add(mail);
  const prompt = "Reply to the email {{signal.payload.uid}} from {{signal.payload.from}}: {{signal.title}}";
  await createTrigger(page, { name: "Email replies", standard: "reply-to-email", autonomy: "Draft", prompt, source: "email", signalKind: "email.received" });
  await addConnection(page, "Email", "Ada's mail", {
    "IMAP host": "127.0.0.1",
    "IMAP port": String(MAIL_STUB_IMAP_PORT),
    Username: "ada@example.test",
    "App password": "app-password",
    "SMTP port": String(MAIL_STUB_SMTP_PORT),
  });
  const card = page.getByRole("region", { name: "Email", exact: true });
  await card.getByRole("button", { name: "Test" }).click();
  await expect(card).toContainText("Signed in as ada@example.test");

  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /email\.message\.send/u }).click({ timeout: RUN_TIMEOUT_MS });
  await page.getByRole("button", { name: "Approve once" }).click();
  await expect.poll(() => mail.sentMessages, { timeout: RUN_TIMEOUT_MS }).toEqual([{ subject: "Re: Can we move Thursday's review?", text: "Friday at ten works for me." }]);
};
