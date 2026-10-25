import { defineExtension, type Extension } from "@earendil-works/pi-durable";
import type { HomeToolHandlers } from "@work-os/core/home/HomeToolHandlers";

import { HOME_EXTENSION_NAME } from "./harness.constants.ts";
import { createUseCapabilityTool } from "./tools/useCapabilityTool.ts";

export const createHomeExtension = (handlers: HomeToolHandlers): Extension =>
  defineExtension({ name: HOME_EXTENSION_NAME, tools: [createUseCapabilityTool(handlers.callHomeCapability)] });
