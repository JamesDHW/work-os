import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { useNewWorkspaceDialog } from "./NewWorkspaceDialog.hook.ts";

export type NewWorkspaceDialogProps = {
  readonly fromWorkspaceId: string;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
};

export const NewWorkspaceDialog: FC<NewWorkspaceDialogProps> = ({ fromWorkspaceId, isOpen, onOpenChange }) => {
  const model = useNewWorkspaceDialog(fromWorkspaceId, () => onOpenChange(false));

  return (
    <Dialog
      title="New workspace"
      description="Its own standards, memory, Home conversation, connections and triggers. Models and machines are shared by every workspace on this server."
      isOpen={isOpen}
      onOpenChange={onOpenChange}
    >
      <form onSubmit={model.handleSubmit}>
        <Stack>
          <Field label="Name">
            <TextInput value={model.name} onChange={model.handleNameChange} placeholder="Client work" autoFocus />
          </Field>
          <ErrorNotice message={model.failure} />
          <Stack direction="row" justify="end">
            <Button tone="primary" type="submit" isBusy={model.isBusy} disabled={model.name.trim().length === 0}>
              Create workspace
            </Button>
          </Stack>
        </Stack>
      </form>
    </Dialog>
  );
};
