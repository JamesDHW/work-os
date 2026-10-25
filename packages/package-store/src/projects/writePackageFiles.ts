import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { mkdir, writeFile } from "fs/promises";
import { dirname, join } from "path";

export const writePackageFiles = async (directory: string, files: Readonly<Record<string, string>>): Promise<WorkOsError | undefined> => {
  const written = await tryCatchAsync(() =>
    Promise.all(
      Object.entries(files).map(async ([path, content]) => {
        await mkdir(dirname(join(directory, path)), { recursive: true });
        await writeFile(join(directory, path), content);
      }),
    ),
  );
  return written instanceof WorkOsError ? written : undefined;
};
