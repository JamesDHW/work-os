import { parseJson } from "../../api/parseJson.ts";

export type DevcontainerJson = Readonly<Record<string, unknown>>;

const isJsonObject = (value: unknown): value is DevcontainerJson => typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown): value is string => typeof value === "string";

/** The devcontainer.json text as an object, or null when it is not a JSON object. */
export const parseDevcontainer = (text: string): DevcontainerJson | null => {
  const parsed = parseJson(text);
  if (!isJsonObject(parsed)) return null;
  return parsed;
};

const readObject = (parent: DevcontainerJson, key: string): DevcontainerJson => {
  const child = parent[key];
  if (!isJsonObject(child)) return {};
  return child;
};

const readWorkOs = (devcontainer: DevcontainerJson): DevcontainerJson => readObject(readObject(devcontainer, "customizations"), "workos");

/** `customizations.workos.egress`: the hosts the run's container may reach. */
export const readEgress = (devcontainer: DevcontainerJson): readonly string[] => {
  const egress = readWorkOs(devcontainer)["egress"];
  if (!Array.isArray(egress)) return [];
  return egress.filter(isString);
};

/** `customizations.workos.inspectTls` (D69). */
export const readInspectTls = (devcontainer: DevcontainerJson): boolean => readWorkOs(devcontainer)["inspectTls"] === true;

/** The devcontainer with fields of `customizations.workos` replaced, everything else kept. */
export const withWorkOs = (devcontainer: DevcontainerJson, fields: DevcontainerJson): DevcontainerJson => ({
  ...devcontainer,
  customizations: { ...readObject(devcontainer, "customizations"), workos: { ...readWorkOs(devcontainer), ...fields } },
});

export const formatDevcontainer = (devcontainer: DevcontainerJson): string => `${JSON.stringify(devcontainer, null, 2)}\n`;
