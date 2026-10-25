import { expect, type Page } from "@playwright/test";
import { mkdir, mkdtemp, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";

import { openSection } from "../workOsPage.ts";

const openSettings = async (page: Page, section: string): Promise<void> => {
  await openSection(page, "Settings");
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: section }).click();
};

/** Settings → Environments: the allowlist edits devcontainer.json, which saves to the workspace package. */
export const editEnvironment = async (page: Page): Promise<void> => {
  await openSettings(page, "Environments");
  await page.getByRole("tab", { name: "default" }).click();
  await page.getByLabel("Host to allow").fill("registry.npmjs.org");
  await page.getByRole("button", { name: "Allow host" }).click();
  await expect(page.getByRole("textbox", { name: /devcontainer\.json/u })).toHaveValue(/registry\.npmjs\.org/u);
  await page.getByRole("button", { name: "Save environment" }).click();
  await expect(page.getByText("Saved environments/default/devcontainer.json.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("list", { name: "Allowed hosts" })).toContainText("registry.npmjs.org");

  await page.getByLabel("New environment id").fill("node-24");
  await page.getByRole("button", { name: "New environment" }).click();
  await expect(page.getByRole("tab", { name: "node-24", selected: true })).toBeVisible();
};

/** Settings → Packages: a folder added as a package joins the chain, with its broken files listed. */
export const addFolderPackage = async (page: Page): Promise<void> => {
  const folder = await mkdtemp(path.join(tmpdir(), "work-os-e2e-package-"));
  await mkdir(path.join(folder, "skills", "tone"), { recursive: true });
  await mkdir(path.join(folder, "standards", "broken"), { recursive: true });
  await writeFile(path.join(folder, "workos.yaml"), "name: e2e-extras\n");
  await writeFile(path.join(folder, "skills", "tone", "SKILL.md"), "---\nname: tone\ndescription: How we sound\n---\nPlain words.\n");
  await writeFile(path.join(folder, "standards", "broken", "STANDARD.md"), "no frontmatter\n");

  await openSettings(page, "Packages");
  await expect(page.getByRole("region", { name: "Package base" })).toContainText("Bundled");
  await page.getByRole("button", { name: "Add package" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a package" });
  await dialog.getByLabel("Folder").fill(folder);
  await dialog.getByRole("button", { name: "Add package" }).click();
  await expect(page.getByText("Added e2e-extras; this workspace now extends it.")).toBeVisible();

  const card = page.getByRole("region", { name: "Package e2e-extras" });
  await expect(card).toContainText("Installed");
  await expect(card).toContainText("1 skills");
  await expect(card.getByRole("list", { name: "Problems in e2e-extras" })).toContainText("standards/broken/STANDARD.md");
};
