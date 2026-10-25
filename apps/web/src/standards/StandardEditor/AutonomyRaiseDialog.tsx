import type { FC } from "react";

import type { StandardInsight } from "#web/api/apiTypes.ts";
import { SubmitForm } from "#web/ui/SubmitForm/SubmitForm.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { AUTONOMY_SEGMENTS } from "#web/autonomy/autonomy.constants.ts";
import type { StandardEditorModel } from "./StandardEditor.hook.ts";

export type AutonomyRaiseDialogProps = {
  readonly model: StandardEditorModel;
  readonly insight: StandardInsight;
};

const describeRecent = (recent: StandardInsight["recent"]): string => {
  if (recent.runCount === 0) return "It has not run yet, so there is nothing to go on.";

  const reviewed = recent.reviewedCount === 0 ? "none were reviewed" : `${String(recent.acceptedCount)} of the ${String(recent.reviewedCount)} reviewed were accepted`;
  return `Of its last ${String(recent.runCount)} runs, ${reviewed}, and people stepped in ${String(recent.correctionCount)} times.`;
};

/** Raising a standard's autonomy is confirmed against how its recent runs went (D55); the change is saved with the standard. */
export const AutonomyRaiseDialog: FC<AutonomyRaiseDialogProps> = ({ model, insight }) => {
  const target = AUTONOMY_SEGMENTS.find((segment) => segment.value === model.pendingAutonomy);
  const handleOpenChange = (isOpen: boolean): void => {
    if (!isOpen) {
      model.handleRaiseCancel();
    }
  };

  return (
    <Dialog title={`Raise to ${target?.label ?? ""}?`} isOpen={model.pendingAutonomy !== null} onOpenChange={handleOpenChange}>
      <SubmitForm onSubmit={model.handleRaiseConfirm}>
        <Stack>
          <MutedText>{target?.explanation}</MutedText>
          <MutedText>{describeRecent(insight.recent)}</MutedText>
          <Stack direction="row" gap="sm" justify="end">
            <Button onClick={model.handleRaiseCancel}>Keep it</Button>
            <Button tone="primary" type="submit">
              Raise to {target?.label}
            </Button>
          </Stack>
        </Stack>
      </SubmitForm>
    </Dialog>
  );
};
