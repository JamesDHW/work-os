import type { CapabilityDefinition } from "../capabilities/CapabilityDefinition.ts";

/** The Home agent's preset, then the work-os capabilities it may use, each with what it does and whether it asks first. */
export const composeHomeInstructions = (agentInstructions: string, capabilities: readonly CapabilityDefinition[]): string => {
  const listed = capabilities.map((capability) => `- ${capability.id} (${describeEffect(capability)}): ${capability.description}`);
  const capabilitySection = listed.length === 0 ? "No work-os capabilities are installed." : listed.join("\n");
  return `${agentInstructions.trim()}\n\n<capabilities>\nCall these with use_capability.\n${capabilitySection}\n</capabilities>`;
};

const describeEffect = (capability: CapabilityDefinition): string => {
  switch (capability.effect) {
    case "read":
      return "reads, no approval";
    case "reversible":
      return "writes, asks the user first";
    case "irreversible":
      return "cannot be undone, always asks";
    default:
      return capability.effect satisfies never;
  }
};
