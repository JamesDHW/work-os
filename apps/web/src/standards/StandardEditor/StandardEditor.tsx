import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { AgentPreset, Capability, Observation, Project, Skill, Standard, StandardInsight, Trigger, TriggerSource } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { buttonRecipe } from "#web/ui/Button/Button.css.ts";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { PageHeader } from "#web/ui/PageHeader/PageHeader.tsx";
import { AutonomyRaiseDialog } from "./AutonomyRaiseDialog.tsx";
import { editorColumns, editorPage, formColumn } from "./StandardEditor.css.ts";
import { useStandardEditor } from "./StandardEditor.hook.ts";
import { StandardDocuments } from "./StandardDocuments.tsx";
import { StandardBindings } from "./StandardBindings.tsx";
import { StandardSchedules } from "./StandardSchedules.tsx";
import { StandardSettingsForm } from "./StandardSettingsForm.tsx";

export type StandardEditorProps = {
  readonly workspaceId: string;
  readonly standard: Standard;
  readonly agents: readonly AgentPreset[];
  readonly capabilities: readonly Capability[];
  readonly criteriaLineBudget: number;
  readonly insight: StandardInsight;
  readonly observations: readonly Observation[];
  readonly skills: readonly Skill[];
  readonly triggers: readonly Trigger[];
  readonly projects: readonly Project[];
  readonly sources: readonly TriggerSource[];
};

export const StandardEditor: FC<StandardEditorProps> = ({ workspaceId, standard, agents, capabilities, criteriaLineBudget, insight, observations, skills, triggers, projects, sources }) => {
  const model = useStandardEditor(workspaceId, standard);
  const actions = (
    <>
      <Link className={buttonRecipe({ tone: "secondary" })} to="/w/$workspaceId/runs" params={{ workspaceId }} search={{ start: standard.id }}>
        <Icon name="play" />
        Run this standard
      </Link>
      <Button tone="primary" isBusy={model.isBusy} onClick={model.handleSaveClick}>
        Save
      </Button>
    </>
  );

  return (
    <div className={editorPage}>
      <PageHeader title={standard.id} description={standard.describes} actions={actions} />
      <div className={editorColumns}>
        <div className={formColumn}>
          <StandardSettingsForm model={model} agents={agents} capabilities={capabilities} skills={skills} />
          <StandardBindings workspaceId={workspaceId} standard={standard} projects={projects} />
          <StandardSchedules workspaceId={workspaceId} standard={standard} triggers={triggers} projects={projects} sources={sources} />
        </div>
        <StandardDocuments workspaceId={workspaceId} model={model} criteriaLineBudget={criteriaLineBudget} insight={insight} observations={observations} />
      </div>
      <AutonomyRaiseDialog model={model} insight={insight} />
    </div>
  );
};
