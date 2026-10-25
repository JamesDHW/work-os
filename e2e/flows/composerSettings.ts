import { expect, type Page } from "@playwright/test";

import { RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { openSection, startRun } from "../workOsPage.ts";

/** D78: the Home composer's Model and Effort apply to the conversation, leave a chip in the transcript and survive a reload. */
export const chooseModelAndEffort = async (page: Page): Promise<void> => {
  await openSection(page, "Home");
  const chat = page.getByRole("region", { name: "Home agent" });
  await expect(chat.getByLabel("Effort")).toHaveValue("");
  await chat.getByLabel("Effort").selectOption("high");
  await expect(chat.getByRole("note", { name: "Settings changed" }).last()).toContainText("Effort: high");

  await chat.getByLabel("Model").selectOption("scripted/scripted");
  await expect(chat.getByRole("note", { name: "Settings changed" }).last()).toContainText("Model: scripted/scripted");
  await page.reload();
  await expect(page.getByRole("region", { name: "Home agent" }).getByLabel("Effort")).toHaveValue("high");
  await expect(page.getByRole("region", { name: "Home agent" }).getByLabel("Model")).toHaveValue("scripted/scripted");
};

/** D78: an effort chosen on a run page applies to the run's next model call, and its Usage tab records it. */
export const recordEffortInUsage = async (page: Page): Promise<void> => {
  await startRun(page, "Check the effort");
  await expect(page.getByText("Waiting for you", { exact: true }).first()).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await page.getByLabel("Effort").selectOption("high");
  await expect(page.getByRole("note", { name: "Settings changed" })).toContainText("Effort: high");

  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /Shall I think harder\?/u }).click({ timeout: RUN_TIMEOUT_MS });
  const question = page.getByRole("region", { name: "Shall I think harder?" });
  await question.getByLabel("Reply").fill("Yes, harder.");
  await question.getByRole("button", { name: "Send" }).click();
  await question.getByRole("link", { name: "Open the run" }).click();
  await expect(page.getByText("In review", { exact: true }).first()).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  // Usage is recorded when the conversation settles, which can be just after the run's last update reached the page.
  const readUsage = async (): Promise<string> => {
    await page.reload();
    await page.getByRole("tab", { name: /Usage/u }).click();
    const text = await page.getByRole("region", { name: "Run details" }).textContent();
    return text ?? "";
  };
  await expect.poll(readUsage, { timeout: RUN_TIMEOUT_MS }).toContain("high");

  // Accept it, so later tests see the inbox as they did before this one.
  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /Review "Check the effort"/u }).click();
  await page.getByRole("region", { name: /Review "Check the effort"/u }).getByRole("button", { name: "Accept" }).click();
  await expect(page.getByRole("list", { name: "Inbox items" }).getByRole("link", { name: /Check the effort/u })).toHaveCount(0);
};
