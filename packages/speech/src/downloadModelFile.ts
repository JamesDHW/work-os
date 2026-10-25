import { mkdir, open, rename, stat } from "node:fs/promises";
import path from "node:path";

import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

import { expectedBytes } from "./expectedBytes.ts";
import { hashFile } from "./hashFile.ts";
import { modelFilePath } from "./modelFilePath.ts";
import { HTTP_PARTIAL_CONTENT, HTTP_RANGE_NOT_SATISFIABLE } from "./speechFiles.constants.ts";
import { HUGGING_FACE_URL, PARTIAL_FILE_SUFFIX, SPEECH_MODEL_ID, SPEECH_MODEL_REVISION, type SpeechModelFile } from "./speech.constants.ts";

export type FetchedFile = { readonly path: string; readonly bytes: number; readonly sha256: string };

export type DownloadInput = {
  readonly directory: string;
  readonly file: SpeechModelFile;
  readonly fetchUrl: typeof fetch;
  readonly onProgress: (receivedBytes: number) => void;
};


const isShort = (total: number | null, written: number): boolean => total !== null && written !== total;

// A null record means nothing is recorded yet (see SPEECH_MODEL_FILES), so anything passes.
const isOtherThanRecorded = <Value>(recorded: Value | null, actual: Value): boolean => recorded !== null && actual !== recorded;

const sizeOf = async (filePath: string): Promise<number> => {
  const stats = await tryCatchAsync(() => stat(filePath));
  return stats instanceof WorkOsError ? 0 : stats.size;
};

/**
 * One model file, resumable (D78): a `.part` file keeps what arrived, and the next fetch asks for the rest with a
 * Range request. The file is moved into place only once its size, and its hash when recorded, match.
 */
export const downloadModelFile = async (input: DownloadInput): Promise<FetchedFile | WorkOsError> => {
  const target = modelFilePath(input.directory, input.file.path);
  const partial = `${target}${PARTIAL_FILE_SUFFIX}`;
  const hasTarget = (await sizeOf(target)) > 0;
  if (!hasTarget) {
    const received = await receive(input, partial);
    if (received instanceof WorkOsError) return received;
  }

  const checkedPath = hasTarget ? target : partial;
  const verified = await verify(input.file, checkedPath);
  if (verified instanceof WorkOsError) return verified;
  if (!hasTarget) {
    await rename(partial, target);
  }
  return verified;
};

const receive = async (input: DownloadInput, partial: string): Promise<WorkOsError | undefined> => {
  await mkdir(path.dirname(partial), { recursive: true });
  const alreadyReceived = await sizeOf(partial);
  const url = `${HUGGING_FACE_URL}/${SPEECH_MODEL_ID}/resolve/${SPEECH_MODEL_REVISION}/${input.file.path}`;
  const request = alreadyReceived > 0 ? { headers: { range: `bytes=${String(alreadyReceived)}-` } } : {};
  const response = await tryCatchAsync(() => input.fetchUrl(url, request));
  if (response instanceof WorkOsError) return new WorkOsError(`Could not reach Hugging Face for ${input.file.path}: ${response.message}`);
  if (response.status === HTTP_RANGE_NOT_SATISFIABLE) return undefined;
  if (!response.ok) return new WorkOsError(`Hugging Face answered ${String(response.status)} for ${input.file.path}.`);
  if (response.body === null) return new WorkOsError(`Hugging Face sent no body for ${input.file.path}.`);

  const isResumed = response.status === HTTP_PARTIAL_CONTENT;
  const total = expectedBytes(response, isResumed ? alreadyReceived : 0);
  const written = await writeBody(response.body, partial, isResumed ? alreadyReceived : 0, input.onProgress);
  if (written instanceof WorkOsError) return written;
  if (isShort(total, written)) return new WorkOsError(`${input.file.path} stopped at ${String(written)} of ${String(total)} bytes; fetch again to resume.`);
  return undefined;
};

const writeBody = async (body: ReadableStream<Uint8Array>, partial: string, offset: number, onProgress: (receivedBytes: number) => void): Promise<number | WorkOsError> =>
  tryCatchAsync(async () => {
    const handle = await open(partial, offset > 0 ? "a" : "w");
    const progress = { received: offset };
    for await (const chunk of body) {
      await handle.write(chunk);
      progress.received += chunk.byteLength;
      onProgress(progress.received);
    }
    await handle.close();
    return progress.received;
  });

const verify = async (file: SpeechModelFile, filePath: string): Promise<FetchedFile | WorkOsError> => {
  const bytes = await sizeOf(filePath);
  if (isOtherThanRecorded(file.bytes, bytes)) return new WorkOsError(`${file.path} is ${String(bytes)} bytes, not ${String(file.bytes)}; delete it and fetch again.`);

  const sha256 = await hashFile(filePath);
  if (isOtherThanRecorded(file.sha256, sha256)) return new WorkOsError(`${file.path} does not match its recorded SHA-256; delete it and fetch again.`);
  return { path: file.path, bytes, sha256 };
};
