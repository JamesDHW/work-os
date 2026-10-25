import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { ModelSummary, Project, Runner, RunSummary } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { SETUP_STEPS } from "../dashboard.constants.ts";
import { checklist, checklistItem, doneLabel, stepHint } from "./SetupChecklist.css.ts";
import { findDoneSteps } from "./findDoneSteps.ts";

export type SetupChecklistProps = {
  readonly workspaceId: string;
  readonly models: readonly ModelSummary[];
  readonly runners: readonly Runner[];
  readonly projects: readonly Project[];
  readonly runs: readonly RunSummary[];
};

/** The setup wizard's steps, until every one is done. */
export const SetupChecklist: FC<SetupChecklistProps> = ({ workspaceId, models, runners, projects, runs }) => {
  const doneSteps = findDoneSteps({ models, runners, projects, runs });
  if (doneSteps.size === SETUP_STEPS.length) return null;

  return (
    <Card>
      <SectionLabel
        count={SETUP_STEPS.length - doneSteps.size}
        action={
          <Link to="/w/$workspaceId/settings/models" params={{ workspaceId }}>
            Open setup
          </Link>
        }
      >
        Set up
      </SectionLabel>
      <ol className={checklist}>
        {SETUP_STEPS.map((step) => (
          <li key={step.id} className={checklistItem}>
            <Icon name={doneSteps.has(step.id) ? "checkCircle" : "clock"} size="small" />
            <span className={doneSteps.has(step.id) ? doneLabel : undefined}>{step.label}</span>
            <span className={stepHint}>{step.hint}</span>
          </li>
        ))}
      </ol>
    </Card>
  );
};
