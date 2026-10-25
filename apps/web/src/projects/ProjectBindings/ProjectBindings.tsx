import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Capability, Connection, Project, Standard } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { TextArea } from "#web/ui/Field/TextArea.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import type { BindingForm } from "./bindingForm.ts";
import { findMissingKinds } from "./findMissingKinds.ts";
import { bindingCard, bindingHeader, bindingRow } from "./ProjectBindings.css.ts";
import { useProjectBindings, type ProjectBindingsModel } from "./ProjectBindings.hook.ts";

export type ProjectBindingsProps = {
  readonly workspaceId: string;
  readonly project: Project;
  readonly standards: readonly Standard[];
  readonly capabilities: readonly Capability[];
  readonly connections: readonly Connection[];
};

/** The standards this project binds, each with its own checks, egress and criteria (D73). The standards themselves stay in the workspace. */
export const ProjectBindings: FC<ProjectBindingsProps> = ({ workspaceId, project, standards, capabilities, connections }) => {
  const model = useProjectBindings(workspaceId, project);
  const boundIds = model.forms.map((form) => form.standardId);
  const addable = standards.filter((standard) => !boundIds.includes(standard.id));

  return (
    <Card>
      <section aria-label="Bound standards">
        <Stack gap="sm">
          <SectionLabel count={model.forms.length}>Bound standards</SectionLabel>
          <MutedText>Checks replace the standard's here; egress and criteria add to it. Leave a field empty to use the standard as written.</MutedText>
          {model.forms.map((form) => (
            <BindingEditor
              key={form.standardId}
              workspaceId={workspaceId}
              form={form}
              model={model}
              missingKinds={findMissingKinds(standards.find((standard) => standard.id === form.standardId), capabilities, connections)}
            />
          ))}
          <div className={bindingRow}>
            <SelectInput value={model.standardToAdd} onChange={model.handleStandardToAddChange} aria-label="Standard to bind">
              <option value="">Bind a standard…</option>
              {addable.map((standard) => (
                <option key={standard.id} value={standard.id}>
                  {standard.id}
                </option>
              ))}
            </SelectInput>
            <Button disabled={model.standardToAdd.length === 0} onClick={model.handleAdd}>
              Bind
            </Button>
            <Button tone="primary" isBusy={model.isBusy} disabled={!model.isChanged} onClick={model.handleSave}>
              Save bindings
            </Button>
          </div>
        </Stack>
      </section>
    </Card>
  );
};

type BindingEditorProps = {
  readonly workspaceId: string;
  readonly form: BindingForm;
  readonly model: ProjectBindingsModel;
  readonly missingKinds: readonly string[];
};

const BindingEditor: FC<BindingEditorProps> = ({ workspaceId, form, model, missingKinds }) => (
  <div className={bindingCard} aria-label={`Binding ${form.standardId}`} role="group">
    <div className={bindingHeader}>
      <Link to="/w/$workspaceId/standards/$standardId" params={{ workspaceId, standardId: form.standardId }}>
        <Chip isMono>{form.standardId}</Chip>
      </Link>
      {missingKinds.map((kind) => (
        <Chip key={kind} tone="warning" title="Add one in Settings → Connectors">{`Needs a ${kind} connection`}</Chip>
      ))}
      <Button tone="ghost" size="small" aria-label={`Unbind ${form.standardId}`} onClick={model.handleRemove(form.standardId)}>
        Unbind
      </Button>
    </div>
    <Field label="Checks" hint="One command per line.">
      <TextArea value={form.checks} onChange={model.handleFieldChange(form.standardId, "checks")} placeholder="pnpm test" />
    </Field>
    <Field label="Egress" hint="One host or group:<name> per line.">
      <TextArea value={form.egress} onChange={model.handleFieldChange(form.standardId, "egress")} placeholder="group:node-registries" />
    </Field>
    <Field label="Criteria here">
      <TextArea value={form.criteria} onChange={model.handleFieldChange(form.standardId, "criteria")} placeholder="- The changelog says what changed." />
    </Field>
  </div>
);
