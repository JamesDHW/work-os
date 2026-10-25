import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { ModelSummary, Project, Runner, RunSummary } from "#web/api/apiTypes.ts";
import { Card } from "#web/ui/Card/Card.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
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

/**
 * The setup wizard's steps, until every one is done. Models and machines are the server's (D76), so in a second
 * workspace the model step is already done and is left out: it shows the machine, project and standard steps.
 */
export const SetupChecklist: FC<SetupChecklistProps> = ({ workspaceId, models, runners, projects, runs }) => {
  const doneSteps = findDoneSteps({ models, runners, projects, runs });
  if (doneSteps.size === SETUP_STEPS.length) return null;

  const shownSteps = SETUP_STEPS.filter((step) => step.id !== "model" || !doneSteps.has("model"));

  return (
    <Card>
      <SectionLabel
        count={SETUP_STEPS.length - doneSteps.size}
        action={
          <Link to="/w/$workspaceId/setup" params={{ workspaceId }}>
            Open setup
          </Link>
        }
      >
        Set up
      </SectionLabel>
      <ol className={checklist}>
        {shownSteps.map((step) => (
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
