import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import type { VoiceInputModel } from "./VoiceInput.hook.ts";
import { VOICE_LABELS } from "./voiceInput.constants.ts";

export type VoiceButtonProps = {
  readonly voice: VoiceInputModel;
};

/** The composer's microphone (D78); off, with the reason, until the server has the speech model. */
export const VoiceButton: FC<VoiceButtonProps> = ({ voice }) => {
  const label = voice.unavailableReason ?? VOICE_LABELS[voice.status];
  const isRecording = voice.status === "recording";

  return (
    <Button
      tone={isRecording ? "primary" : "ghost"}
      size="small"
      aria-label={label}
      aria-pressed={isRecording}
      title={label}
      disabled={voice.unavailableReason !== null || voice.status === "transcribing"}
      isBusy={voice.status === "transcribing"}
      onPointerDown={voice.handlePointerDown}
      onPointerUp={voice.handlePointerUp}
    >
      <Icon name={voice.unavailableReason === null ? "microphone" : "microphoneOff"} size="small" />
    </Button>
  );
};
