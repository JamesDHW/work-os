import type { StandardId } from "@work-os/domain/identifiers/Identifiers";
import { parseStandardChange } from "@work-os/domain/standards/parseStandardChange";
import type { StandardChange } from "@work-os/domain/standards/StandardChange";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { runGit } from "../git/runGit.ts";

const FIELD = "\u001f";
const RECORD = "\u001e";

/** The workspace package's commits that touched a standard, newest first. A bundled standard never saved here has none. */
export const readStandardHistory = async (directory: string, standardId: StandardId, limit: number): Promise<readonly StandardChange[] | WorkOsError> => {
  const log = await runGit(directory, ["log", `-n${String(limit)}`, `--format=%H${FIELD}%cI${FIELD}%B${RECORD}`, "--", `standards/${standardId}`]);
  if (log instanceof WorkOsError) return log;

  return log
    .split(RECORD)
    .map((record) => record.trim())
    .filter((record) => record.length > 0)
    .flatMap((record) => {
      const [revision = "", savedAt = "", message = ""] = record.split(FIELD);
      return revision.length === 0 ? [] : [parseStandardChange(revision, savedAt, message)];
    });
};
