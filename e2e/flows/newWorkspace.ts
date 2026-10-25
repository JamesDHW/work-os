import { expect, type Page } from "@playwright/test";

/** D76: a workspace made from the switcher opens on its own Home, sees the paired machine, and asks only for a project and a standard. */
export const createAWorkspace = async (page: Page): Promise<void> => {
  const firstWorkspace = page.url();
  await page.getByRole("button", { name: "Switch workspace" }).click();
  await page.getByRole("menuitem", { name: "New workspace…" }).click();
  const dialog = page.getByRole("dialog", { name: "New workspace" });
  await dialog.getByLabel("Name").fill("Client work");
  await dialog.getByLabel("Name").press("Enter");

  await expect(page.getByRole("button", { name: "Switch workspace" })).toContainText("Client work");
  const setup = page.getByRole("list").filter({ hasText: "Pair a machine" });
  await expect(setup).not.toContainText("Add a model");
  await expect(setup).toContainText("Add a project");
  await expect(page.getByRole("button", { name: "Choose a project" })).toContainText("All projects");

  await page.getByRole("button", { name: "Switch workspace" }).click();
  await page.getByRole("menuitem", { name: /workspace$/u }).first().click();
  await expect(page).toHaveURL(new RegExp(`^${new URL(firstWorkspace).origin}/w/`, "u"));
};
