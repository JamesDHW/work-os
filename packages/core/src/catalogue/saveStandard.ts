import type { UserId, WorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import type { Standard } from "@work-os/domain/standards/Standard";
import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { EventBus } from "../events/EventBus.ts";
import type { RecordObservation } from "../observations/recordObservation.ts";
import type { WorkspacePackages } from "./WorkspacePackages.ts";

export type SaveStandardInput = {
  readonly workspaceId: WorkspaceId;
  readonly userId: UserId;
  readonly standard: Standard;
};

type SaveStandardDependencies = {
  readonly workspacePackages: Pick<WorkspacePackages, "readAgent" | "readStandard" | "saveStandard">;
  readonly recordObservation: RecordObservation;
  readonly eventBus: Pick<EventBus, "publish">;
};

export type SaveStandard = (input: SaveStandardInput) => Promise<Standard | WorkOsError>;

export const createSaveStandard = (dependencies: SaveStandardDependencies): SaveStandard => {
  return async (input) => {
    const agent = await dependencies.workspacePackages.readAgent(input.workspaceId, input.standard.agentId);
    if (agent instanceof WorkOsError) return new InvalidRequestError(`Agent "${input.standard.agentId}" does not exist.`, { cause: agent });

    const previous = await dependencies.workspacePackages.readStandard(input.workspaceId, input.standard.id);
    const saved = await dependencies.workspacePackages.saveStandard(input.workspaceId, input.standard);
    if (saved instanceof WorkOsError) return saved;

    // D55: only a person raises or lowers autonomy, and every change is on record.
    const previousAutonomy = previous instanceof WorkOsError ? saved.autonomy : previous.autonomy;
    if (previousAutonomy !== saved.autonomy) {
      await dependencies.recordObservation({
        workspaceId: input.workspaceId,
        runId: null,
        standardId: saved.id,
        kind: "autonomyChanged",
        detail: { from: previousAutonomy, to: saved.autonomy },
        source: { kind: "user", userId: input.userId },
      });
    }

    dependencies.eventBus.publish({ kind: "catalogueUpdated", workspaceId: input.workspaceId });
    return saved;
  };
};
