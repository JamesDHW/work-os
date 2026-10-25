type FailedResponse = {
  /** openapi-fetch's parsed body: the API's error body, or the raw text when a proxy answered with something that is not JSON. */
  readonly error?: unknown;
  readonly response: Response;
};

const readErrorMessage = (body: unknown): string | undefined => {
  const hasError = typeof body === "object" && body !== null && "error" in body;
  if (!hasError) return undefined;

  const { error } = body;
  const hasMessage = typeof error === "object" && error !== null && "message" in error;
  return hasMessage && typeof error.message === "string" ? error.message : undefined;
};

export const describeFailure = (result: FailedResponse): string | null => {
  if (result.response.ok) return null;

  return readErrorMessage(result.error) ?? `Request failed (${result.response.status}).`;
};
