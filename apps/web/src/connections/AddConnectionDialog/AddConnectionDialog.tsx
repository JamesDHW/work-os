import type { FC } from "react";

import type { ConnectionKind } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Dialog } from "../../ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { useAddConnection, type AddConnectionModel } from "./AddConnectionDialog.hook.ts";

export type AddConnectionDialogProps = {
  readonly workspaceId: string;
  readonly kind: ConnectionKind;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
};

export const AddConnectionDialog: FC<AddConnectionDialogProps> = ({ workspaceId, kind, isOpen, onOpenChange }) => (
  <Dialog title={`Add a ${kind.label} connection`} description={kind.help} isOpen={isOpen} onOpenChange={onOpenChange}>
    {isOpen ? <AddConnectionForm workspaceId={workspaceId} kind={kind} onClose={onOpenChange} /> : null}
  </Dialog>
);

type AddConnectionFormProps = {
  readonly workspaceId: string;
  readonly kind: ConnectionKind;
  readonly onClose: (isOpen: false) => void;
};

const AddConnectionForm: FC<AddConnectionFormProps> = ({ workspaceId, kind, onClose }) => {
  const handleAdded = (): void => onClose(false);
  const handleCancel = (): void => onClose(false);
  const model = useAddConnection(workspaceId, kind, handleAdded);

  return (
    <Stack>
      <Field label="Label">
        <TextInput value={model.label} onChange={model.handleLabelChange} placeholder={`Personal ${kind.label}`} />
      </Field>
      {kind.fields.map((field) => (
        <ConnectionFieldInput key={field.name} field={field} model={model} />
      ))}
      <ErrorNotice message={model.errorMessage} />
      <Stack direction="row" gap="sm" justify="end">
        <Button onClick={handleCancel}>Cancel</Button>
        <Button tone="primary" isBusy={model.isBusy} disabled={!model.canAdd} onClick={model.handleAdd}>
          Add connection
        </Button>
      </Stack>
    </Stack>
  );
};

type ConnectionFieldInputProps = {
  readonly field: ConnectionKind["fields"][number];
  readonly model: AddConnectionModel;
};

const ConnectionFieldInput: FC<ConnectionFieldInputProps> = ({ field, model }) => {
  const value = model.fields[field.name] ?? "";
  const hint = field.help.length === 0 ? undefined : field.help;
  if (field.input === "lines") {
    return (
      <Field label={field.label} hint={hint}>
        <TextArea value={value} onChange={model.handleFieldChange(field.name)} placeholder={field.placeholder} />
      </Field>
    );
  }

  return (
    <Field label={field.label} hint={hint}>
      <TextInput
        type={field.isSecret ? "password" : field.input}
        autoComplete="off"
        value={value}
        onChange={model.handleFieldChange(field.name)}
        placeholder={field.placeholder}
      />
    </Field>
  );
};
