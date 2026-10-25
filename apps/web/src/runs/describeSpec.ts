import type { KeyValueEntry } from "../ui/KeyValue/KeyValue.tsx";
import { readSpecList, readSpecText, readSpecValue } from "./readSpecValue.ts";

const joined = (values: readonly string[]): string => (values.length === 0 ? "None" : values.join(", "));

const describeChecks = (spec: unknown): string => {
  const checks = readSpecValue(spec, ["standard", "checks"]);
  const hasChecks = Array.isArray(checks) && checks.length > 0;
  if (!hasChecks) return "None";

  return checks.map((check) => `${readSpecText(check, ["name"])}: ${readSpecText(check, ["command"])}`).join("\n");
};

/** The run spec as a list of the things that composed it (D03: everything that configured a run is in its spec). */
export const describeSpec = (spec: unknown): readonly KeyValueEntry[] => [
  { label: "Standard", value: `${readSpecText(spec, ["standard", "id"])} @ ${readSpecText(spec, ["standard", "packageRevision"]).slice(0, 10)}`, isMono: true },
  { label: "Review", value: readSpecText(spec, ["standard", "review"]) },
  { label: "Autonomy", value: readSpecText(spec, ["standard", "autonomy"]) },
  { label: "Agent", value: readSpecText(spec, ["agent", "id"]), isMono: true },
  { label: "Model", value: `${readSpecText(spec, ["agent", "model", "provider"])}/${readSpecText(spec, ["agent", "model", "modelId"])}`, isMono: true },
  { label: "Thinking", value: readSpecText(spec, ["agent", "thinkingLevel"]) },
  { label: "Folder", value: readSpecText(spec, ["project", "path"]), isMono: true },
  { label: "Environment", value: readSpecText(spec, ["environment", "id"]), isMono: true },
  { label: "Network", value: joined(readSpecList(spec, ["environment", "egress"])), isMono: true },
  { label: "Capabilities", value: joined(readSpecList(spec, ["capabilities"])), isMono: true },
  { label: "Skills", value: joined(readSpecList(spec, ["skills"])), isMono: true },
  { label: "Checks", value: describeChecks(spec), isMono: true },
];
