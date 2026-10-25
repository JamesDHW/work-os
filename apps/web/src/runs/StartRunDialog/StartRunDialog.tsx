import type { FC } from "react";

import type { Project, Standard } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { TextArea } from "#web/ui/Field/TextArea.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { orderByBinding } from "#web/standards/orderByBinding.ts";
import { useStartRunDialog } from "./StartRunDialog.hook.ts";

export type StartRunDialogProps = {
  readonly workspaceId: string;
  readonly projects: readonly Project[];
  readonly standards: readonly Standard[];
  readonly projectId?: string | undefined;
  /** Opens the dialog at once with this standard chosen. */
  readonly startStandardId?: string | undefined;
  /** The project scope (D75): the project chosen at first. */
  readonly scopeProjectId?: string | null | undefined;
};

export const StartRunDialog: FC<StartRunDialogProps> = ({ projectId, projects, standards, workspaceId, startStandardId, scopeProjectId }) => {
  const knownStartStandard = standards.find((standard) => standard.id === startStandardId);
  const firstProjectId = projectId ?? projects.find((project) => project.id === scopeProjectId)?.id ?? projects[0]?.id ?? "";
  const firstOrder = orderByBinding(standards, projects.find((project) => project.id === firstProjectId));
  const firstStandardId = knownStartStandard?.id ?? firstOrder.bound[0]?.id ?? standards[0]?.id ?? "";
  const model = useStartRunDialog(workspaceId, { projectId: firstProjectId, standardId: firstStandardId, isOpen: knownStartStandard !== undefined });
  const ordered = orderByBinding(standards, projects.find((project) => project.id === model.projectId));
  const selectedStandard = standards.find((standard) => standard.id === model.standardId);
  const canStart = model.projectId.length > 0 && model.standardId.length > 0;
  const trigger = (
    <Button tone="primary" disabled={projects.length === 0}>
      <Icon name="play" />
      Start a run
    </Button>
  );

  return (
    <Dialog title="Start a run" description={selectedStandard?.describes} trigger={trigger} isOpen={model.isOpen} onOpenChange={model.handleOpenChange}>
      <form onSubmit={model.handleSubmit}>
        <Stack>
          {projectId === undefined ? (
            <Field label="Project">
              <SelectInput value={model.projectId} onChange={model.handleProjectChange}>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.name}
                  </option>
                ))}
              </SelectInput>
            </Field>
          ) : null}
          <Field label="Standard">
            <SelectInput value={model.standardId} onChange={model.handleStandardChange}>
              {ordered.bound.length === 0 ? null : <StandardOptions label="Bound to this project" standards={ordered.bound} />}
              <StandardOptions label={ordered.bound.length === 0 ? "Standards" : "Other standards"} standards={ordered.others} />
            </SelectInput>
          </Field>
          <Field label="What should it do?" hint="Enter starts the run; Shift+Enter adds a line.">
            <TextArea value={model.prompt} onChange={model.handlePromptChange} onKeyDown={model.handlePromptKeyDown} placeholder={selectedStandard?.inputHint ?? "Describe the work."} />
          </Field>
          <ErrorNotice message={model.errorMessage} />
          <Stack direction="row" justify="end">
            <Button tone="primary" type="submit" disabled={!canStart} isBusy={model.isBusy}>
              Start
            </Button>
          </Stack>
        </Stack>
      </form>
    </Dialog>
  );
};

type StandardOptionsProps = {
  readonly label: string;
  readonly standards: readonly Standard[];
};

const StandardOptions: FC<StandardOptionsProps> = ({ label, standards }) => (
  <optgroup label={label}>
    {standards.map((standard) => (
      <option key={standard.id} value={standard.id}>
        {standard.id}
      </option>
    ))}
  </optgroup>
);
