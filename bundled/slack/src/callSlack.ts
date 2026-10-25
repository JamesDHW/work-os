import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { HttpClient, HttpRequest } from "@work-os/sdk/HostServices";

import { SLACK_API_URL } from "./slack.constants.ts";

type SlackParameters = Readonly<Record<string, string | number | undefined>>;

export type SlackAnswer = Readonly<Record<string, unknown>>;

const isAnswer = (value: unknown): value is SlackAnswer => typeof value === "object" && value !== null && !Array.isArray(value);

const definedEntries = (parameters: SlackParameters): readonly (readonly [string, string | number])[] =>
  Object.entries(parameters).flatMap(([key, value]) => (value === undefined ? [] : [[key, value] as const]));

const toRequest = (token: string, method: string, parameters: SlackParameters, verb: "GET" | "POST"): HttpRequest => {
  const headers = { authorization: `Bearer ${token}`, accept: "application/json" };
  const entries = definedEntries(parameters);
  if (verb === "GET") {
    const query = new URLSearchParams(entries.map(([key, value]): [string, string] => [key, String(value)]));
    return { method: verb, url: `${SLACK_API_URL}/${method}?${query.toString()}`, headers };
  }

  return { method: verb, url: `${SLACK_API_URL}/${method}`, headers: { ...headers, "content-type": "application/json; charset=utf-8" }, body: Object.fromEntries(entries) };
};

/**
 * One Slack Web API method. Reads go as GET with a query, writes as POST with JSON; Slack answers 200 with `ok: false`
 * and an `error` code when it refuses, which becomes the capability error.
 */
export const callSlack = async (http: HttpClient, token: string, method: string, parameters: SlackParameters, verb: "GET" | "POST" = "GET"): Promise<SlackAnswer | CapabilityError> => {
  const response = await http.send(toRequest(token, method, parameters, verb));
  if (response instanceof CapabilityError) return response;
  if (response.status === 429) return new CapabilityError(`Slack is rate limiting ${method}; it will be tried again.`);

  const answer: unknown = response.body;
  if (!isAnswer(answer)) return new CapabilityError(`Slack answered ${response.status} to ${method}.`);
  if (answer["ok"] !== true) return new CapabilityError(`Slack refused ${method}: ${String(answer["error"] ?? response.status)}.`);
  return answer;
};
