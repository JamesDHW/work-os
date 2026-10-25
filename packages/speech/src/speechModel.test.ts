import { mkdtemp, readFile, rm, stat, writeFile, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { WorkOsError } from "@work-os/shared/WorkOsError";

import { downloadModelFile } from "./downloadModelFile.ts";
import { listMissingFiles } from "./listMissingFiles.ts";
import { modelFilePath } from "./modelFilePath.ts";
import { SPEECH_MODEL_FILES } from "./speech.constants.ts";

const folder = { path: "" };
const content = new TextEncoder().encode("0123456789abcdef");

// Serves `content`, honouring Range like Hugging Face's resolve endpoint; records the ranges asked for.
const fakeHub = (ranges: (string | null)[]): typeof fetch => async (_url, init) => {
  const range = new Headers(init?.headers).get("range");
  ranges.push(range);
  const start = range === null ? 0 : Number(/bytes=(\d+)-/u.exec(range)?.[1] ?? 0);
  const body = content.subarray(start);
  const headers = range === null ? { "content-length": String(body.length) } : { "content-length": String(body.length), "content-range": `bytes ${String(start)}-${String(content.length - 1)}/${String(content.length)}` };
  return new Response(body, { status: range === null ? 200 : 206, headers });
};

beforeEach(async () => {
  folder.path = await mkdtemp(path.join(tmpdir(), "work-os-speech-"));
});

afterEach(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("speech model files (D78)", () => {
  it("lists every file as missing in an empty folder", async () => {
    expect(await listMissingFiles(folder.path)).toEqual(SPEECH_MODEL_FILES.map((file) => file.path));
  });

  it("resumes a partial download with a Range request and moves the file into place", async () => {
    const file = { path: "config.json", bytes: content.length, sha256: null };
    const target = modelFilePath(folder.path, file.path);
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(`${target}.part`, content.subarray(0, 6));
    const ranges: (string | null)[] = [];

    const fetched = await downloadModelFile({ directory: folder.path, file, fetchUrl: fakeHub(ranges), onProgress: () => undefined });

    expect(ranges).toEqual(["bytes=6-"]);
    expect(fetched).toMatchObject({ path: "config.json", bytes: 16 });
    expect(await readFile(target, "utf8")).toBe("0123456789abcdef");
    await expect(stat(`${target}.part`)).rejects.toThrow();
  });

  it("refuses a file whose hash does not match the one recorded", async () => {
    const file = { path: "tokenizer.json", bytes: null, sha256: "0".repeat(64) };

    const fetched = await downloadModelFile({ directory: folder.path, file, fetchUrl: fakeHub([]), onProgress: () => undefined });

    expect(fetched).toBeInstanceOf(WorkOsError);
  });
});
