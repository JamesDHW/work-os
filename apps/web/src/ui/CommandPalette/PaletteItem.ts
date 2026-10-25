import type { IconName } from "../Icon/Icon.tsx";

export type PaletteItem = {
  readonly id: string;
  readonly group: string;
  readonly label: string;
  readonly hint?: string;
  readonly icon: IconName;
  /** Extra words the item matches, beyond its label. */
  readonly keywords?: string;
  /** Always listed, whatever the query (for example "Ask the Home agent: …"). */
  readonly isPinned?: boolean;
};
