import type { Models } from "@earendil-works/pi-ai";
import type { TextModel } from "@work-os/core/models/TextModel";
import { NotFoundError } from "@work-os/shared/NotFoundError";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { messageText } from "../runs/messageText.ts";

export const createTextModel = (models: Models): TextModel => ({
  complete: async (input) => {
    const model = models.getModel(input.model.provider, input.model.modelId);
    if (model === undefined) return new NotFoundError(`No provider serves ${input.model.provider}/${input.model.modelId}.`);

    const message = await tryCatchAsync(() =>
      models.completeSimple(model, { systemPrompt: input.system, messages: [{ role: "user", content: input.prompt, timestamp: Date.now() }] }),
    );
    if (message instanceof WorkOsError) return message;
    if (message.stopReason === "error") return new WorkOsError(message.errorMessage ?? "The model call failed.");

    const { usage } = message;
    const call = {
      id: `text:${message.timestamp}:${input.model.provider}/${input.model.modelId}`,
      provider: message.provider,
      model: message.model,
      // completeSimple asks for no reasoning.
      thinkingLevel: "off" as const,
      inputTokens: usage.input,
      outputTokens: usage.output,
      cacheReadTokens: usage.cacheRead,
      cacheWriteTokens: usage.cacheWrite,
      cost: usage.cost.total,
      calledAt: new Date(message.timestamp).toISOString(),
    };
    return { text: messageText(message), call };
  },
});
