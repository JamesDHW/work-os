/** A browser API's failure, as the message it threw. */
export class CapturedFailure {
  readonly message: string;

  constructor(message: string) {
    this.message = message;
  }
}

/** The operation's value, or its failure as a CapturedFailure: microphone permission and fetch report by throwing. */
export const captureResult = async <Value>(operation: () => Promise<Value>): Promise<Value | CapturedFailure> => {
  try {
    return await operation();
    // oxlint-disable-next-line architecture/no-raw-exceptions -- getUserMedia and fetch report refusal and network failure by throwing; this adapter returns them.
  } catch (thrown) {
    return new CapturedFailure(thrown instanceof Error ? thrown.message : String(thrown));
  }
};
