import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Observation, StandardInsight } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { OBSERVATION_KIND_LABELS } from "../standards.constants.ts";
import { describeObservation } from "./describeObservation.ts";
import { insightGrid, insightNumber, observationList, observationRow, observationText } from "./StandardInsightPanel.css.ts";

export type StandardInsightPanelProps = {
  readonly workspaceId: string;
  readonly insight: StandardInsight;
  readonly observations: readonly Observation[];
};

type Window = NonNullable<StandardInsight["before"]>;

const perRun = (window: Window): string => (window.runCount === 0 ? "—" : (window.correctionCount / window.runCount).toFixed(1));

/** What went wrong in this standard's runs, by kind, and whether its last change helped (phase 2 §6). */
export const StandardInsightPanel: FC<StandardInsightPanelProps> = ({ workspaceId, insight, observations }) => {
  const groups = [...Map.groupBy(observations, (observation) => observation.kind)];
  return (
    <Stack>
      <LastChange insight={insight} />
      {groups.length === 0 ? <EmptyState>Nothing has gone wrong in this standard's runs yet.</EmptyState> : null}
      {groups.map(([kind, entries]) => (
        <section key={kind} aria-label={OBSERVATION_KIND_LABELS[kind] ?? kind}>
          <SectionLabel count={entries.length}>{OBSERVATION_KIND_LABELS[kind] ?? kind}</SectionLabel>
          <ul className={observationList}>
            {entries.map((observation) => (
              <li key={observation.id} className={observationRow}>
                <span className={observationText}>{describeObservation(observation)}</span>
                <span>
                  {observation.runId === null ? null : (
                    <Link to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: observation.runId }}>
                      run
                    </Link>
                  )}{" "}
                  <RelativeTime time={observation.createdAt} />
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </Stack>
  );
};

type ChangedInsight = StandardInsight & { readonly lastChange: NonNullable<StandardInsight["lastChange"]>; readonly before: Window; readonly after: Window };

const hasChange = (insight: StandardInsight): insight is ChangedInsight => insight.lastChange !== null && insight.before !== null && insight.after !== null;

const LastChange: FC<{ readonly insight: StandardInsight }> = ({ insight }) => {
  if (!hasChange(insight)) {
    return (
      <Card>
        <SectionLabel>Last change</SectionLabel>
        <MutedText>This standard has not been changed in this workspace; it is as its package ships it.</MutedText>
      </Card>
    );
  }

  const { lastChange, before, after } = insight;
  return (
    <Card>
      <SectionLabel>Last change</SectionLabel>
      <MutedText>
        {lastChange.summary} · <RelativeTime time={lastChange.savedAt} />
      </MutedText>
      {lastChange.hypothesis.length === 0 ? null : <MutedText>Hypothesis: {lastChange.hypothesis}</MutedText>}
      <div className={insightGrid} aria-label="Corrections before and after">
        <span>Corrections per run, 30 days before</span>
        <span className={insightNumber}>
          {perRun(before)} <small>over {before.runCount} runs</small>
        </span>
        <span>Since the change</span>
        <span className={insightNumber}>
          {perRun(after)} <small>over {after.runCount} runs</small>
        </span>
      </div>
    </Card>
  );
};
