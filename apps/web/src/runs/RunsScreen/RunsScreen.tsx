import type { FC } from "react";

import type { Project, RunSummary, Standard } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { RunTable } from "../RunTable/RunTable.tsx";
import { RUN_STATUS_FILTERS, TRIGGER_FILTERS } from "../runs.constants.ts";
import { StartRunDialog } from "../StartRunDialog/StartRunDialog.tsx";
import { filterBar, filterField, runsPage, searchField } from "./RunsScreen.css.ts";
import { useRunsScreen } from "./RunsScreen.hook.ts";

export type RunsScreenProps = {
  readonly workspaceId: string;
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly standards: readonly Standard[];
  /** A standard to start straight away (from the command palette). */
  readonly startStandardId: string | undefined;
};

export const RunsScreen: FC<RunsScreenProps> = ({ runs, workspaceId, projects, standards, startStandardId }) => {
  const model = useRunsScreen(runs);
  const actions = <StartRunDialog key={startStandardId ?? "none"} workspaceId={workspaceId} projects={projects} standards={standards} startStandardId={startStandardId} />;

  return (
    <div className={runsPage}>
      <PageHeader title="Runs" description="Every run follows a standard against one project." actions={actions} />
      <div className={filterBar}>
        <div className={searchField}>
          <TextInput type="search" value={model.filters.query} onChange={model.handleFilterChange("query")} placeholder="Search runs" aria-label="Search runs" />
        </div>
        <div className={filterField}>
          <SelectInput value={model.filters.status} onChange={model.handleFilterChange("status")} aria-label="Status">
            {RUN_STATUS_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className={filterField}>
          <SelectInput value={model.filters.standardId} onChange={model.handleFilterChange("standardId")} aria-label="Standard filter">
            <option value="">Any standard</option>
            {standards.map((standard) => (
              <option key={standard.id} value={standard.id}>
                {standard.id}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className={filterField}>
          <SelectInput value={model.filters.projectId} onChange={model.handleFilterChange("projectId")} aria-label="Project filter">
            <option value="">Any project</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </SelectInput>
        </div>
        <div className={filterField}>
          <SelectInput value={model.filters.trigger} onChange={model.handleFilterChange("trigger")} aria-label="Trigger filter">
            {TRIGGER_FILTERS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectInput>
        </div>
      </div>
      <Card padding="none">
        <RunTable workspaceId={workspaceId} runs={model.visibleRuns} projects={projects} emptyText={runs.length === 0 ? "No runs yet. Start one with a standard." : "No runs match these filters."} />
      </Card>
    </div>
  );
};
