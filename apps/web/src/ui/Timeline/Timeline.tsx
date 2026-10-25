import type { FC, ReactNode } from "react";

import { Dot, type Tone } from "../Dot/Dot.tsx";
import { RelativeTime } from "../RelativeTime/RelativeTime.tsx";
import { timeline, timelineDetail, timelineItem, timelineTime, timelineTitle } from "./Timeline.css.ts";

export type TimelineEntry = {
  readonly id: string;
  readonly time: string | null;
  readonly title: ReactNode;
  readonly detail?: ReactNode;
  readonly tone: Tone;
};

export type TimelineProps = {
  readonly entries: readonly TimelineEntry[];
};

export const Timeline: FC<TimelineProps> = ({ entries }) => (
  <ol className={timeline}>
    {entries.map((entry) => (
      <li key={entry.id} className={timelineItem}>
        <Dot tone={entry.tone} />
        <span className={timelineTitle}>
          {entry.title}
          {entry.detail === undefined ? null : <span className={timelineDetail}>{entry.detail}</span>}
        </span>
        <span className={timelineTime}>{entry.time === null ? null : <RelativeTime time={entry.time} />}</span>
      </li>
    ))}
  </ol>
);
