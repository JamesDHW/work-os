import type { FC, ReactNode } from "react";

import { Icon, type IconName } from "../Icon/Icon.tsx";
import { chipRecipe } from "./Chip.css.ts";

export type ChipTone = "neutral" | "accent" | "warning" | "danger" | "success";

export type ChipProps = {
  readonly children: ReactNode;
  readonly icon?: IconName;
  /** Ids, paths, branches and capability names are monospace. */
  readonly isMono?: boolean;
  readonly tone?: ChipTone;
  readonly title?: string;
};

export const Chip: FC<ChipProps> = ({ children, icon, isMono, tone, title }) => (
  <span className={chipRecipe({ isMono: isMono ?? false, tone: tone ?? "neutral" })} title={title}>
    {icon === undefined ? null : <Icon name={icon} size="small" />}
    {children}
  </span>
);
