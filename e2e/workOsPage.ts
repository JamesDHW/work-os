import { expect, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "child_process";

import { E2E_SERVER_URL, E2E_SETUP_CODE } from "./e2e.constants.ts";

// Steps the e2e specs share. The first test signs in and keeps its page; later tests reuse it.

export const startedProcesses = new Set<ChildProcess>();
export const sharedPages = new Map<"signedIn", Page>();

export const startRunner = (runnerArguments: readonly string[], dataDirectory: string): ChildProcess => {
  const environment = { ...process.env, WORK_OS_RUNNER_DATA_DIR: dataDirectory, WORK_OS_RUNNER_DRIVER: "unsafeHost", WORK_OS_RUNNER_NAME: "e2e-machine" };
  const child = spawn("node", ["apps/runner/src/main.ts", ...runnerArguments], { env: environment, stdio: "inherit" });
  startedProcesses.add(child);
  return child;
};

export const waitForExit = async (child: ChildProcess): Promise<number | null> =>
  new Promise((resolve) => {
    child.once("exit", resolve);
  });

export const withSignedInPage = async (body: (page: Page) => Promise<void>): Promise<void> => {
  const page = sharedPages.get("signedIn");
  expect(page, "the first test signs in and keeps its page").toBeDefined();
  if (page === undefined) return;
  await body(page);
};

// The e2e program has no DOM types, so page code is passed as text and evaluated in the browser.
export const readTranscript = async (page: Page, expression: string): Promise<number> =>
  Number(await page.evaluate(`(() => { const transcript = document.querySelector('[data-testid="transcript"]'); return transcript === null ? Number.NaN : ${expression}; })()`));

export const openSection = async (page: Page, name: string): Promise<void> => {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click();
};

export const createAccount = async (page: Page): Promise<void> => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/signIn/u);
  await page.getByLabel("Setup code").fill(E2E_SETUP_CODE);
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("button", { name: "Later" }).click();
  await expect(page.getByRole("heading", { name: "Set up work-os" })).toBeVisible();
};

/** On a page that shows the Machines section: the setup wizard's machine step or Settings → Machines. */
export const pairMachine = async (page: Page, dataDirectory: string): Promise<void> => {
  await page.getByRole("button", { name: "Pair a machine" }).click();
  const command = await page.getByText("work-os pair").textContent();
  const code = /pair \S+ (\S+)/u.exec(command ?? "")?.[1] ?? "";
  expect(code).not.toBe("");
  expect(await waitForExit(startRunner(["pair", E2E_SERVER_URL, code], dataDirectory))).toBe(0);
  startRunner([], dataDirectory);
  await expect(page.getByText("Online", { exact: true })).toBeVisible({ timeout: 20_000 });
};

/** On a page with the Add a project button: the setup wizard's project step or Projects. */
export const addProject = async (page: Page, projectPath: string): Promise<void> => {
  await page.getByRole("button", { name: "Add a project" }).last().click();
  await page.getByLabel("Folder").fill(projectPath);
  await page.getByLabel("Name", { exact: true }).fill("Demo");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByText(/Demo/u).first()).toBeVisible();
};

/** The setup wizard after a new account: the scripted model is there already, so it opens on the machine step. */
export const setUpThroughWizard = async (page: Page, dataDirectory: string, projectPath: string): Promise<void> => {
  const steps = page.getByRole("list", { name: "Setup steps" });
  await expect(page.getByRole("region", { name: "Pair this machine" })).toBeVisible();
  await pairMachine(page, dataDirectory);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("region", { name: "Add a project" })).toBeVisible();
  await addProject(page, projectPath);
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("region", { name: "Start with a standard" })).toBeVisible();
  await expect(steps.getByRole("button", { name: "Add a project" })).toBeVisible();
  await page.getByRole("button", { name: "Go to Home" }).click();
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
};

export const startRun = async (page: Page, prompt: string, standard = "task"): Promise<void> => {
  await openSection(page, "Runs");
  await page.getByRole("button", { name: "Start a run" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Standard").selectOption(standard);
  await dialog.getByLabel("What should it do?").fill(prompt);
  await dialog.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page).toHaveURL(/\/runs\/[^/]+$/u);
};

export const acceptReview = async (page: Page): Promise<void> => {
  await openSection(page, "Inbox");
  await page.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("tab", { name: /Handled/u }).click();
  await page.getByRole("list", { name: "Inbox items" }).getByRole("link", { name: /Write hello\.txt/u }).click();
  await page.getByRole("link", { name: "Open the run" }).click();
  await expect(page.getByText("Done", { exact: true })).toBeVisible();
};

export type TriggerFields = {
  readonly name: string;
  readonly standard: string;
  readonly autonomy: string;
  readonly prompt: string;
  readonly cron?: string;
  readonly signalKind?: string;
  readonly source?: string;
};

export const createTrigger = async (page: Page, fields: TriggerFields): Promise<void> => {
  await openSection(page, "Triggers");
  await page.getByRole("button", { name: "New trigger" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Name", { exact: true }).fill(fields.name);
  if (fields.cron !== undefined) {
    await dialog.getByRole("textbox", { name: /^Schedule/u }).fill(fields.cron);
  }
  if (fields.signalKind !== undefined) {
    await dialog.getByRole("radio", { name: "Event" }).click();
    if (fields.source !== undefined) {
      await dialog.getByLabel("Source").selectOption(fields.source);
    }
    await dialog.getByRole("button", { name: fields.signalKind }).click();
  }
  await dialog.getByLabel("Standard").selectOption(fields.standard);
  await dialog.getByRole("radiogroup", { name: "Autonomy" }).getByRole("radio", { name: fields.autonomy, exact: true }).click();
  await dialog.getByRole("textbox", { name: /^Prompt/u }).fill(fields.prompt);
  await expect(dialog.getByLabel("Preview")).toBeVisible();
  await dialog.getByRole("button", { name: "Create trigger" }).click();
  await expect(page.getByRole("row", { name: new RegExp(fields.name, "u") })).toBeVisible();
};

/** Settings → Connections: the kind's card, Add, then its fields by label. */
export const addConnection = async (page: Page, kindLabel: string, label: string, fields: Readonly<Record<string, string>>): Promise<void> => {
  await openSection(page, "Settings");
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: "Connections" }).click();
  await page.getByRole("region", { name: kindLabel, exact: true }).getByRole("button", { name: "Add" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Label", { exact: true }).fill(label);
  for (const [fieldLabel, value] of Object.entries(fields)) {
    await dialog.getByLabel(new RegExp(`^${fieldLabel}`, "u")).fill(value);
  }
  await dialog.getByRole("button", { name: "Add connection" }).click();
  await expect(page.getByRole("listitem", { name: label })).toBeVisible();
};

export const addGithubConnection = async (page: Page): Promise<void> => addConnection(page, "GitHub", "Ada's GitHub", { Token: "ghp_e2e_token" });
