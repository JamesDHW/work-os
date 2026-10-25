type FailedResponse = {
  /** openapi-fetch's parsed body: the API's error body, or the raw text when a proxy answered with something that is not JSON. */
  readonly error?: unknown;
  readonly response: Response;
};

const readErrorMessage = (body: unknown): string | undefined => (hasErrorMessage(body) ? body.error.message : undefined);

const hasErrorMessage = (value: unknown): value is { readonly error: { readonly message: string } } =>
  isObjectWith(value, "error") && isObjectWith(value.error, "message") && typeof value.error.message === "string";

const isObjectWith = <Key extends string>(value: unknown, key: Key): value is Readonly<Record<Key, unknown>> =>
  typeof value === "object" && value !== null && key in value;

export const describeFailure = (result: FailedResponse): string | null => {
  if (result.response.ok) return null;

  return readErrorMessage(result.error) ?? `Request failed (${result.response.status}).`;
};
