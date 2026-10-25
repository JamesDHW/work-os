import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { AgentPreset, Capability, Standard } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { buttonRecipe } from "../../ui/Button/Button.css.ts";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { editorColumns, editorPage, formColumn } from "./StandardEditor.css.ts";
import { useStandardEditor } from "./StandardEditor.hook.ts";
import { StandardDocuments } from "./StandardDocuments.tsx";
import { StandardSettingsForm } from "./StandardSettingsForm.tsx";

export type StandardEditorProps = {
  readonly workspaceId: string;
  readonly standard: Standard;
  readonly agents: readonly AgentPreset[];
  readonly capabilities: readonly Capability[];
  readonly criteriaLineBudget: number;
};

export const StandardEditor: FC<StandardEditorProps> = ({ workspaceId, standard, agents, capabilities, criteriaLineBudget }) => {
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
          <StandardSettingsForm model={model} agents={agents} capabilities={capabilities} />
        </div>
        <StandardDocuments model={model} criteriaLineBudget={criteriaLineBudget} />
      </div>
    </div>
  );
};
