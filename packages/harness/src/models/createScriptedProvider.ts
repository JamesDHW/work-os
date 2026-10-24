import {
  fauxAssistantMessage,
  fauxProvider,
  fauxText,
  fauxToolCall,
  type AssistantMessage,
  type FauxProviderHandle,
  type FauxResponseFactory,
  type Provider,
} from "@earendil-works/pi-ai";

import { SCRIPTED_MODEL_ID, SCRIPTED_PROVIDER_ID } from "../harness.constants.ts";
import { chooseScriptedResponse } from "./chooseScriptedResponse.ts";
import type { ScriptedModel, ScriptedResponse, ScriptedTurn } from "./ScriptedResponse.ts";

export const createScriptedProvider = (model: ScriptedModel): Provider => {
  switch (model.kind) {
    case "queue": {
      const scripted = fauxProvider({ provider: SCRIPTED_PROVIDER_ID, models: [{ id: SCRIPTED_MODEL_ID }] });
      scripted.setResponses(model.responses.map(toAssistantMessage));
      return scripted.provider;
    }
    case "turns": {
      const speed = model.tokensPerSecond === undefined ? {} : { tokensPerSecond: model.tokensPerSecond };
      const scripted = fauxProvider({ provider: SCRIPTED_PROVIDER_ID, models: [{ id: SCRIPTED_MODEL_ID }], ...speed });
      scripted.setResponses([createTurnStep(scripted, model.turns)]);
      return scripted.provider;
    }
    default:
      return model satisfies never;
  }
};

// The faux provider consumes one queued step per call, so the step queues itself again before answering.
const createTurnStep = (scripted: FauxProviderHandle, turns: readonly ScriptedTurn[]): FauxResponseFactory => {
  const step: FauxResponseFactory = (context) => {
    scripted.appendResponses([step]);
    return toAssistantMessage(chooseScriptedResponse(turns, context.messages));
  };
  return step;
};

const toAssistantMessage = (response: ScriptedResponse): AssistantMessage => {
  const textBlocks = response.text.length > 0 ? [fauxText(response.text)] : [];
  const toolCallBlocks = response.toolCalls.map((call) => fauxToolCall(call.name, call.arguments));
  const stopReason = toolCallBlocks.length > 0 ? "toolUse" : "stop";
  return fauxAssistantMessage([...textBlocks, ...toolCallBlocks], { stopReason });
};
