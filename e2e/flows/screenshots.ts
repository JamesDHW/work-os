import type { Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";

import { PHONE_SCREENSHOT_SECTIONS, SCREENSHOT_SECTIONS, SCREENSHOT_THEMES, SETTINGS_SCREENSHOT_SECTIONS } from "../e2e.constants.ts";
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

const setTheme = async (page: Page, theme: (typeof SCREENSHOT_THEMES)[number]): Promise<void> => {
  await page.evaluate(`localStorage.setItem('work-os.theme', '${theme}'); document.documentElement.dataset.theme = '${theme}'`);
};

const captureEveryScreen = async (page: Page, folder: string): Promise<void> => {
  for (const section of SCREENSHOT_SECTIONS) {
    await openSection(page, section.link);
    await capture(page, folder, section.file, 600);
  }
  for (const settingsSection of SETTINGS_SCREENSHOT_SECTIONS) {
    await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: settingsSection.link }).click();
    await capture(page, folder, settingsSection.file);
  }
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: "Packages" }).click();
  await page.getByRole("button", { name: "Add plugin" }).click();
  await capture(page, folder, "add-plugin-dialog");
  await page.keyboard.press("Escape");

  await captureRun(page, folder);
  await captureDefinitions(page, folder);

  const workspaceId = /\/w\/([^/]+)/u.exec(page.url())?.[1] ?? "";
  await page.goto(`/w/${workspaceId}/setup`);
  await capture(page, folder, "setup", 600);
  await page.goto(`/w/${workspaceId}`);
};

/**
 * Every screen at 1440×900 in the dark and the light theme, then Home and Inbox at 390×844 (a phone) in both, into
 * `folder`/dark, `folder`/light and `folder`/phone (docs/screenshots/phase-3).
 */
export const captureScreenshots = async (page: Page, folder: string): Promise<void> => {
  for (const theme of SCREENSHOT_THEMES) {
    const themeFolder = path.join(folder, theme);
    await mkdir(themeFolder, { recursive: true });
    await page.setViewportSize({ width: 1440, height: 900 });
    await setTheme(page, theme);
    await captureEveryScreen(page, themeFolder);
  }

  const phoneFolder = path.join(folder, "phone");
  await mkdir(phoneFolder, { recursive: true });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const theme of SCREENSHOT_THEMES) {
    await setTheme(page, theme);
    for (const section of PHONE_SCREENSHOT_SECTIONS) {
      await page.goto(section.path(/\/w\/([^/]+)/u.exec(page.url())?.[1] ?? ""));
      await capture(page, phoneFolder, `${theme}-${section.file}`, 800);
    }
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  await setTheme(page, "dark");
};
