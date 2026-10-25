import type { FC } from "react";

import { dotRecipe } from "./Dot.css.ts";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral";

export type DotProps = {
  readonly tone: Tone;
  readonly isPulsing?: boolean;
};

export const Dot: FC<DotProps> = ({ tone, isPulsing }) => <span className={dotRecipe({ tone, isPulsing: isPulsing ?? false })} aria-hidden />;
