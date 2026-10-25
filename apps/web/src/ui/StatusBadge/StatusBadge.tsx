import type { FC } from "react";

import { Dot, type Tone } from "../Dot/Dot.tsx";
import { statusBadge } from "./StatusBadge.css.ts";

export type StatusTone = Tone;

export type StatusBadgeProps = {
  readonly tone: StatusTone;
  readonly label: string;
  readonly isPulsing?: boolean;
};

export const StatusBadge: FC<StatusBadgeProps> = ({ tone, label, isPulsing }) => (
  <span className={statusBadge}>
    <Dot tone={tone} isPulsing={isPulsing ?? false} />
    {label}
  </span>
);
