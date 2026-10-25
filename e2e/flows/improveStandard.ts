import { expect, type Page } from "@playwright/test";

import { RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { openSection, startRun } from "../workOsPage.ts";

const openTaskStandard = async (page: Page): Promise<void> => {
  await openSection(page, "Standards");
  await page.getByRole("link", { name: "task", exact: true }).first().click();
  await expect(page.getByRole("heading", { name: "task" })).toBeVisible();
};

/** Raising a standard's autonomy asks for confirmation against its recent record, and is kept as an observation. */
export const raiseAutonomy = async (page: Page): Promise<void> => {
  await openTaskStandard(page);
  await page.getByRole("radiogroup", { name: "Autonomy" }).getByRole("radio", { name: "Trusted" }).click();
  const dialog = page.getByRole("dialog", { name: "Raise to Trusted?" });
  await expect(dialog).toContainText(/Of its last \d+ runs/u);
  await dialog.getByRole("button", { name: "Raise to Trusted" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved task and committed it to the workspace package.")).toBeVisible();

  await page.getByRole("tab", { name: "What went wrong" }).click();
  await expect(page.getByRole("region", { name: "Autonomy changes" })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
};

/** improve-standard proposes a change citing an observation; once approved, the standard shows it as its last change. */
export const improveStandard = async (page: Page): Promise<void> => {
  await startRun(page, "Improve the task standard: runs ask questions the prompt already answers.", "improve-standard");
  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /workos\.standard\.save/u }).click({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByRole("paragraph").filter({ hasText: "Runs stop to ask which file to write" })).toBeVisible();
  await expect(page.getByText("Cited observations")).toBeVisible();
  await expect(page.locator("li").filter({ hasText: /questionAsked|capabilityRefused|humanCorrection|autonomyChanged|reviewRejected/u }).first()).toBeVisible();
  await page.getByRole("button", { name: "Approve once" }).click();

  await openTaskStandard(page);
  await page.getByRole("tab", { name: "What went wrong" }).click();
  await expect(page.getByText("Hypothesis: Runs stop to ask which file to write", { exact: false })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByLabel("Corrections before and after")).toContainText("Since the change");
};
