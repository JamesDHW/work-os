import type { FC } from "react";

import type { Project, Standard, Trigger, TriggerSource } from "../../api/apiTypes.ts";
import { AUTONOMY_SEGMENTS } from "../../standards/standards.constants.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { ChoiceChip } from "../../ui/ChoiceChip/ChoiceChip.tsx";
import { Dialog } from "../../ui/Dialog/Dialog.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { FieldGroup } from "../../ui/Field/FieldGroup.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { SegmentedControl } from "../../ui/SegmentedControl/SegmentedControl.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { PLACEHOLDER_HINT, TRIGGER_KIND_SEGMENTS } from "../triggers.constants.ts";
import { chipRow } from "./TriggerDialog.css.ts";
import { SignalFilterRows } from "./SignalFilterRows.tsx";
import { TriggerPreviewBox } from "./TriggerPreviewBox.tsx";
import { useTriggerDialog, type TriggerDialogModel } from "./TriggerDialog.hook.ts";

export type TriggerDialogProps = {
  readonly workspaceId: string;
  /** null to create one. */
  readonly trigger: Trigger | null;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
  readonly standards: readonly Standard[];
  readonly projects: readonly Project[];
  readonly sources: readonly TriggerSource[];
};

export const TriggerDialog: FC<TriggerDialogProps> = ({ workspaceId, trigger, isOpen, onOpenChange, standards, projects, sources }) => (
  <Dialog title={trigger === null ? "New trigger" : `Edit ${trigger.name}`} isOpen={isOpen} onOpenChange={onOpenChange}>
    {isOpen ? (
      <TriggerFormBody key={trigger?.id ?? "new"} workspaceId={workspaceId} trigger={trigger} onClose={onOpenChange} standards={standards} projects={projects} sources={sources} />
    ) : null}
  </Dialog>
);

type TriggerFormBodyProps = Omit<TriggerDialogProps, "isOpen" | "onOpenChange"> & {
  readonly onClose: (isOpen: false) => void;
};

const TriggerFormBody: FC<TriggerFormBodyProps> = ({ workspaceId, trigger, onClose, standards, projects, sources }) => {
  const defaults = { standardId: standards[0]?.id ?? "", projectId: projects[0]?.id ?? "", source: sources[0]?.id ?? "" };
  const model = useTriggerDialog({ workspaceId, trigger, defaults, onClose });
  const { form } = model;

  return (
    <Stack>
      <Field label="Name">
        <TextInput value={form.name} onChange={model.handleTextChange("name")} placeholder="Weekly report" />
      </Field>
      <SegmentedControl label="Kind" segments={TRIGGER_KIND_SEGMENTS} value={form.kind} onSelect={model.handleKindSelect} />
      {form.kind === "schedule" ? <ScheduleFields model={model} /> : <EventFields model={model} sources={sources} />}
      <Stack direction="row" gap="md">
        <Field label="Standard">
          <SelectInput value={form.standardId} onChange={model.handleTextChange("standardId")}>
            {standards.map((standard) => (
              <option key={standard.id} value={standard.id}>
                {standard.id}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Project">
          <SelectInput value={form.projectId} onChange={model.handleTextChange("projectId")}>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name}
              </option>
            ))}
          </SelectInput>
        </Field>
      </Stack>
      <FieldGroup label="Autonomy" hint={AUTONOMY_SEGMENTS.find((segment) => segment.value === form.autonomy)?.explanation}>
        <SegmentedControl label="Autonomy" segments={AUTONOMY_SEGMENTS} value={form.autonomy} onSelect={model.handleAutonomySelect} />
      </FieldGroup>
      <Field label="Prompt" hint={PLACEHOLDER_HINT}>
        <TextArea value={form.promptTemplate} onChange={model.handleTextChange("promptTemplate")} placeholder="Reply to {{signal.title}} ({{signal.url}})" />
      </Field>
      <TriggerPreviewBox preview={model.preview} isEvent={form.kind === "event"} />
      <Stack direction="row" gap="sm" justify="end">
        <Button onClick={model.handleCancel}>Cancel</Button>
        <Button tone="primary" isBusy={model.isBusy} disabled={!model.canSave} onClick={model.handleSave}>
          {trigger === null ? "Create trigger" : "Save trigger"}
        </Button>
      </Stack>
    </Stack>
  );
};

type FieldsProps = {
  readonly model: TriggerDialogModel;
};

const ScheduleFields: FC<FieldsProps> = ({ model }) => (
  <Field label="Schedule" hint="Cron: minute hour day-of-month month day-of-week, in the server's time zone. Six fields put seconds first.">
    <TextInput value={model.form.cron} onChange={model.handleTextChange("cron")} />
  </Field>
);

type EventFieldsProps = FieldsProps & {
  readonly sources: readonly TriggerSource[];
};

const EventFields: FC<EventFieldsProps> = ({ model, sources }) => {
  const source = sources.find((candidate) => candidate.id === model.form.source);
  return (
    <>
      <Field label="Source" hint={source?.description}>
        <SelectInput value={model.form.source} onChange={model.handleTextChange("source")} disabled={sources.length === 0}>
          {sources.map((candidate) => (
            <option key={candidate.id} value={candidate.id}>
              {candidate.id}
            </option>
          ))}
        </SelectInput>
      </Field>
      <FieldGroup label="On" hint="Choose none to fire on everything the source sees.">
        <div className={chipRow}>
          {(source?.signalKinds ?? []).map((signalKind) => (
            <ChoiceChip key={signalKind.kind} isSelected={model.form.signalKinds.includes(signalKind.kind)} onClick={model.handleSignalKindToggle(signalKind.kind)} title={signalKind.description}>
              {signalKind.kind}
            </ChoiceChip>
          ))}
        </div>
      </FieldGroup>
      <SignalFilterRows model={model} />
    </>
  );
};
