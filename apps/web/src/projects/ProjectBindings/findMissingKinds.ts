import type { Capability, Connection, Standard } from "#web/api/apiTypes.ts";

/** The connection kinds a bound standard's capabilities need and the workspace has no connection for. */
export const findMissingKinds = (standard: Standard | undefined, capabilities: readonly Capability[], connections: readonly Connection[]): readonly string[] => {
  if (standard === undefined) return [];

  const kinds = capabilities.filter((capability) => standard.capabilities.includes(capability.id)).map((capability) => capability.connectionKind);
  const connected = new Set(connections.map((connection) => connection.kind));
  return [...new Set(kinds)].filter((kind) => kind.length > 0 && !connected.has(kind)).toSorted();
};
