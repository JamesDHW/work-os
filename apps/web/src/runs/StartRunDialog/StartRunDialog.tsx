import type { FC } from "react";

import type { Project, Standard } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Dialog } from "../../ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { useStartRunDialog } from "./StartRunDialog.hook.ts";

export type StartRunDialogProps = {
  readonly workspaceId: string;
  readonly projects: readonly Project[];
  readonly standards: readonly Standard[];
  readonly projectId?: string | undefined;
  /** Opens the dialog at once with this standard chosen. */
  readonly startStandardId?: string | undefined;
};

export const StartRunDialog: FC<StartRunDialogProps> = ({ projectId, projects, standards, workspaceId, startStandardId }) => {
  const knownStartStandard = standards.find((standard) => standard.id === startStandardId);
  const defaults = { projectId: projectId ?? projects[0]?.id ?? "", standardId: knownStartStandard?.id ?? standards[0]?.id ?? "", isOpen: knownStartStandard !== undefined };
  const model = useStartRunDialog(workspaceId, defaults);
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
              {standards.map((standard) => (
                <option key={standard.id} value={standard.id}>
                  {standard.id}
                </option>
              ))}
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
