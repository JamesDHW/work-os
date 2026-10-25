import { describe, expect, it } from "vitest";

import { InvalidRequestError } from "@work-os/shared/InvalidRequestError";

import { composeConnectionSecret } from "./composeConnectionSecret.ts";

const field = { help: "", isSecret: true, isOptional: false, input: "text", placeholder: "" } as const;

describe("composeConnectionSecret", () => {
  it("stores a single-field kind's value as the secret itself", () => {
    const kind = { kind: "github", label: "GitHub", help: "", fields: [{ ...field, name: "token", label: "Token" }] };

    expect(composeConnectionSecret(kind, { token: " ghp_1 " })).toBe("ghp_1");
  });

  it("stores several fields as JSON, leaves out empty optional ones and refuses missing required ones", () => {
    const kind = {
      kind: "slack",
      label: "Slack",
      help: "",
      fields: [
        { ...field, name: "botToken", label: "Bot token" },
        { ...field, name: "userToken", label: "User token", isOptional: true },
      ],
    };

    expect(composeConnectionSecret(kind, { botToken: "xoxb-1", userToken: "", extra: "dropped" })).toBe('{"botToken":"xoxb-1"}');
    expect(composeConnectionSecret(kind, { userToken: "xoxp-1" })).toBeInstanceOf(InvalidRequestError);
  });
});
