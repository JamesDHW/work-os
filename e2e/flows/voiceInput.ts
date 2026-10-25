import { expect, type Page } from "@playwright/test";

import { openSection } from "../workOsPage.ts";

/**
 * D78: tapping the mic records from Chromium's fake microphone through the AudioWorklet, and tapping again sends the
 * recording to the server, whose scripted transcriber (WORK_OS_SCRIPTED_SPEECH) hears a fixed sentence. The text
 * lands in the message, editable, and nothing is sent until Send.
 */
export const dictateAMessage = async (page: Page): Promise<void> => {
  await openSection(page, "Home");
  const chat = page.getByRole("region", { name: "Home agent" });
  await chat.getByRole("button", { name: /Hold to talk/u }).click();
  await expect(chat.getByRole("button", { name: /Recording/u })).toHaveAttribute("aria-pressed", "true");
  await expect(chat.getByLabel("Heard so far")).toHaveText("Listening…");
  await page.waitForTimeout(1_500);

  await chat.getByRole("button", { name: /Recording/u }).click();
  const message = chat.getByLabel("Message the Home agent");
  await expect(message).toHaveValue("Write hello.txt by voice");
  await expect(chat.getByLabel("Heard so far")).toHaveCount(0);
  await message.fill("");
};
