import { useEffect, useRef, useState } from "react";

import type { SpeechStatus } from "#web/api/apiTypes.ts";
import { CapturedFailure } from "#web/api/captureResult.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { lastSeconds } from "../speech/lastSeconds.ts";
import { requestTranscript } from "../speech/requestTranscript.ts";
import { INTERIM_INTERVAL_MS, MAX_SPEECH_SECONDS, MIN_INTERIM_SECONDS, PUSH_TO_TALK_MS, SPEECH_SAMPLE_RATE } from "../speech/speech.constants.ts";
import { startCapture, type Capture } from "../speech/startCapture.ts";
import { transcribeRecording } from "../speech/transcribeRecording.ts";
import { isVoiceRelease } from "./isVoiceRelease.ts";
import { isVoiceShortcut } from "./isVoiceShortcut.ts";
import { MISSING_MODEL_HINT } from "./voiceInput.constants.ts";

export type VoiceStatus = "idle" | "starting" | "recording" | "transcribing";

export type VoiceInputModel = {
  readonly status: VoiceStatus;
  /** Shown in grey in the composer while recording; the final text goes into the message, editable. */
  readonly interimText: string | null;
  /** Why the microphone is off, or null when it can be used. */
  readonly unavailableReason: string | null;
  readonly handlePointerDown: () => void;
  readonly handlePointerUp: () => void;
};

const canStart = (unavailableReason: string | null, status: VoiceStatus): boolean => unavailableReason === null && status === "idle";

type Session = { readonly capture: Capture; readonly startedAt: number; readonly timer: ReturnType<typeof setInterval> };

/**
 * D78: hold the mic button (or ⌥Space) to talk, or tap it to start and tap again to stop. Every five seconds the
 * last minute is sent for interim text; on stop the whole recording is transcribed and handed to `onTranscript`.
 */
export const useVoiceInput = (speech: SpeechStatus, onTranscript: (text: string) => void): VoiceInputModel => {
  const [status, setStatus] = useState<VoiceStatus>("idle");
  const [interimText, setInterimText] = useState<string | null>(null);
  const session = useRef<Session | null>(null);
  const unavailableReason = speech.isReady ? null : MISSING_MODEL_HINT;

  const askInterim = async (capture: Capture): Promise<void> => {
    const samples = capture.current();
    if (samples.length < MIN_INTERIM_SECONDS * SPEECH_SAMPLE_RATE) return;
    await requestTranscript(lastSeconds(samples, MAX_SPEECH_SECONDS), setInterimText);
  };

  const start = async (): Promise<void> => {
    if (!canStart(unavailableReason, status)) return;
    setStatus("starting");
    const capture = await startCapture();
    if (capture instanceof CapturedFailure) {
      setStatus("idle");
      showToast({ tone: "danger", message: `The microphone did not start: ${capture.message}` });
      return;
    }
    const timer = setInterval(() => void askInterim(capture), INTERIM_INTERVAL_MS);
    session.current = { capture, startedAt: Date.now(), timer };
    setInterimText("");
    setStatus("recording");
  };

  const stop = async (): Promise<void> => {
    const current = session.current;
    if (current === null) return;
    session.current = null;
    clearInterval(current.timer);
    setStatus("transcribing");
    const samples = await current.capture.stop();
    const text = await transcribeRecording(samples, setInterimText);
    setStatus("idle");
    setInterimText(null);
    if (text instanceof CapturedFailure) {
      showToast({ tone: "danger", message: text.message });
      return;
    }
    onTranscript(text);
  };

  useVoiceShortcut(() => void start(), () => void stop());

  return {
    status,
    interimText,
    unavailableReason,
    handlePointerDown: () => {
      if (session.current !== null) {
        void stop();
        return;
      }
      void start();
    },
    // Released after holding: push-to-talk ends. A short tap leaves the recording on until the next tap.
    handlePointerUp: () => {
      const current = session.current;
      if (current === null) return;
      if (Date.now() - current.startedAt >= PUSH_TO_TALK_MS) {
        void stop();
      }
    },
  };
};

// ⌥Space anywhere on the page talks while held, like holding the button.
const useVoiceShortcut = (onPress: () => void, onRelease: () => void): void => {
  const handlers = useRef({ onPress, onRelease });
  handlers.current = { onPress, onRelease };
  useEffect(() => {
    const handleDown = (event: KeyboardEvent): void => {
      if (!isVoiceShortcut(event)) return;
      if (event.repeat) return;
      event.preventDefault();
      handlers.current.onPress();
    };
    const handleUp = (event: KeyboardEvent): void => {
      if (!isVoiceRelease(event)) return;
      handlers.current.onRelease();
    };
    window.addEventListener("keydown", handleDown);
    window.addEventListener("keyup", handleUp);
    return () => {
      window.removeEventListener("keydown", handleDown);
      window.removeEventListener("keyup", handleUp);
    };
  }, []);
};
