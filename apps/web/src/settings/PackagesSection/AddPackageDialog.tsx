import type { FC } from "react";

import { SubmitForm } from "#web/ui/SubmitForm/SubmitForm.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SegmentedControl } from "#web/ui/SegmentedControl/SegmentedControl.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { useAddPackageDialog } from "./AddPackageDialog.hook.ts";
import { PACKAGE_SOURCE_HINTS, PACKAGE_SOURCE_SEGMENTS } from "./packages.constants.ts";

export type AddPackageDialogProps = {
  readonly workspaceId: string;
};

export const AddPackageDialog: FC<AddPackageDialogProps> = ({ workspaceId }) => {
  const model = useAddPackageDialog(workspaceId);
  const trigger = (
    <Button>
      <Icon name="plus" />
      Add plugin
    </Button>
  );

  return (
    <Dialog title="Add a plugin" description="A package of code or content from a Git repository or folder (D71). Built-in connectors need no plugin." trigger={trigger} isOpen={model.isOpen} onOpenChange={model.handleOpenChange}>
      <SubmitForm onSubmit={model.handleAdd}>
        <Stack>
          <SegmentedControl label="Source" segments={PACKAGE_SOURCE_SEGMENTS} value={model.kind} onSelect={model.handleKindSelect} />
          <Field label={model.kind === "path" ? "Folder" : "Git URL"} hint={PACKAGE_SOURCE_HINTS[model.kind]}>
            <TextInput value={model.location} onChange={model.handleLocationChange} placeholder={model.kind === "path" ? "/Users/ada/work-os-packages/writing" : "https://github.com/ada/work-os-writing.git"} />
          </Field>
          <MutedText>A package can include code, which runs on this server with its access. Add only packages you trust. Every workspace on this server can then extend it.</MutedText>
          <ErrorNotice message={model.failure} />
          <Stack direction="row" justify="end">
            <Button tone="primary" type="submit" isBusy={model.isBusy} disabled={model.location.trim().length === 0}>
              Add plugin
            </Button>
          </Stack>
        </Stack>
      </SubmitForm>
    </Dialog>
  );
};
