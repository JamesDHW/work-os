import { Type } from "@earendil-works/pi-ai";
import { defineTool, type ToolRegistration } from "@earendil-works/pi-durable";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";
import { CapabilityIdSchema } from "@work-os/protocol/common/identifiers.schema";
import { JsonObjectSchema } from "@work-os/protocol/common/json.schema";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { readHomeWorkspaceId } from "../runs/readHomeWorkspaceId.ts";
import { errorResult, textResult } from "./toolResults.ts";

const UseCapabilityParameters = Type.Object({
  capability: Type.String({ description: "A workos.* capability id, such as workos.run.start." }),
  target: Type.String({ description: "What the capability acts on, as its description says; empty when it says so." }),
  arguments: Type.Record(Type.String(), Type.Unknown(), { description: "Capability arguments as a JSON object." }),
});

/** The Home agent's one tool. Writes wait for the user's approval of the proposal in the Inbox. */
export const createUseCapabilityTool = (callHomeCapability: HomeToolHandlers["callHomeCapability"]): ToolRegistration<typeof UseCapabilityParameters> =>
  defineTool({
    name: "use_capability",
    description: "Use a work-os capability: read the workspace, remember something, or propose an action. Writes wait for the user's approval.",
    parameters: UseCapabilityParameters,
    replay: "safe",
    execute: async (args, api, context) => {
      const workspaceId = await readHomeWorkspaceId(api, api.conversationId, context);
      if (workspaceId === null) return errorResult("This conversation is not a Home conversation.");

      const capabilityId = CapabilityIdSchema.safeParse(args.capability);
      const capabilityArguments = JsonObjectSchema.safeParse(args.arguments);
      if (!capabilityId.success) return errorResult(`"${args.capability}" is not a capability id.`);
      if (!capabilityArguments.success) return errorResult("arguments must be a JSON object.");

      const call = { workspaceId, taskId: String(api.taskId), capabilityId: capabilityId.data, target: args.target, arguments: capabilityArguments.data };
      const result = await callHomeCapability(call);
      if (result instanceof WorkOsError) return errorResult(result.message);
      return textResult(result);
    },
  });
