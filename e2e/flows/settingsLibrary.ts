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

/** Settings → Packages: built-ins are listed with no extends (D71), and a folder added as a plugin joins the chain with its broken files listed. */
export const addFolderPackage = async (page: Page): Promise<void> => {
  const folder = await mkdtemp(path.join(tmpdir(), "work-os-e2e-package-"));
  await mkdir(path.join(folder, "skills", "tone"), { recursive: true });
  await mkdir(path.join(folder, "standards", "broken"), { recursive: true });
  await writeFile(path.join(folder, "workos.yaml"), "name: e2e-extras\n");
  await writeFile(path.join(folder, "skills", "tone", "SKILL.md"), "---\nname: tone\ndescription: How we sound\n---\nPlain words.\n");
  await writeFile(path.join(folder, "standards", "broken", "STANDARD.md"), "no frontmatter\n");

  await openSettings(page, "Packages");
  const builtIns = page.getByRole("table", { name: "Built-in packages" });
  for (const name of ["home", "base", "calendar", "email", "github", "slack"]) {
    await expect(builtIns.getByRole("region", { name: `Package ${name}` })).toBeVisible();
  }
  await expect(page.getByRole("region", { name: /^Package Ada/u })).toContainText("extends: []");
  await page.getByRole("button", { name: "Add plugin" }).click();
  const dialog = page.getByRole("dialog", { name: "Add a plugin" });
  await dialog.getByLabel("Folder").fill(folder);
  // Enter runs a dialog's one primary action (phase 3 §9).
  await dialog.getByLabel("Folder").press("Enter");
  await expect(page.getByText("Added e2e-extras; this workspace now extends it.")).toBeVisible();

  const card = page.getByRole("region", { name: "Package e2e-extras" });
  await expect(card).toContainText("Plugin");
  await expect(card).toContainText("Linked");
  await expect(card).toContainText("1 skill ·");
  await expect(card.getByRole("list", { name: "Problems in e2e-extras" })).toContainText("standards/broken/STANDARD.md");
};

/** Settings → Notifications says whether this browser gets notifications and lists subscribed devices. */
export const showNotificationState = async (page: Page): Promise<void> => {
  await openSettings(page, "Notifications");
  await expect(page.getByText(/Notifications are off on this device|Notifications are blocked|cannot receive push notifications/u)).toBeVisible();
  await expect(page.getByText("No device gets notifications yet.")).toBeVisible();
  await expect(page.getByText("Service worker")).toBeVisible();
  await expect(page.getByText("Last test")).toBeVisible();
  await expect(page.getByRole("button", { name: "Send a test notification" })).toBeDisabled();
};

/** A run's Spec tab names the package chain it was composed from and shows the spec itself. */
export const showRunSpec = async (page: Page): Promise<void> => {
  await openSection(page, "Runs");
  await page.getByRole("link", { name: "Stream a long answer" }).click();
  await page.getByRole("tab", { name: "Spec" }).click();
  await expect(page.getByText(/^home .+ \(bundled\)/mu)).toBeVisible();
  await page.getByText("Composed spec (JSON)").click();
  await expect(page.getByText('"packageRevision"', { exact: false })).toBeVisible();
};
