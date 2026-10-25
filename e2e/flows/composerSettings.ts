import { expect, type Page } from "@playwright/test";

import { openSection } from "../workOsPage.ts";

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
