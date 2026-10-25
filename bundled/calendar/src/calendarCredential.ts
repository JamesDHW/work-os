import { pastedCredential, type CredentialProvider } from "@work-os/sdk/CredentialProvider";
import { z } from "zod";

import { CALENDAR_LINE_PATTERN } from "./calendar.constants.ts";

export type CalendarSubscription = {
  readonly label: string;
  readonly url: string;
};

const toSubscription = (line: string, index: number): readonly CalendarSubscription[] => {
  const groups = CALENDAR_LINE_PATTERN.exec(line.trim())?.groups;
  const url = groups?.["url"];
  if (url === undefined) return [];

  const label = groups?.["label"]?.trim() ?? `Calendar ${String(index + 1)}`;
  return [{ label, url: url.replace(/^webcal:/u, "https:") }];
};

/** One private ICS address per line, optionally `Label | address`; `webcal:` addresses are fetched over https. */
export const CalendarCredentialSchema = z
  .string()
  .transform((text) => text.split("\n").flatMap(toSubscription))
  .refine((subscriptions) => subscriptions.length > 0, { message: "Give at least one https:// or webcal:// calendar address." });

export const calendarCredential = (secret: string | null): CredentialProvider<readonly CalendarSubscription[]> => pastedCredential(secret, CalendarCredentialSchema);
