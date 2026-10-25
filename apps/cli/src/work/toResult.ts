import { WorkOsError } from "@work-os/shared/WorkOsError";

// openapi-fetch names the body "data"; a string key keeps that name out of this module's identifiers.
type ApiResult<Body> = Partial<Readonly<Record<"data", Body>>> & {
  readonly error?: { readonly error: { readonly message: string } };
  readonly response: Response;
};

/** The body of a successful API call, or its error message as a WorkOsError for the CLI to print. */
export const toResult = <Body>(result: ApiResult<Body>): Body | WorkOsError => {
  const body = result["data"];
  if (body !== undefined) return body;
  return new WorkOsError(result.error?.error.message ?? `The server answered ${String(result.response.status)}.`);
};
