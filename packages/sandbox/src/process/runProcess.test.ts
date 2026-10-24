import { describe, expect, it } from "vitest";

import { runProcess } from "./runProcess.ts";

describe("runProcess", () => {
  it("reports the outcome of a command that exits without reading its input", async () => {
    const outcome = await runProcess({ command: "bash", arguments: ["-c", "exit 0"], stdin: "x".repeat(4_000_000), timeoutSeconds: 10 });

    expect(outcome).toEqual({ exitCode: 0, output: "", isTimedOut: false });
  });
});
