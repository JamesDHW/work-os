import { readSignalField } from "../triggers/readSignalField.ts";
import type { Signal } from "../triggers/Signal.ts";
import type { SignalFilter } from "../triggers/SignalFilter.ts";

const domainOf = (address: string): string | null => {
  const domain = /@([A-Za-z0-9.-]+)>?\s*$/u.exec(address)?.[1];
  return domain === undefined ? null : `@${domain.toLowerCase()}`;
};

const firstOf = (values: readonly string[]): string | null => values[0] ?? null;

/**
 * Where a signal came from, as the filter a routing rule for it would use: the repository, else the channel, else the
 * sender's domain. Null when the source gives none of them.
 */
export const describeSignalOrigin = (signal: Signal): SignalFilter | null => {
  const repository = firstOf(readSignalField(signal, "repository"));
  if (repository !== null) return { field: "repository", operator: "equals", value: repository };

  const channel = firstOf(readSignalField(signal, "channel"));
  if (channel !== null) return { field: "channel", operator: "equals", value: channel };

  const from = firstOf(readSignalField(signal, "from"));
  const domain = from === null ? null : domainOf(from);
  return domain === null ? null : { field: "from", operator: "contains", value: domain };
};
