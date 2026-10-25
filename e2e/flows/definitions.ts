import { expect, type Page } from "@playwright/test";

import { openSection } from "../workOsPage.ts";

/** Skills list with their SKILL.md; an agent preset saves to the workspace package. */
export const editAgentAndSkills = async (page: Page): Promise<void> => {
  await openSection(page, "Skills");
  await page.getByRole("list", { name: "Skills" }).getByRole("button", { name: /writing-standards/u }).click();
  await expect(page.getByText("skills/writing-standards/SKILL.md")).toBeVisible();
  await expect(page.getByText("A standard lives in", { exact: false })).toBeVisible();

  await openSection(page, "Agents");
  await page.getByRole("row").filter({ hasText: "Default agent" }).click();
  const dialog = page.getByRole("dialog", { name: "Edit default" });
  await dialog.getByLabel("Thinking").selectOption("high");
  await dialog.getByLabel("Skill to add").selectOption("writing-standards");
  await dialog.getByRole("button", { name: "Add skill" }).click();
  await dialog.getByRole("button", { name: "Save agent" }).click();
  await expect(page.getByText("Saved default in the workspace package.")).toBeVisible();
  await expect(page.getByRole("row").filter({ hasText: "Default agent" })).toContainText("writing-standards");
};

/** The Standards editor adds a skill as a chip and a schedule without leaving the page. */
export const addStandardSkillAndSchedule = async (page: Page): Promise<void> => {
  await openSection(page, "Standards");
  await page.getByRole("link", { name: "task", exact: true }).first().click();
  await page.getByLabel("Skill to add").selectOption("writing-standards");
  await page.getByRole("button", { name: "Add skill" }).click();
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await expect(page.getByText("Saved task and committed it to the workspace package.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove writing-standards" })).toBeVisible();

  await page.getByRole("button", { name: "Add schedule" }).click();
  const dialog = page.getByRole("dialog", { name: "New trigger" });
  await dialog.getByLabel("Name", { exact: true }).fill("Nightly task");
  await dialog.getByRole("textbox", { name: /^Prompt/u }).fill("Tidy the task list.");
  await dialog.getByRole("button", { name: "Create trigger" }).click();
  await expect(page.getByRole("list", { name: "Schedules" })).toContainText("Nightly task");
};
