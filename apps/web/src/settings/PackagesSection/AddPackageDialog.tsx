import type { FC } from "react";

import { Button } from "../../ui/Button/Button.tsx";
import { Dialog } from "../../ui/Dialog/Dialog.tsx";
import { ErrorNotice } from "../../ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { SegmentedControl } from "../../ui/SegmentedControl/SegmentedControl.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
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
      Add package
    </Button>
  );

  return (
    <Dialog title="Add a package" description="Standards, agents, skills and environments from a Git repository or folder." trigger={trigger} isOpen={model.isOpen} onOpenChange={model.handleOpenChange}>
      <Stack>
        <SegmentedControl label="Source" segments={PACKAGE_SOURCE_SEGMENTS} value={model.kind} onSelect={model.handleKindSelect} />
        <Field label={model.kind === "path" ? "Folder" : "Git URL"} hint={PACKAGE_SOURCE_HINTS[model.kind]}>
          <TextInput value={model.location} onChange={model.handleLocationChange} placeholder={model.kind === "path" ? "/Users/ada/work-os-packages/writing" : "https://github.com/ada/work-os-writing.git"} />
        </Field>
        <MutedText>A package can include code, which runs on this server with its access. Add only packages you trust. Every workspace on this server can then extend it.</MutedText>
        <ErrorNotice message={model.failure} />
        <Stack direction="row" justify="end">
          <Button tone="primary" isBusy={model.isBusy} disabled={model.location.trim().length === 0} onClick={model.handleAdd}>
            Add package
          </Button>
        </Stack>
      </Stack>
    </Dialog>
  );
};
