import { expect, type Page } from "@playwright/test";

import { RUN_TIMEOUT_MS, SLACK_STUB_PORT } from "../e2e.constants.ts";
import { startSlackStub, type SlackStub } from "../slackStub.ts";
import { addConnection, createTrigger, openSection } from "../workOsPage.ts";

/** A Slack mention fires a draft run whose reply waits for approval, then the Home agent routes the channel to a project. */
export const replyToSlackMention = async (page: Page, stubs: Set<{ readonly close: () => Promise<void> }>): Promise<void> => {
  const slack: SlackStub = await startSlackStub(SLACK_STUB_PORT);
  stubs.add(slack);
  const prompt = "Reply in Slack to {{signal.title}} (channel {{signal.payload.channel}}, thread {{signal.payload.threadTs}})";
  await createTrigger(page, { name: "Slack mentions", standard: "reply-to-slack", autonomy: "Draft", prompt, source: "slack", signalKind: "slack.mentioned" });
  await addConnection(page, "Slack", "Acme Slack", { "Bot token": "xoxb-e2e" });
  const card = page.getByRole("region", { name: "Slack", exact: true });
  await card.getByRole("button", { name: "Test" }).click();
  await expect(card).toContainText("Signed in as ada in Acme.");

  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /slack\.message\.send/u }).click({ timeout: RUN_TIMEOUT_MS });
  await page.getByRole("button", { name: "Approve once" }).click();
  await expect.poll(() => slack.postedMessages, { timeout: RUN_TIMEOUT_MS }).toEqual(["Looking at the deploy now."]);

  await openSection(page, "Home");
  const unrouted = page.getByRole("region", { name: "Not in a project" });
  await expect(unrouted).toContainText("slack channel C1");
  await unrouted.getByRole("button", { name: "Route" }).click();
  const proposal = page.getByRole("region", { name: /Home agent: workos\.routing\.save on slack-general\?/u });
  await proposal.getByRole("button", { name: "Approve" }).click({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByText("Saved: Slack #general now goes to Demo.")).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByRole("region", { name: "Not in a project" })).toHaveCount(0, { timeout: RUN_TIMEOUT_MS });
};
