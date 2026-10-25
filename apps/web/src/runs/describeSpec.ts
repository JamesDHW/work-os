import type { KeyValueEntry } from "#web/ui/KeyValue/KeyValue.tsx";
import { readSpecList, readSpecText, readSpecValue } from "./readSpecValue.ts";

const joined = (values: readonly string[]): string => (values.length === 0 ? "None" : values.join(", "));

const describeChecks = (spec: unknown): string => {
  const checks = readSpecValue(spec, ["standard", "checks"]);
  const hasChecks = Array.isArray(checks) && checks.length > 0;
  if (!hasChecks) return "None";

  return checks.map((check) => `${readSpecText(check, ["name"])}: ${readSpecText(check, ["command"])}`).join("\n");
};

const describePackages = (spec: unknown): string => {
  const packages = readSpecValue(spec, ["packages"]);
  if (!Array.isArray(packages)) return "Not recorded for this run";

  return packages.map((entry) => `${readSpecText(entry, ["name"])} ${readSpecText(entry, ["version"])} (${readSpecText(entry, ["origin"])})`).join("\n");
};

const describeStart = (spec: unknown): string => {
  const kind = readSpecText(spec, ["trigger", "kind"]);
  switch (kind) {
    case "schedule":
      return `Schedule "${readSpecText(spec, ["trigger", "name"])}"`;
    case "event":
      return `Trigger "${readSpecText(spec, ["trigger", "name"])}" on ${readSpecText(spec, ["trigger", "source"])}, signal ${readSpecText(spec, ["trigger", "signalId"])}`;
    case "homeAgent":
      return `Home agent, conversation ${readSpecText(spec, ["trigger", "conversationId"])}`;
    default:
      return "By hand";
  }
};

// D73: where the checks, environment and criteria came from; runs before phase 3 recorded none.
const describeResolution = (spec: unknown): string => {
  const isBound = readSpecValue(spec, ["resolution", "isBound"]);
  if (isBound === undefined) return "Not recorded for this run";
  if (isBound !== true) return "Not bound by the project: the standard as written";

  const parts = [`checks from the ${readSpecText(spec, ["resolution", "checks"])}`, `environment from the ${readSpecText(spec, ["resolution", "environment"])}`];
  const hasLocalCriteria = readSpecText(spec, ["resolution", "criteria"]) === "standardAndBinding";
  return `Bound by the project: ${[...parts, ...(hasLocalCriteria ? ["criteria added by the binding"] : [])].join(", ")}`;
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
  { label: "Binding", value: describeResolution(spec) },
  { label: "Started", value: describeStart(spec) },
  { label: "Packages", value: describePackages(spec), isMono: true },
];
