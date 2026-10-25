import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

export const saveStandardCapability = defineCapability({
  id: "workos.standard.save",
  connectionKind: "",
  description:
    "Save a standard to the workspace package as a Git commit. Target: the standard id. The user approves, and may edit, the exact text.",
  // D54: changing a standard is always a one-off approval, never a standing grant.
  effect: "irreversible",
  executionSite: "server",
  editableFields: ["standardMarkdown", "methodMarkdown"],
  argumentsSchema: z.object({
    standardMarkdown: z.string().min(1),
    methodMarkdown: z.string().default(""),
    summary: z.string().min(1).default("Update a standard"),
    /** improve-standard: what should go better and why (D57). */
    hypothesis: z.string().default(""),
    /** improve-standard: the observation ids the change rests on, shown beside the diff in the approval. */
    citedObservations: z.array(z.string()).default([]),
    replaces: z.string().default(""),
  }),
  execute: async (context) => {
    const files = {
      [`standards/${context.target}/STANDARD.md`]: context.arguments.standardMarkdown,
      [`standards/${context.target}/METHOD.md`]: context.arguments.methodMarkdown,
    };
    const { summary, hypothesis, citedObservations } = context.arguments;
    const cited = citedObservations.length === 0 ? "" : `\n\nCites observations: ${citedObservations.join(", ")}`;
    const rationale = hypothesis.length === 0 ? "" : `\n\nHypothesis: ${hypothesis}`;
    const revision = await context.workspaceFiles.writeFiles(files, `${summary} (${context.target})${rationale}${cited}`);
    if (typeof revision !== "string") return revision;

    return `Saved standard ${context.target} as revision ${revision}.`;
  },
});
