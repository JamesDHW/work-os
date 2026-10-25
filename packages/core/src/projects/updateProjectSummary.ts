import { composeSummaryPrompt, limitSummary } from "@work-os/domain/projects/composeSummaryPrompt";
import { SUMMARY_SYSTEM_PROMPT } from "@work-os/domain/projects/projectSummary.constants";
import { resolveModelReference } from "@work-os/domain/agents/resolveModelReference";
import { withTierFallback } from "@work-os/domain/models/withTierFallback";
import type { Run } from "@work-os/domain/runs/Run";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import type { WorkspacePackages } from "../catalogue/WorkspacePackages.ts";
import type { TextModel } from "../models/TextModel.ts";
import type { Logger } from "../system/Logger.ts";
import type { SystemClock } from "../system/SystemClock.ts";
import type { RecordModelUsage } from "../usage/recordModelUsage.ts";
import type { ProjectKnowledgeStore } from "./ProjectKnowledgeStore.ts";
import type { ProjectStore } from "./ProjectStore.ts";

type UpdateProjectSummaryDependencies = {
  readonly projectStore: Pick<ProjectStore, "findProject">;
  readonly projectKnowledgeStore: ProjectKnowledgeStore;
  readonly workspacePackages: Pick<WorkspacePackages, "readModelAliases">;
  readonly textModel: TextModel;
  readonly recordModelUsage: RecordModelUsage;
  readonly clock: SystemClock;
  readonly logger: Logger;
};

export type UpdateProjectSummary = (run: Run) => Promise<undefined>;

// D56: after a run completes, a short step on the fast tier folds what it did into the project's summary. It never
// holds the run up and never fails it; a failure is logged and the summary stays as it was.
export const createUpdateProjectSummary = (dependencies: UpdateProjectSummaryDependencies): UpdateProjectSummary => {
  return async (run) => {
    const updated = await updateSummary(dependencies, run);
    if (updated instanceof WorkOsError) {
      dependencies.logger.warn("Could not update the project summary.", { runId: run.id, message: updated.message });
    }
    return undefined;
  };
};

const updateSummary = async (dependencies: UpdateProjectSummaryDependencies, run: Run): Promise<WorkOsError | undefined> => {
  const [project, knowledge, aliases] = await Promise.all([
    dependencies.projectStore.findProject(run.workspaceId, run.projectId),
    dependencies.projectKnowledgeStore.readProjectKnowledge(run.workspaceId, run.projectId),
    dependencies.workspacePackages.readModelAliases(run.workspaceId),
  ]);
  if (project instanceof WorkOsError) return project;
  if (knowledge instanceof WorkOsError) return knowledge;
  if (aliases instanceof WorkOsError) return aliases;

  const model = resolveModelReference("fast", withTierFallback(aliases));
  if (model instanceof WorkOsError) return model;

  const prompt = composeSummaryPrompt(project.name, knowledge.summary?.markdown ?? null, { standardId: run.standardId, prompt: run.spec.prompt, summary: run.summary ?? "" });
  const completion = await dependencies.textModel.complete({ model, system: SUMMARY_SYSTEM_PROMPT, prompt });
  if (completion instanceof WorkOsError) return completion;

  await dependencies.recordModelUsage({ conversationId: `summary:${run.id}`, runId: run.id, workspaceId: run.workspaceId, calls: [completion.call] });
  return dependencies.projectKnowledgeStore.saveProjectSummary({
    workspaceId: run.workspaceId,
    projectId: run.projectId,
    markdown: limitSummary(completion.text),
    source: { kind: "run", id: run.id, quote: run.summary ?? "" },
    savedAt: dependencies.clock.now(),
  });
};
