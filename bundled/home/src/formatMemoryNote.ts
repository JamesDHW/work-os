import type { WorkOsCaller } from "@work-os/sdk/WorkOsHost";

export type MemorySource = {
  readonly kind: string;
  readonly id: string;
  readonly quote: string;
};

/**
 * A memory note: frontmatter with its `sources:` (D57) and any further lines (a routing rule's `route:`), then the
 * note. JSON strings are valid YAML scalars.
 */
export const formatMemoryNote = (body: string, sources: readonly MemorySource[], savedAt: string, extraLines: readonly string[] = []): string => {
  const sourceLines = sources.flatMap((source) => [
    `  - kind: ${JSON.stringify(source.kind)}`,
    `    id: ${JSON.stringify(source.id)}`,
    `    quote: ${JSON.stringify(source.quote)}`,
  ]);
  return ["---", ...extraLines, "sources:", ...sourceLines, `saved: ${JSON.stringify(savedAt)}`, "---", body.trim(), ""].join("\n");
};

/** The caller is always a source, so a note can be traced even when the agent forgets to cite one. */
export const withCallerSource = (sources: readonly MemorySource[], caller: WorkOsCaller, quote: string): readonly MemorySource[] => {
  const callerSource = caller.kind === "unknown" ? { kind: "unknown", id: "", quote } : { kind: caller.kind, id: caller.id, quote };
  const hasCaller = sources.some((source) => source.kind === callerSource.kind && source.id === callerSource.id);
  return hasCaller ? sources : [callerSource, ...sources];
};
