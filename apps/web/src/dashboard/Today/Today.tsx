import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { AgendaEntry, Trigger } from "../../api/apiTypes.ts";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { eventCard, eventOrigin, eventStrip, eventTime, eventTitle, nextEventCard, todayList, todayRow, todayTime } from "./Today.css.ts";
import { findNextEntry } from "./findNextEntry.ts";
import { firesToday } from "./firesToday.ts";

export type TodayProps = {
  readonly workspaceId: string;
  readonly triggers: readonly Trigger[];
  readonly agenda: readonly AgendaEntry[];
};

const formatTime = (time: string | null): string => {
  if (time === null) return "";

  return new Date(time).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

const formatSpan = (entry: AgendaEntry): string => {
  if (entry.isAllDay) return "All day";

  return `${formatTime(entry.startsAt)}–${formatTime(entry.endsAt)}`;
};

/** Today's calendar as a strip with the next event marked, then the schedules that fire today. */
export const Today: FC<TodayProps> = ({ workspaceId, triggers, agenda }) => {
  const now = new Date();
  const due = firesToday(triggers, now);
  const next = findNextEntry(agenda, now);
  const isEmpty = due.length === 0 && agenda.length === 0;
  if (isEmpty) return <EmptyState>Nothing is scheduled for today.</EmptyState>;

  return (
    <>
      {agenda.length === 0 ? null : (
        <ul className={eventStrip} aria-label="Calendar">
          {agenda.map((entry) => (
            <li key={entry.id} className={entry.id === next?.id ? nextEventCard : eventCard} aria-current={entry.id === next?.id ? "true" : undefined}>
              <span className={eventTime}>{formatSpan(entry)}</span>
              <span className={eventTitle}>{entry.title}</span>
              <span className={eventOrigin}>{entry.location ?? entry.origin}</span>
            </li>
          ))}
        </ul>
      )}
      {due.length === 0 ? null : (
        <ul className={todayList} aria-label="Scheduled">
          {due.map((trigger) => (
            <li key={trigger.id} className={todayRow}>
              <span className={todayTime}>{formatTime(trigger.nextFireAt)}</span>
              <Link to="/w/$workspaceId/triggers" params={{ workspaceId }}>
                {trigger.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
};
