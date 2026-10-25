import { expect, type Page } from "@playwright/test";

import { RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { openSection, startRun } from "../workOsPage.ts";

/** D72: a run's question is a Question, cannot be dismissed while the run waits, and closes as "Run stopped" when the run stops. */
export const closeItemsWithTheirRun = async (page: Page): Promise<void> => {
  await startRun(page, "Wait for my answer");
  const runAddress = page.url();
  await openSection(page, "Inbox");
  const items = page.getByRole("list", { name: "Inbox items" });
  await page.getByRole("tab", { name: /Questions/u }).click();
  await items.getByRole("link", { name: /Which branch should I use\?/u }).click({ timeout: RUN_TIMEOUT_MS });
  const question = page.getByRole("region", { name: "Which branch should I use?" });
  await expect(question).toContainText("Question");
  await expect(question.getByRole("button", { name: "Dismiss" })).toHaveCount(0);
  await page.getByRole("tab", { name: /Approvals/u }).click();
  await expect(items.getByRole("link", { name: /Which branch should I use\?/u })).toHaveCount(0);

  await page.goto(runAddress);
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.getByText("Stopped", { exact: true }).first()).toBeVisible({ timeout: RUN_TIMEOUT_MS });

  await openSection(page, "Inbox");
  await page.getByRole("tab", { name: /Handled/u }).click();
  const handled = items.getByRole("link", { name: /Which branch should I use\?/u });
  await expect(handled).toContainText("Run stopped");
  await handled.click();
  await expect(page.getByRole("region", { name: "Which branch should I use?" })).toContainText("Run stopped");
};
