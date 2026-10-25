import { mkdir, mkdtemp, rm, writeFile } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { DEFAULT_SECRET_FILES } from "@work-os/domain/egress/secretBoundary.constants";

import { collectFolderSecrets } from "./collectFolderSecrets.ts";
import { hashSecret } from "./hashSecret.ts";

const folder = { path: "" };

beforeAll(async () => {
  folder.path = await mkdtemp(join(tmpdir(), "work-os-secrets-"));
  await mkdir(join(folder.path, "config"));
  await mkdir(join(folder.path, "node_modules", "pkg"), { recursive: true });
  await writeFile(join(folder.path, ".env"), "NODE_ENV=development\nSTRIPE_KEY=sk_live_abcdef0123456789\n");
  await writeFile(join(folder.path, "config", "server.pem"), "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASC\n-----END PRIVATE KEY-----\n");
  await writeFile(join(folder.path, "node_modules", "pkg", ".env"), "TOKEN=ignored_because_dependency_1234\n");
  await writeFile(join(folder.path, "README.md"), "API_KEY=not_a_secret_file_123456\n");
});

afterAll(async () => {
  await rm(folder.path, { recursive: true, force: true });
});

describe("collectFolderSecrets", () => {
  it("hashes values from secret-named files outside dependencies, naming the file each came from", async () => {
    const secrets = await collectFolderSecrets(folder.path, { salt: "salt-1", secrets: [], secretFiles: DEFAULT_SECRET_FILES, inspectTls: false });

    expect(secrets.toSorted((left, right) => left.origin.localeCompare(right.origin))).toEqual([
      { hash: hashSecret("salt-1", "sk_live_abcdef0123456789"), origin: "./.env" },
      { hash: hashSecret("salt-1", "MIIEvQIBADANBgkqhkiG9w0BAQEFAASC"), origin: "./config/server.pem" },
    ]);
  });
});
