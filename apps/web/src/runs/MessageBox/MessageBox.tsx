import type { FC } from "react";

import type { ConversationSettings, ModelSummary } from "#web/api/apiTypes.ts";
import { SettingsPicker } from "#web/models/SettingsPicker/SettingsPicker.tsx";
import { Composer } from "#web/ui/Composer/Composer.tsx";
import { SegmentedControl } from "#web/ui/SegmentedControl/SegmentedControl.tsx";
import { MESSAGE_MODE_SEGMENTS } from "../runs.constants.ts";
import { useMessageBox } from "./MessageBox.hook.ts";

export type MessageBoxProps = {
  readonly workspaceId: string;
  readonly runId: string;
  readonly isAgentWorking: boolean;
  readonly isFinished: boolean;
  readonly settings: ConversationSettings;
  readonly models: readonly ModelSummary[];
};

export const MessageBox: FC<MessageBoxProps> = ({ workspaceId, runId, isFinished, isAgentWorking, settings, models }) => {
  const model = useMessageBox(workspaceId, runId);
  const modePicker = isAgentWorking ? <SegmentedControl label="When to deliver" segments={MESSAGE_MODE_SEGMENTS} value={model.mode} onSelect={model.handleModeSelect} /> : null;
  const pickers = (
    <>
      <SettingsPicker target={{ kind: "run", workspaceId, runId }} settings={settings} models={models} />
      {modePicker}
    </>
  );

  return (
    <Composer
      label="Message"
      value={model.text}
      placeholder={isFinished ? "Reopen the run with a message" : "Message the agent"}
      onChange={model.handleTextChange}
      onSubmit={model.handleSend}
      isBusy={model.isBusy}
      submitLabel={isFinished ? "Reopen" : "Send"}
      rightSlot={pickers}
    />
  );
};
