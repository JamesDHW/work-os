import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import type { ConnectionKindDefinition } from "./ConnectionKindRegistry.ts";

const isMissing = (field: ConnectionKindDefinition["fields"][number], fields: Readonly<Record<string, string>>): boolean =>
  !field.isOptional && (fields[field.name] ?? "").trim().length === 0;

/**
 * The secret a connection stores: the one field's value for a single-field kind (a token), otherwise the fields as one
 * JSON object, which the adapter parses with its schema. Fields the kind does not declare are dropped.
 */
export const composeConnectionSecret = (kind: ConnectionKindDefinition, fields: Readonly<Record<string, string>>): string | InvalidRequestError => {
  const missing = kind.fields.filter((field) => isMissing(field, fields));
  if (missing.length > 0) return new InvalidRequestError(`${kind.label} needs ${missing.map((field) => field.label).join(", ")}.`);

  const onlyField = kind.fields.length === 1 ? kind.fields[0] : undefined;
  if (onlyField !== undefined) return (fields[onlyField.name] ?? "").trim();

  const known = kind.fields.flatMap((field) => {
    const value = (fields[field.name] ?? "").trim();
    return value.length === 0 ? [] : [[field.name, value] as const];
  });
  return JSON.stringify(Object.fromEntries(known));
};
