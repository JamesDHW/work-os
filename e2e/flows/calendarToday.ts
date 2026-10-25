import { expect, type Page } from "@playwright/test";

import { CALENDAR_STUB_PORT, RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { startCalendarStub } from "../calendarStub.ts";
import { addConnection, createTrigger, openSection } from "../workOsPage.ts";

/** A calendar connection fills Home's Today, and an event about to start raises an FYI item through an observe trigger. */
export const showCalendarToday = async (page: Page, stubs: Set<{ readonly close: () => Promise<void> }>): Promise<void> => {
  stubs.add(await startCalendarStub(CALENDAR_STUB_PORT));
  await createTrigger(page, { name: "Before meetings", standard: "task", autonomy: "Observe", prompt: "Prepare for {{signal.title}}", source: "calendar", signalKind: "calendar.eventStarting" });
  await addConnection(page, "Calendar", "Work calendar", { Calendars: "Work | https://calendar.test/work.ics" });
  const card = page.getByRole("region", { name: "Calendar", exact: true });
  await card.getByRole("button", { name: "Test" }).click();
  await expect(card).toContainText("Read 1 calendars: 1 events in the next two days.");

  await openSection(page, "Inbox");
  await expect(page.getByRole("link", { name: /Starting soon: Team sync/u }).first()).toBeVisible({ timeout: RUN_TIMEOUT_MS });

  await openSection(page, "Home");
  const strip = page.getByRole("list", { name: "Calendar" });
  await expect(strip).toContainText("Team sync");
  await expect(strip.locator("[aria-current=true]")).toContainText("Room 2");
};
