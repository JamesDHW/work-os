import { captureResult, CapturedFailure } from "#web/api/captureResult.ts";
import { createRecording } from "./recording.state.ts";
import { resampleTo16k } from "./resampleTo16k.ts";
import { CAPTURE_PROCESSOR_NAME, CAPTURE_PROCESSOR_URL } from "./speech.constants.ts";

export type Capture = {
  /** What has been recorded so far, at 16 kHz. */
  readonly current: () => Float32Array;
  /** Releases the microphone and returns the whole recording at 16 kHz. */
  readonly stop: () => Promise<Float32Array>;
};

/** getUserMedia → AudioWorklet → 16 kHz mono (D78). The audio goes only to this server's transcriber. */
export const startCapture = async (): Promise<Capture | CapturedFailure> =>
  captureResult(async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true } });
    const context = new AudioContext();
    await context.audioWorklet.addModule(CAPTURE_PROCESSOR_URL);
    const source = context.createMediaStreamSource(stream);
    const processor = new AudioWorkletNode(context, CAPTURE_PROCESSOR_NAME);
    const recording = createRecording();
    processor.port.onmessage = (event: MessageEvent<Float32Array>) => recording.append(event.data);
    source.connect(processor);
    const current = (): Float32Array => resampleTo16k(recording.samples(), context.sampleRate);

    return {
      current,
      stop: async () => {
        source.disconnect();
        processor.port.close();
        stream.getTracks().map((track) => track.stop());
        const samples = current();
        await context.close();
        return samples;
      },
    };
  });
