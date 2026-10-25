import type { FC } from "react";

import type { Observation, StandardInsight } from "../../api/apiTypes.ts";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { Tabs } from "../../ui/Tabs/Tabs.tsx";
import { countCriteriaLines } from "../countCriteriaLines.ts";
import { EDITOR_TABS } from "../standards.constants.ts";
import { StandardInsightPanel } from "../StandardInsightPanel/StandardInsightPanel.tsx";
import { documentColumn, documentField, documentFooter, lineCountRecipe } from "./StandardEditor.css.ts";
import type { StandardEditorModel } from "./StandardEditor.hook.ts";

export type StandardDocumentsProps = {
  readonly workspaceId: string;
  readonly model: StandardEditorModel;
  readonly criteriaLineBudget: number;
  readonly insight: StandardInsight;
  readonly observations: readonly Observation[];
};

// Criteria and method are separate files (D30); the criteria have a size budget (D58).
export const StandardDocuments: FC<StandardDocumentsProps> = ({ workspaceId, model, criteriaLineBudget, insight, observations }) => {
  if (model.activeTab === "wrong") {
    return (
      <section className={documentColumn} aria-label="Standard documents">
        <Tabs label="Documents" tabs={EDITOR_TABS} activeId={model.activeTab} onSelect={model.handleTabSelect} />
        <StandardInsightPanel workspaceId={workspaceId} insight={insight} observations={observations} />
      </section>
    );
  }

  const isCriteria = model.activeTab === "criteria";
  const lineCount = countCriteriaLines(model.form.criteria);
  const isOverBudget = lineCount > criteriaLineBudget;

  return (
    <section className={documentColumn} aria-label="Standard documents">
      <Tabs label="Documents" tabs={EDITOR_TABS} activeId={model.activeTab} onSelect={model.handleTabSelect} />
      <div className={documentField}>
        {isCriteria ? (
          <TextArea isCode aria-label="Criteria" value={model.form.criteria} onChange={model.handleTextChange("criteria")} placeholder="- One observable criterion per line." />
        ) : (
          <TextArea isCode aria-label="Method" value={model.form.method} onChange={model.handleTextChange("method")} placeholder="1. The steps an agent follows." />
        )}
      </div>
      <div className={documentFooter}>
        <span>{isCriteria ? "What good looks like. Reviewers judge against this file only." : "The best-known way to produce it. Guidance, not a script."}</span>
        {isCriteria ? (
          <span className={lineCountRecipe({ isOverBudget })} title="Lines with text, against the workspace's budget (D58).">
            {lineCount} / {criteriaLineBudget} lines
          </span>
        ) : null}
      </div>
    </section>
  );
};
