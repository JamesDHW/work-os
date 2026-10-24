import { Type } from "@earendil-works/pi-ai";
import { defineTool, type ToolRegistration } from "@earendil-works/pi-durable";
import type { RunToolHandlers } from "@work-os/core/runs/RunToolHandlers";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { readRunId } from "../runs/readRunId.ts";
import { ASK_USER_DESCRIPTION } from "./askUserTool.constants.ts";
import { errorResult, textResult } from "./toolResults.ts";

const AskUserParameters = Type.Object({
  question: Type.String({ description: "One focused question. Ask one thing at a time." }),
  options: Type.Optional(
    Type.Array(Type.String(), {
      description: "Suggested answers as short labels (a few words), not sentences. Never add an 'other' or 'something else' option: the user can always type their own answer.",
    }),
  ),
  allowFreeText: Type.Optional(Type.Boolean({ description: "Defaults to true. Set false only when the answer must be exactly one of the options." })),
});

export const createAskUserTool = (askUser: RunToolHandlers["askUser"]): ToolRegistration<typeof AskUserParameters> =>
  defineTool({
    name: "ask_user",
    description: ASK_USER_DESCRIPTION,
    parameters: AskUserParameters,
    replay: "safe",
    execute: async (args, api, context) => {
      const runId = await readRunId(api, api.conversationId, context);
      if (runId === null) return errorResult("This conversation is not attached to a run.");

      const question = { runId, taskId: String(api.taskId), question: args.question, options: args.options ?? [], allowFreeText: args.allowFreeText ?? true };
      const answer = await askUser(question);
      if (answer instanceof WorkOsError) return errorResult(answer.message);
      return textResult(answer);
    },
  });
