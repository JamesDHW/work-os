import type { FC } from "react";

import { Composer } from "../../ui/Composer/Composer.tsx";
import { SegmentedControl } from "../../ui/SegmentedControl/SegmentedControl.tsx";
import { MESSAGE_MODE_SEGMENTS } from "../runs.constants.ts";
import { useMessageBox } from "./MessageBox.hook.ts";

export type MessageBoxProps = {
  readonly workspaceId: string;
  readonly runId: string;
  readonly isAgentWorking: boolean;
  readonly isFinished: boolean;
};

export const MessageBox: FC<MessageBoxProps> = ({ workspaceId, runId, isFinished, isAgentWorking }) => {
  const model = useMessageBox(workspaceId, runId);
  const modePicker = isAgentWorking ? <SegmentedControl label="When to deliver" segments={MESSAGE_MODE_SEGMENTS} value={model.mode} onSelect={model.handleModeSelect} /> : null;

  return (
    <Composer
      label="Message"
      value={model.text}
      placeholder={isFinished ? "Reopen the run with a message" : "Message the agent"}
      onChange={model.handleTextChange}
      onSubmit={model.handleSend}
      isBusy={model.isBusy}
      submitLabel={isFinished ? "Reopen" : "Send"}
      rightSlot={modePicker}
    />
  );
};
