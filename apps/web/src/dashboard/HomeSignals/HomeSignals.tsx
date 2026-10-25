import type { FC } from "react";

import type { Signal } from "#web/api/apiTypes.ts";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { Markdown } from "#web/ui/Markdown/Markdown.tsx";
import { RelativeTime } from "#web/ui/RelativeTime/RelativeTime.tsx";
import { HOME_SIGNALS_SHOWN } from "../dashboard.constants.ts";
import { readSignalText } from "./readSignalText.ts";
import { signalDetail, signalList, signalMeta, signalRow, signalTitle } from "./HomeSignals.css.ts";

export type HomeSignalsProps = {
  readonly signals: readonly Signal[];
};

/** What happened that asks for nothing (D72): notes from runs and the Home agent, what observe triggers saw, and what the sources polled. */
export const HomeSignals: FC<HomeSignalsProps> = ({ signals }) => {
  if (signals.length === 0) return <EmptyState>Nothing new from your sources.</EmptyState>;

  return (
    <ul className={signalList}>
      {signals.slice(0, HOME_SIGNALS_SHOWN).map((signal) => (
        <SignalRow key={signal.id} signal={signal} />
      ))}
    </ul>
  );
};

type SignalRowProps = {
  readonly signal: Signal;
};

const SignalRow: FC<SignalRowProps> = ({ signal }) => {
  const text = readSignalText(signal);

  return (
    <li className={signalRow}>
      <span className={signalMeta}>
        <span>{signal.source}</span>
        <RelativeTime time={signal.seenAt} />
      </span>
      <span className={signalTitle}>
        {signal.url === null ? (
          signal.title
        ) : (
          <a href={signal.url} target="_blank" rel="noreferrer">
            {signal.title}
          </a>
        )}
      </span>
      {text === null ? null : (
        <details className={signalDetail}>
          <summary>Read</summary>
          <Markdown text={text} />
        </details>
      )}
    </li>
  );
};
