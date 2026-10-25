import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Trigger } from "../../api/apiTypes.ts";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { todayList, todayRow, todayTime } from "./Today.css.ts";
import { firesToday } from "./firesToday.ts";

export type TodayProps = {
  readonly workspaceId: string;
  readonly triggers: readonly Trigger[];
};

const formatTime = (time: string | null): string => {
  if (time === null) return "";

  return new Date(time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

/** The schedules that fire today. Calendar events join them with the calendar source. */
export const Today: FC<TodayProps> = ({ workspaceId, triggers }) => {
  const due = firesToday(triggers, new Date());
  if (due.length === 0) return <EmptyState>Nothing is scheduled for today.</EmptyState>;

  return (
    <ul className={todayList}>
      {due.map((trigger) => (
        <li key={trigger.id} className={todayRow}>
          <span className={todayTime}>{formatTime(trigger.nextFireAt)}</span>
          <Link to="/w/$workspaceId/triggers" params={{ workspaceId }}>
            {trigger.name}
          </Link>
        </li>
      ))}
    </ul>
  );
};
