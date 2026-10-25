import { expect, test, type Page } from "@playwright/test";
import { spawn, type ChildProcess } from "child_process";
import { mkdir, mkdtemp, readFile, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";

import { E2E_SERVER_URL, E2E_SETUP_CODE, RUN_TIMEOUT_MS, SCREENSHOT_SECTIONS, SETTINGS_SCREENSHOT_SECTIONS } from "./e2e.constants.ts";

// The core loop through the browser: first-run setup, pairing a machine, adding a project, a run that changes a file,
// and accepting its review from the inbox. The server runs a scripted model; the runner uses the host driver.
// Later tests in this file reuse the signed-in page, the paired machine and the project.

test.describe.configure({ mode: "serial" });

const startedProcesses = new Set<ChildProcess>();
const sharedPages = new Map<"signedIn", Page>();

const startRunner = (runnerArguments: readonly string[], dataDirectory: string): ChildProcess => {
  const environment = { ...process.env, WORK_OS_RUNNER_DATA_DIR: dataDirectory, WORK_OS_RUNNER_DRIVER: "unsafeHost", WORK_OS_RUNNER_NAME: "e2e-machine" };
  const child = spawn("node", ["apps/runner/src/main.ts", ...runnerArguments], { env: environment, stdio: "inherit" });
  startedProcesses.add(child);
  return child;
};

const waitForExit = async (child: ChildProcess): Promise<number | null> =>
  new Promise((resolve) => {
    child.once("exit", resolve);
  });

const withSignedInPage = async (body: (page: Page) => Promise<void>): Promise<void> => {
  const page = sharedPages.get("signedIn");
  expect(page, "the first test signs in and keeps its page").toBeDefined();
  if (page === undefined) return;
  await body(page);
};

// The e2e program has no DOM types, so page code is passed as text and evaluated in the browser.
const readTranscript = async (page: Page, expression: string): Promise<number> =>
  Number(await page.evaluate(`(() => { const transcript = document.querySelector('[data-testid="transcript"]'); return transcript === null ? Number.NaN : ${expression}; })()`));

const openSection = async (page: Page, name: string): Promise<void> => {
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name, exact: true }).click();
};

const createAccount = async (page: Page): Promise<void> => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/signIn/u);
  await page.getByLabel("Setup code").fill(E2E_SETUP_CODE);
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: "Create account" }).click();
  await page.getByRole("button", { name: "Later" }).click();
  await expect(page.getByRole("heading", { name: "Home" })).toBeVisible();
};

const pairMachine = async (page: Page, dataDirectory: string): Promise<void> => {
  await openSection(page, "Settings");
  await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: "Machines" }).click();
  await page.getByRole("button", { name: "Pair a machine" }).click();
  const command = await page.getByText("work-os pair").textContent();
  const code = /pair \S+ (\S+)/u.exec(command ?? "")?.[1] ?? "";
  expect(code).not.toBe("");
  expect(await waitForExit(startRunner(["pair", E2E_SERVER_URL, code], dataDirectory))).toBe(0);
  startRunner([], dataDirectory);
  await expect(page.getByText("Online", { exact: true })).toBeVisible({ timeout: 20_000 });
};

const addProject = async (page: Page, projectPath: string): Promise<void> => {
  await openSection(page, "Projects");
  await page.getByRole("button", { name: "Add a project" }).click();
  await page.getByLabel("Folder").fill(projectPath);
  await page.getByLabel("Name", { exact: true }).fill("Demo");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByRole("link", { name: "Demo" })).toBeVisible();
};

const startRun = async (page: Page, prompt: string): Promise<void> => {
  await openSection(page, "Runs");
  await page.getByRole("button", { name: "Start a run" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Standard").selectOption("task");
  await dialog.getByLabel("What should it do?").fill(prompt);
  await dialog.getByRole("button", { name: "Start", exact: true }).click();
  await expect(page).toHaveURL(/\/runs\/[^/]+$/u);
};

const acceptReview = async (page: Page): Promise<void> => {
  await openSection(page, "Inbox");
  await page.getByRole("button", { name: "Accept" }).click();
  await page.getByRole("list", { name: "Handled" }).getByRole("link", { name: /Write hello\.txt/u }).click();
  await page.getByRole("link", { name: "Open the run" }).click();
  await expect(page.getByText("Done", { exact: true })).toBeVisible();
};

test.afterAll(() => {
  for (const child of startedProcesses) {
    child.kill();
  }
});

test("a run goes from start to accepted review through the web app", async ({ browser }) => {
  const page = await browser.newPage();
  sharedPages.set("signedIn", page);
  const scratch = await mkdtemp(path.join(tmpdir(), "work-os-e2e-"));
  const projectPath = path.join(scratch, "project");
  await mkdir(projectPath);
  await writeFile(path.join(projectPath, "README.md"), "# Demo\n");

  await createAccount(page);
  await pairMachine(page, path.join(scratch, "runner"));
  await addProject(page, projectPath);
  await startRun(page, "Write hello.txt");
  await expect(page.getByText("In review", { exact: true })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByText("hello.txt").first()).toBeVisible();
  await acceptReview(page);

  expect(await readFile(path.join(projectPath, "hello.txt"), "utf8")).toBe("hello\n");
});

test("the transcript keeps its scroll position while a run streams", async () =>
  withSignedInPage(async (page) => {
    await startRun(page, "Stream a long answer");
    await expect.poll(async () => readTranscript(page, "transcript.scrollHeight - transcript.clientHeight"), { timeout: RUN_TIMEOUT_MS }).toBeGreaterThan(200);

    const workspaceId = /\/w\/([^/]+)\//u.exec(page.url())?.[1] ?? "";
    await page.evaluate(`(() => {
      window.workOsRunUpdates = 0;
      new EventSource("/api/w/${workspaceId}/events").addEventListener("runUpdated", () => { window.workOsRunUpdates += 1; });
    })()`);
    const scrolledTo = await readTranscript(page, "(transcript.scrollTo({ top: 80 }), transcript.scrollTop)");
    await expect.poll(async () => Number(await page.evaluate("window.workOsRunUpdates")), { timeout: RUN_TIMEOUT_MS }).toBeGreaterThanOrEqual(2);
    await page.waitForTimeout(400);

    expect(await readTranscript(page, "transcript.scrollTop")).toBe(scrolledTo);
    expect(await page.evaluate("window.scrollY")).toBe(0);
  }));

test("choosing an option fills the reply and only Send answers", async () =>
  withSignedInPage(async (page) => {
    await startRun(page, "Ask me which file to write");
    await openSection(page, "Inbox");
    await page.getByRole("link", { name: /Which file should I write\?/u }).click({ timeout: RUN_TIMEOUT_MS });
    const question = page.getByRole("region", { name: "Which file should I write?" });
    await expect(question.getByRole("button", { name: "todo.md" })).toBeVisible();
    await expect(question.getByRole("button", { name: /Something else/u })).toHaveCount(0);

    await question.getByRole("button", { name: "todo.md" }).click();
    const reply = question.getByLabel("Reply");
    await expect(reply).toHaveValue("todo.md");
    await expect(question.getByRole("button", { name: "Send" })).toBeEnabled();

    await reply.press("End");
    await reply.pressSequentially(" please");
    await reply.press("Enter");
    await expect(question.getByLabel("Reply")).toHaveCount(0);
    await question.getByRole("link", { name: "Open the run" }).click();
    await expect(page.getByText("todo.md please").first()).toBeVisible();
  }));

// Screenshots of every screen for the build report, only when WORK_OS_SCREENSHOTS names a folder.
test("screenshots of every screen", async () =>
  withSignedInPage(async (page) => {
    const folder = process.env["WORK_OS_SCREENSHOTS"];
    test.skip(folder === undefined, "Set WORK_OS_SCREENSHOTS to a folder to capture screenshots.");
    if (folder === undefined) return;

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.evaluate("localStorage.setItem('work-os.theme', 'dark'); document.documentElement.dataset.theme = 'dark'");
    for (const section of SCREENSHOT_SECTIONS) {
      await openSection(page, section.link);
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(folder, `${section.file}.png`) });
    }
    for (const settingsSection of SETTINGS_SCREENSHOT_SECTIONS) {
      await page.getByRole("navigation", { name: "Settings" }).getByRole("link", { name: settingsSection.link }).click();
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(folder, `${settingsSection.file}.png`) });
    }
    await openSection(page, "Runs");
    await page.getByRole("link", { name: "Stream a long answer" }).click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(folder, "run.png") });
  }));
