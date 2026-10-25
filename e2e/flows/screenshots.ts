import type { Page } from "@playwright/test";
import path from "node:path";

import { SCREENSHOT_SECTIONS, SETTINGS_SCREENSHOT_SECTIONS } from "../e2e.constants.ts";
import { openSection } from "../workOsPage.ts";

const capture = async (page: Page, folder: string, name: string, settleMilliseconds = 400): Promise<void> => {
  await page.waitForTimeout(settleMilliseconds);
  await page.screenshot({ path: path.join(folder, `${name}.png`) });
};

const captureRun = async (page: Page, folder: string): Promise<void> => {
  await openSection(page, "Runs");
  await page.getByRole("link", { name: "Stream a long answer" }).click();
  await capture(page, folder, "run", 800);
  await openSection(page, "Runs");
  await page.getByRole("link", { name: /Replied on ada/u }).click();
  await page.getByRole("tab", { name: /Usage/u }).click();
  await capture(page, folder, "run-usage");
  await page.getByRole("tab", { name: /Spec/u }).click();
  await capture(page, folder, "run-spec");
  await page.getByRole("tab", { name: /Boundary/u }).click();
  await capture(page, folder, "run-boundary");
};

const captureDefinitions = async (page: Page, folder: string): Promise<void> => {
  await openSection(page, "Projects");
  await page.getByRole("link", { name: "Demo" }).click();
  await capture(page, folder, "project");

  await openSection(page, "Standards");
  await page.getByRole("link", { name: "task" }).first().click();
  await capture(page, folder, "standard");
  await page.getByRole("tab", { name: "What went wrong" }).click();
  await capture(page, folder, "standard-insight");

  await openSection(page, "Agents");
  await page.getByRole("row").filter({ hasText: "Default agent" }).click();
  await capture(page, folder, "agent-dialog");
  await page.keyboard.press("Escape");

  await openSection(page, "Triggers");
  await page.getByRole("button", { name: "New trigger" }).click();
  await capture(page, folder, "trigger-dialog", 600);
  await page.keyboard.press("Escape");
};

/** Every screen at 1440×900 in the dark theme, into `folder` (docs/screenshots/phase-2). */
export const captureScreenshots = async (page: Page, folder: string): Promise<void> => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.evaluate("localStorage.setItem('work-os.theme', 'dark'); document.documentElement.dataset.theme = 'dark'");
  for (const section of SCREENSHOT_SECTIONS) {
    await openSection(page, section.link);
    await capture(page, folder, section.file, 600);
  }
  for (const settingsSection of SETTINGS_SCREENSHOT_SECTIONS) {
    await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: settingsSection.link }).click();
    await capture(page, folder, settingsSection.file);
  }
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: "Packages" }).click();
  await page.getByRole("button", { name: "Add package" }).click();
  await capture(page, folder, "add-package-dialog");
  await page.keyboard.press("Escape");

  await captureRun(page, folder);
  await captureDefinitions(page, folder);

  await openSection(page, "Inbox");
  await capture(page, folder, "inbox");

  const workspaceId = /\/w\/([^/]+)/u.exec(page.url())?.[1] ?? "";
  await page.goto(`/w/${workspaceId}/setup`);
  await capture(page, folder, "setup", 600);
};
