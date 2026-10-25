import { expect, type Page } from "@playwright/test";

import { openSection } from "../workOsPage.ts";

/** After the GitHub test: the editor shows which recent signals a filter keeps, and refuses an invalid pattern. */
export const previewTriggerFilters = async (page: Page): Promise<void> => {
  await openSection(page, "Triggers");
  await page.getByRole("button", { name: "New trigger" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("radio", { name: "Event" }).click();
  await dialog.getByLabel("Source").selectOption("github");
  await dialog.getByRole("button", { name: "github.reviewRequested" }).click();
  await dialog.getByRole("button", { name: "Add filter" }).click();
  const filter = dialog.getByLabel("Filter 1");
  await filter.getByLabel("Field").selectOption("repository");
  await filter.getByLabel("Operator").selectOption("equals");
  await filter.getByLabel("Value").fill("ADA/app");

  const preview = dialog.getByLabel("Preview");
  await expect(preview).toContainText(/Matches 1 of the last \d+ signals/u);
  await expect(preview.getByRole("list", { name: "Matching signals" })).toContainText("Review requested: Add a login page");

  await filter.getByLabel("Value").fill("ada/other");
  await expect(preview).toContainText(/Matches 0 of the last/u);

  await filter.getByLabel("Operator").selectOption("matches");
  await filter.getByLabel("Value").fill("(");
  await expect(preview).toContainText("not a valid regular expression");
  await dialog.getByRole("button", { name: "Cancel" }).click();
};
