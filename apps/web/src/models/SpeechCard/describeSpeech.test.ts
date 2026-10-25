import { describe, expect, it } from "vitest";

import { describeSpeech } from "./describeSpeech.ts";

const speech = { model: "onnx-community/whisper-base", directory: "/data/models/speech", isReady: false, missingFiles: ["config.json"], fetch: { status: "idle" as const } };

describe("describeSpeech", () => {
  it("says whether voice is on, and how a download is going", () => {
    expect(describeSpeech(speech)).toBe("Off. The speech model is not on this server yet.");
    expect(describeSpeech({ ...speech, isReady: true, missingFiles: [] })).toContain("audio never leaves it");
    expect(describeSpeech({ ...speech, fetch: { status: "fetching", file: "onnx/encoder_model_quantized.onnx", receivedBytes: 3_145_728 } })).toBe("Downloading onnx/encoder_model_quantized.onnx: 3.0 MB");
    expect(describeSpeech({ ...speech, fetch: { status: "failed", message: "Hugging Face answered 403." } })).toContain("Fetch again to resume.");
  });
});
