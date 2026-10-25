import { describe, expect, it } from "vitest";

import { describeFailure } from "./describeFailure.ts";

const failed = (status: number): Response => new Response(null, { status });

describe("describeFailure", () => {
  it("returns null for a successful response", () => {
    expect(describeFailure({ response: new Response(null, { status: 200 }) })).toBeNull();
  });

  it("returns the API's error message", () => {
    const error = { error: { code: "UnauthenticatedError", message: "The passkey could not be verified." } };
    expect(describeFailure({ error, response: failed(401) })).toBe("The passkey could not be verified.");
  });

  it("falls back to the status when a proxy answers with an empty or plain-text body", () => {
    expect(describeFailure({ error: "", response: failed(500) })).toBe("Request failed (500).");
    expect(describeFailure({ error: "Internal Server Error", response: failed(500) })).toBe("Request failed (500).");
    expect(describeFailure({ error: { message: "not the API's shape" }, response: failed(502) })).toBe("Request failed (502).");
    expect(describeFailure({ response: failed(503) })).toBe("Request failed (503).");
  });
});
