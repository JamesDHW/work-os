import type { FC } from "react";

import type { HomeConversation, ModelSummary, SpeechStatus } from "#web/api/apiTypes.ts";
import { VoiceButton } from "#web/models/VoiceInput/VoiceButton.tsx";
import { useVoiceInput } from "#web/models/VoiceInput/VoiceInput.hook.ts";
import { SettingsPicker } from "#web/models/SettingsPicker/SettingsPicker.tsx";
import { Transcript } from "#web/runs/Transcript/Transcript.tsx";
import { Composer } from "#web/ui/Composer/Composer.tsx";
import { HOME_CHAT_EMPTY_TEXT, HOME_CHAT_PLACEHOLDER } from "../dashboard.constants.ts";
import { chatColumn, chatNote } from "./HomeChat.css.ts";
import { useHomeChat } from "./HomeChat.hook.ts";

export type HomeChatProps = {
  readonly workspaceId: string;
  readonly home: HomeConversation;
  readonly isWaitingForApproval: boolean;
  /** The project the app is scoped to (D75): its PROJECT.md and notes go with each message. */
  readonly scopeProjectId: string | null;
  /** The catalogue the composer's Model picker offers (D78). */
  readonly models: readonly ModelSummary[];
  readonly speech: SpeechStatus;
};

export const HomeChat: FC<HomeChatProps> = ({ workspaceId, home, isWaitingForApproval, scopeProjectId, models, speech }) => {
  const model = useHomeChat(workspaceId, scopeProjectId);
  const voice = useVoiceInput(speech, model.handleTranscript);
  const lastEntry = home.transcript.at(-1);
  const isWorking = home.streamingText !== null || lastEntry?.role === "user";

  return (
    <section className={chatColumn} aria-label="Home agent">
      <Transcript entries={home.transcript} streamingText={home.streamingText} isWorking={isWorking} emptyText={HOME_CHAT_EMPTY_TEXT} />
      {isWaitingForApproval ? <p className={chatNote}>The Home agent is waiting for you to approve or turn down its proposal.</p> : null}
      <Composer
        label="Message the Home agent"
        value={model.text}
        placeholder={HOME_CHAT_PLACEHOLDER}
        onChange={model.handleTextChange}
        onSubmit={model.handleSend}
        isBusy={model.isBusy}
        submitLabel="Send"
        interimText={voice.interimText}
        leftSlot={<VoiceButton voice={voice} />}
        rightSlot={<SettingsPicker target={{ kind: "home", workspaceId }} settings={home.settings} models={models} />}
      />
    </section>
  );
};
