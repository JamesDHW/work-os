import { expect, type Page } from "@playwright/test";

import { RUN_TIMEOUT_MS } from "../e2e.constants.ts";
import { openSection, startRun } from "../workOsPage.ts";

const openDemo = async (page: Page): Promise<void> => {
  await openSection(page, "Projects");
  await page.getByRole("link", { name: "Demo" }).click();
  await expect(page.getByRole("heading", { name: "Demo" })).toBeVisible();
};

/** D73/D74: binding task to Demo with a local check writes PROJECT.md, and the next run's spec says the check came from the binding. */
export const bindAndRunWithTheBinding = async (page: Page): Promise<void> => {
  await openDemo(page);
  const bindings = page.getByRole("region", { name: "Bound standards" });
  await bindings.getByLabel("Standard to bind").selectOption("task");
  await bindings.getByRole("button", { name: "Bind", exact: true }).click();
  await bindings.getByRole("group", { name: "Binding task" }).getByLabel("Checks").fill("test -f README.md");
  await bindings.getByRole("button", { name: "Save bindings" }).click();
  await expect(page.getByText("Saved the standards Demo binds.")).toBeVisible();
  await page.getByRole("tab", { name: "PROJECT.md" }).click();
  await expect(page.getByLabel("PROJECT.md")).toHaveValue(/- id: task\n\s+checks:\n\s+- test -f README\.md/u);

  await startRun(page, "Write hello.txt");
  await expect(page.getByText("In review", { exact: true }).first()).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await page.getByRole("tab", { name: "Spec" }).click();
  await expect(page.getByText("Bound by the project: checks from the binding, environment from the project")).toBeVisible();
  await expect(page.getByText("test -f README.md: test -f README.md")).toBeVisible();
  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /Review "Write hello\.txt"/u }).first().click();
  await page.getByRole("button", { name: "Accept" }).click();
  await expect(page.getByText(/Answered "Review/u)).toBeVisible();
};

/** D75: choosing Demo in the top bar scopes the app without leaving the page; the URL carries it; All projects clears it. */
export const scopeTheApp = async (page: Page): Promise<void> => {
  await openSection(page, "Standards");
  await page.getByRole("button", { name: "Choose a project" }).click();
  await page.getByRole("menuitem", { name: "Demo" }).click();
  await expect(page).toHaveURL(/\/standards\/?\?project=/u);
  const taskRow = page.getByRole("row").filter({ has: page.getByRole("link", { name: "task", exact: true }) });
  await expect(taskRow).toContainText("Bound here");

  await openSection(page, "Runs");
  await expect(page).toHaveURL(/\?project=/u);
  await expect(page.getByLabel("Project filter")).not.toHaveValue("");
  await openSection(page, "Home");
  await expect(page.getByRole("button", { name: "Choose a project" })).toContainText("Demo");

  await page.getByRole("button", { name: "Choose a project" }).click();
  await page.getByRole("menuitem", { name: "All projects" }).click();
  await expect(page).not.toHaveURL(/project=/u);
  await expect(page.getByRole("button", { name: "Choose a project" })).toContainText("All projects");
};

/** author-standard saves the standard in the workspace and, for "only here", binds it to the run's project (D73). */
export const authorAStandardOnlyHere = async (page: Page): Promise<void> => {
  await startRun(page, "Write a standard for release notes", "author-standard");
  await openSection(page, "Inbox");
  await page.getByRole("link", { name: /workos\.standard\.save/u }).click({ timeout: RUN_TIMEOUT_MS });
  await page.getByRole("button", { name: "Approve once" }).click();
  await page.getByRole("link", { name: /workos\.project\.standard\.bind/u }).click({ timeout: RUN_TIMEOUT_MS });
  await page.getByRole("button", { name: "Approve once" }).click();

  await openSection(page, "Standards");
  await page.getByRole("link", { name: "release-notes", exact: true }).click();
  await expect(page.getByRole("region", { name: "Used by" })).toContainText("Only this project");
  await openDemo(page);
  await expect(page.getByRole("group", { name: "Binding release-notes" })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
};
