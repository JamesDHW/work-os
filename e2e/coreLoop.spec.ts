import { expect, test } from "@playwright/test";
import { mkdir, mkdtemp, readFile, writeFile } from "fs/promises";
import { tmpdir } from "os";
import path from "path";

import { GITHUB_STUB_PORT, RUN_TIMEOUT_MS, SCREENSHOT_SECTIONS, SETTINGS_SCREENSHOT_SECTIONS } from "./e2e.constants.ts";
import { showCalendarToday } from "./flows/calendarToday.ts";
import { addStandardSkillAndSchedule, editAgentAndSkills } from "./flows/definitions.ts";
import { replyToEmail } from "./flows/emailReply.ts";
import { addFolderPackage, editEnvironment, showNotificationState, showRunSpec } from "./flows/settingsLibrary.ts";
import { improveStandard, raiseAutonomy } from "./flows/improveStandard.ts";
import { replyToSlackMention } from "./flows/slackReply.ts";
import { previewTriggerFilters } from "./flows/triggerFilters.ts";
import { startGithubStub } from "./githubStub.ts";
import {
  acceptReview,
  addGithubConnection,
  createTrigger,
  createAccount,
  openSection,
  readTranscript,
  setUpThroughWizard,
  sharedPages,
  startedProcesses,
  startRun,
  withSignedInPage,
} from "./workOsPage.ts";

// The core loop through the browser: first-run setup through the wizard (pairing a machine, adding a project), a run that changes a file,
// and accepting its review from the inbox. The server runs a scripted model; the runner uses the host driver.
// Later tests in this file reuse the signed-in page, the paired machine and the project.

test.describe.configure({ mode: "serial" });

const startedStubs = new Set<{ readonly close: () => Promise<void> }>();

test.afterAll(async () => {
  for (const child of startedProcesses) {
    child.kill();
  }
  await Promise.all([...startedStubs].map(async (stub) => stub.close()));
});

test("a run goes from start to accepted review through the web app", async ({ browser }) => {
  const page = await browser.newPage();
  sharedPages.set("signedIn", page);
  const scratch = await mkdtemp(path.join(tmpdir(), "work-os-e2e-"));
  const projectPath = path.join(scratch, "project");
  await mkdir(projectPath);
  await writeFile(path.join(projectPath, "README.md"), "# Demo\n");

  await createAccount(page);
  await setUpThroughWizard(page, path.join(scratch, "runner"), projectPath);
  await startRun(page, "Write hello.txt");
  await expect(page.getByText("In review", { exact: true })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  await expect(page.getByText("hello.txt").first()).toBeVisible();
  await acceptReview(page);

  expect(await readFile(path.join(projectPath, "hello.txt"), "utf8")).toBe("hello\n");
  await openSection(page, "Projects");
  await page.getByRole("link", { name: "Demo" }).click();
  await expect(page.getByText("Demo is the end-to-end test project")).toBeVisible({ timeout: RUN_TIMEOUT_MS });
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

test("the Home agent proposes a run, and approving it starts the run", async () =>
  withSignedInPage(async (page) => {
    await openSection(page, "Home");
    await page.getByLabel("Message the Home agent").fill("Home: start a hello run");
    await page.getByLabel("Message the Home agent").press("Enter");
    const proposal = page.getByRole("region", { name: /Home agent: workos\.run\.start on task\?/u });
    await expect(proposal.getByLabel("Edit prompt")).toHaveValue("Write hello.txt from Home", { timeout: RUN_TIMEOUT_MS });

    await proposal.getByRole("button", { name: "Approve" }).click();
    await expect(page.getByText("Started the run in Demo.")).toBeVisible({ timeout: RUN_TIMEOUT_MS });
    await openSection(page, "Runs");
    await expect(page.getByRole("row", { name: /Home agent/u })).toContainText("Demo", { timeout: RUN_TIMEOUT_MS });
  }));

test("a schedule trigger starts a run on its own", async () =>
  withSignedInPage(async (page) => {
    await createTrigger(page, { name: "Every five seconds", standard: "task", autonomy: "Supervised", prompt: "Scheduled hello from {{trigger.name}}", cron: "*/5 * * * * *" });
    const row = page.getByRole("row", { name: /Every five seconds/u });
    await expect(row.getByRole("cell", { name: "1", exact: true })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
    await row.getByRole("switch").click();
    await expect(row.getByRole("switch")).toHaveAttribute("aria-checked", "false");

    await openSection(page, "Runs");
    await expect(page.getByRole("row", { name: /Schedule/u }).first()).toBeVisible();
  }));

test("a GitHub review request starts a draft run whose reply waits for approval", async () =>
  withSignedInPage(async (page) => {
    const github = await startGithubStub(GITHUB_STUB_PORT);
    startedStubs.add(github);
    await openSection(page, "Projects");
    await page.getByRole("link", { name: "Demo" }).click();
    await page.getByLabel("GitHub repository").fill("ada/app");
    await page.getByRole("button", { name: "Save", exact: true }).click();
    await createTrigger(page, { name: "Review requests", standard: "respond-to-pr-review", autonomy: "Draft", prompt: "Respond to the review request: {{signal.title}} {{signal.url}}", signalKind: "github.reviewRequested" });
    await addGithubConnection(page);

    await openSection(page, "Inbox");
    await page.getByRole("link", { name: /github\.pr\.comment\.create/u }).click({ timeout: RUN_TIMEOUT_MS });
    await page.getByRole("button", { name: "Approve once" }).click();
    await expect.poll(() => github.postedComments, { timeout: RUN_TIMEOUT_MS }).toEqual(["Thanks, I will review the login page today."]);

    await openSection(page, "Runs");
    await expect(page.getByRole("row", { name: /Replied on ada\/app#7/u })).toBeVisible({ timeout: RUN_TIMEOUT_MS });
  }));

test("a trigger's filters preview against recent signals", async () => withSignedInPage(previewTriggerFilters));

test("a Slack mention starts a draft reply, and the Home agent routes the channel", async () => withSignedInPage(async (page) => replyToSlackMention(page, startedStubs)));

test("a calendar fills Today and an event about to start raises an FYI item", async () => withSignedInPage(async (page) => showCalendarToday(page, startedStubs)));

test("a new email starts a draft reply that is sent once approved", async () => withSignedInPage(async (page) => replyToEmail(page, startedStubs)));

test("raising a standard's autonomy is confirmed against its record", async () => withSignedInPage(raiseAutonomy));

test("improve-standard cites an observation, and the change shows on the standard", async () => withSignedInPage(improveStandard));

// Screenshots of every screen for the build report, only when WORK_OS_SCREENSHOTS names a folder.
test("skills and agents are listed and an agent preset saves", async () => withSignedInPage(editAgentAndSkills));

test("the standards editor adds a skill chip and a schedule", async () => withSignedInPage(addStandardSkillAndSchedule));

test("an environment's allowlist saves to its devcontainer.json", async () => withSignedInPage(editEnvironment));

test("a folder added as a package joins the chain with its problems listed", async () => withSignedInPage(addFolderPackage));

test("Settings → Notifications shows this browser's state", async () => withSignedInPage(showNotificationState));

test("a run's Spec tab shows the package chain and the composed spec", async () => withSignedInPage(showRunSpec));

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
    await openSection(page, "Runs");
    await page.getByRole("link", { name: /Replied on ada/u }).click();
    await page.getByRole("tab", { name: /Usage/u }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(folder, "run-usage.png") });

    await openSection(page, "Projects");
    await page.getByRole("link", { name: "Demo" }).click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(folder, "project.png") });

    await openSection(page, "Standards");
    await page.getByRole("link", { name: "task" }).first().click();
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(folder, "standard.png") });

    await openSection(page, "Triggers");
    await page.getByRole("button", { name: "New trigger" }).click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(folder, "trigger-dialog.png") });
    await page.keyboard.press("Escape");

    await openSection(page, "Inbox");
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(folder, "inbox.png") });

    const workspaceId = /\/w\/([^/]+)/u.exec(page.url())?.[1] ?? "";
    await page.goto(`/w/${workspaceId}/setup`);
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(folder, "setup.png") });
  }));
