import type { JsonValue } from "@work-os/domain/json/Json";
import { JsonValueSchema } from "@work-os/protocol/common/json.schema";
import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { HttpClient, HttpRequest, HttpResponse } from "@work-os/sdk/HostServices";
import { tryCatch, tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";

export type HttpRewrite = {
  readonly from: string;
  readonly to: string;
};

export const createHttpClient = (rewrites: readonly HttpRewrite[]): HttpClient => ({
  send: async (request) => {
    const url = rewriteUrl(request.url, rewrites);
    const response = await tryCatchAsync(() => fetch(url, toFetchInit(request)));
    if (response instanceof WorkOsError) return new CapabilityError(`Request to ${request.url} failed: ${response.message}`);

    const text = await tryCatchAsync(() => response.text());
    if (text instanceof WorkOsError) return new CapabilityError(`Could not read the response from ${request.url}.`);

    return { status: response.status, body: parseBody(text), headers: Object.fromEntries(response.headers.entries()) } satisfies HttpResponse;
  },
});

const rewriteUrl = (url: string, rewrites: readonly HttpRewrite[]): string => {
  const rewrite = rewrites.find((candidate) => url.startsWith(candidate.from));
  return rewrite === undefined ? url : `${rewrite.to}${url.slice(rewrite.from.length)}`;
};

const toFetchInit = (request: HttpRequest): RequestInit => {
  if (request.body === undefined) return { method: request.method, headers: request.headers };

  return { method: request.method, headers: { "content-type": "application/json", ...request.headers }, body: JSON.stringify(request.body) };
};

const parseBody = (text: string): JsonValue | string => {
  const json = tryCatch((): unknown => JSON.parse(text));
  if (json instanceof WorkOsError) return text;

  const parsed = JsonValueSchema.safeParse(json);
  return parsed.success ? parsed.data : text;
};
