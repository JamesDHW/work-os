import type { FC } from "react";

import { relativeTime } from "./RelativeTime.css.ts";
import { formatRelativeTime } from "./formatRelativeTime.ts";

export type RelativeTimeProps = {
  readonly time: string;
};

/** A relative time ("2 m ago") with the absolute time on hover. It refreshes whenever the page re-renders. */
export const RelativeTime: FC<RelativeTimeProps> = ({ time }) => (
  <time className={relativeTime} dateTime={time} title={new Date(time).toLocaleString()}>
    {formatRelativeTime(time, Date.now())}
  </time>
);
