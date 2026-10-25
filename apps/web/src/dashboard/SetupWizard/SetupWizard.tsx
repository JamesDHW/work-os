import type { FC } from "react";

import type { Connection, Environment, ModelSummary, ModelTierSetting, Project, Runner, RunSummary, SpeechStatus } from "#web/api/apiTypes.ts";
import { CreateProjectDialog } from "#web/projects/CreateProjectDialog/CreateProjectDialog.tsx";
import { MachinesSection } from "#web/settings/MachinesSection/MachinesSection.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { PageHeader } from "#web/ui/PageHeader/PageHeader.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { DAILY_BRIEF_TRIGGER, PR_REVIEW_TRIGGER, STARTER_STANDARDS, WIZARD_STEPS, type WizardStepId } from "../dashboard.constants.ts";
import { findDoneSteps } from "../SetupChecklist/findDoneSteps.ts";
import { ModelStep } from "./ModelStep.tsx";
import { rail, railStepRecipe, starterList, starterRow, stepActions, stepBody, wizard } from "./SetupWizard.css.ts";
import { useSetupWizard, type SetupWizardModel } from "./SetupWizard.hook.ts";

export type SetupWizardProps = {
  readonly workspaceId: string;
  readonly models: readonly ModelSummary[];
  readonly tiers: readonly ModelTierSetting[];
  readonly runners: readonly Runner[];
  readonly projects: readonly Project[];
  readonly runs: readonly RunSummary[];
  readonly environments: readonly Environment[];
  readonly connections: readonly Connection[];
  readonly speech: SpeechStatus;
};

/** Five steps from a new account to a first run; each can be skipped, and Home keeps a checklist until all are done. */
export const SetupWizard: FC<SetupWizardProps> = ({ workspaceId, models, tiers, runners, projects, runs, environments, connections, speech }) => {
  const props = { workspaceId, models, tiers, runners, projects, runs, environments, connections, speech };
  const doneSteps = findDoneSteps(props);
  const firstOpenStep = WIZARD_STEPS.find((step) => step.id !== "account" && !doneSteps.has(step.id))?.id ?? "run";
  const model = useSetupWizard(props.workspaceId, firstOpenStep);
  const current = WIZARD_STEPS.find((step) => step.id === model.stepId);

  return (
    <Stack gap="lg">
      <PageHeader title="Set up work-os" description="A model, a machine, a project and a first standard. Skip any step; Home keeps a checklist." />
      <div className={wizard}>
        <ol className={rail} aria-label="Setup steps">
          {WIZARD_STEPS.map((step) => {
            const isDone = step.id === "account" || doneSteps.has(step.id);
            return (
              <li key={step.id}>
                <button type="button" className={railStepRecipe({ isCurrent: step.id === model.stepId })} onClick={model.handleStepSelect(step.id)} aria-current={step.id === model.stepId ? "step" : undefined}>
                  <Icon name={isDone ? "checkCircle" : "clock"} size="small" />
                  {step.label}
                </button>
              </li>
            );
          })}
        </ol>
        <section className={stepBody} aria-label={current?.label}>
          <SectionLabel>{current?.label}</SectionLabel>
          <MutedText>{current?.description}</MutedText>
          <StepContent stepId={model.stepId} model={model} wizard={props} />
          <StepFooter model={model} isStepDone={model.stepId === "account" || doneSteps.has(model.stepId)} />
        </section>
      </div>
    </Stack>
  );
};

type StepFooterProps = {
  readonly model: SetupWizardModel;
  readonly isStepDone: boolean;
};

const StepFooter: FC<StepFooterProps> = ({ model, isStepDone }) => (
  <div className={stepActions}>
    {model.stepId === "account" ? null : <Button onClick={model.handleBackClick}>Back</Button>}
    <ForwardButton model={model} isStepDone={isStepDone} />
  </div>
);

const ForwardButton: FC<StepFooterProps> = ({ model, isStepDone }) => {
  if (model.stepId === "run") {
    return (
      <Button tone="primary" onClick={model.handleFinishClick}>
        Go to Home
      </Button>
    );
  }
  return (
    <Button tone="primary" onClick={model.handleNextClick}>
      {isStepDone ? "Continue" : "Skip for now"}
    </Button>
  );
};

type StepContentProps = {
  readonly stepId: WizardStepId;
  readonly model: SetupWizardModel;
  readonly wizard: SetupWizardProps;
};

const StepContent: FC<StepContentProps> = ({ stepId, model, wizard: props }) => {
  switch (stepId) {
    case "account":
      return null;
    case "model":
      return <ModelStep workspaceId={props.workspaceId} models={props.models} tiers={props.tiers} speech={props.speech} />;
    case "machine":
      return <MachinesSection workspaceId={props.workspaceId} runners={props.runners} projects={props.projects} />;
    case "project":
      return <ProjectStep wizard={props} />;
    case "run":
      return <RunStep model={model} wizard={props} />;
    default:
      return stepId satisfies never;
  }
};

type WizardProps = {
  readonly wizard: SetupWizardProps;
};

const ProjectStep: FC<WizardProps> = ({ wizard: props }) => (
  <Card>
    <Stack direction="row" justify="between">
      <MutedText>{props.projects.length === 0 ? "No projects yet." : `Projects: ${props.projects.map((project) => project.name).join(", ")}`}</MutedText>
      <CreateProjectDialog workspaceId={props.workspaceId} runners={props.runners} environments={props.environments} connections={props.connections} />
    </Stack>
  </Card>
);

const RunStep: FC<WizardProps & { readonly model: SetupWizardModel }> = ({ model, wizard: props }) => {
  const firstProject = props.projects[0];
  const hasGithub = props.connections.some((connection) => connection.kind === "github");
  const reviewProject = hasGithub ? firstProject : undefined;
  return (
    <Card>
      <ul className={starterList}>
        {STARTER_STANDARDS.map((standard) => (
          <li key={standard.id} className={starterRow}>
            <span>
              <strong>{standard.id}</strong> · {standard.label}
            </span>
            <Button size="small" onClick={model.handleRunClick(standard.id)} disabled={firstProject === undefined}>
              Run
            </Button>
          </li>
        ))}
        {firstProject === undefined ? null : (
          <li className={starterRow}>
            <span>
              <strong>{DAILY_BRIEF_TRIGGER.name}</strong> · at 08:00 on weekdays, what needs you today, from your calendar, inbox, runs and signals
            </span>
            <Button size="small" isBusy={model.isCreatingTrigger} onClick={model.handleBriefTriggerClick(firstProject)}>
              Turn on
            </Button>
          </li>
        )}
        {reviewProject === undefined ? null : (
          <li className={starterRow}>
            <span>
              <strong>{PR_REVIEW_TRIGGER.name}</strong> · drafts a reply whenever someone asks you to review a pull request
            </span>
            <Button size="small" isBusy={model.isCreatingTrigger} onClick={model.handleReviewTriggerClick(reviewProject)}>
              Create trigger
            </Button>
          </li>
        )}
      </ul>
    </Card>
  );
};
