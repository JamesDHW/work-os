import { expect } from "@playwright/test";
import { execFile } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";

import { E2E_SERVER_URL } from "../e2e.constants.ts";

type CliOutput = {
  readonly exitCode: number;
  readonly output: string;
};

// scripts/e2e-server.sh keeps its data where profile "e2e" of this home folder expects it.
const cliHome = path.join(tmpdir(), "work-os-e2e-home-4399");

const runCli = async (commandArguments: readonly string[]): Promise<CliOutput> => {
  const finished = Promise.withResolvers<CliOutput>();
  const fullArguments = ["apps/cli/src/main.ts", ...commandArguments, "--profile", "e2e", "--server", E2E_SERVER_URL];
  execFile("node", fullArguments, { env: { ...process.env, HOME: cliHome }, timeout: 60_000 }, (error, stdout, stderr) => {
    finished.resolve({ exitCode: error === null ? 0 : 1, output: `${stdout}${stderr}` });
  });
  return finished.promise;
};

/** The CLI signs itself in on the server's machine and lists runs, triggers and the inbox, and the doctor checks connections and packages. */
export const useCli = async (): Promise<void> => {
  const runs = await runCli(["runs", "list"]);
  expect(runs).toMatchObject({ exitCode: 0 });
  expect(runs.output).toContain("Stream a long answer");

  const triggers = await runCli(["triggers", "list"]);
  expect(triggers).toMatchObject({ exitCode: 0 });
  expect(triggers.output).toContain("Nightly task");

  const inbox = await runCli(["inbox", "list"]);
  expect(inbox.exitCode).toBe(0);

  const badAnswer = await runCli(["inbox", "answer", "item-1", "maybe"]);
  expect(badAnswer.exitCode).toBe(1);
  expect(badAnswer.output).toContain("Answer with: reply");

  const doctor = await runCli(["doctor"]);
  expect(doctor.output).toMatch(/Connection .+ \(github\)/u);
  expect(doctor.output).toContain("Package e2e-extras");
  expect(doctor.output).toMatch(/Built in: home .+, base .+, calendar .+, email .+, github .+, slack /u);
  expect(doctor.output).toMatch(/Plugins: e2e-extras /u);
};
