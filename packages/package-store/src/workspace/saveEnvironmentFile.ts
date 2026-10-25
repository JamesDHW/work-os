import type { EnvironmentDefinition } from "@work-os/domain/environments/EnvironmentDefinition";
import type { EnvironmentId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { JsonObject } from "@work-os/domain/json/Json";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";

import { readEnvironment } from "../environments/readEnvironment.ts";
import { DEVCONTAINER_FILE, ENVIRONMENTS_FOLDER } from "../files/files.constants.ts";
import { commitAll } from "../git/commitAll.ts";

type SaveEnvironmentFileOptions = {
  readonly workspaceDirectory: (workspaceId: WorkspaceId) => string;
};

/**
 * devcontainer.json in the workspace package (overriding a bundled environment of the same id, D35). It is read back
 * with the same schema before it is committed, so a file that does not parse is never saved.
 */
export const createSaveEnvironmentFile = (options: SaveEnvironmentFileOptions) => {
  return async (workspaceId: WorkspaceId, environmentId: EnvironmentId, devcontainer: JsonObject): Promise<EnvironmentDefinition | WorkOsError> => {
    const directory = options.workspaceDirectory(workspaceId);
    const environmentDirectory = join(directory, ENVIRONMENTS_FOLDER, environmentId);
    const written = await tryCatchAsync(async () => {
      await mkdir(environmentDirectory, { recursive: true });
      await writeFile(join(environmentDirectory, DEVCONTAINER_FILE), `${JSON.stringify(devcontainer, null, 2)}\n`);
    });
    if (written instanceof WorkOsError) return written;

    const environment = await readEnvironment(environmentDirectory, environmentId);
    if (environment instanceof WorkOsError) return environment;
    const committed = await commitAll(directory, `Update environment ${environmentId}`);
    return committed instanceof WorkOsError ? committed : environment;
  };
};
