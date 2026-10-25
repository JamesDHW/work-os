/** Something coming up that a source knows of, such as a calendar event (Home's "Today"). Times are ISO instants. */
export type AgendaEntry = {
  readonly id: string;
  readonly sourceId: string;
  readonly title: string;
  readonly startsAt: string;
  readonly endsAt: string;
  readonly isAllDay: boolean;
  /** Where it comes from, such as a calendar's label. */
  readonly origin: string;
  readonly location: string | null;
  readonly url: string | null;
};
