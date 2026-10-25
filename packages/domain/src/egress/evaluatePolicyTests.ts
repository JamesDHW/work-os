import { isHostAllowed } from "./isHostAllowed.ts";
import type { PolicyTest, PolicyTestResult } from "./PolicyTest.ts";

/** Each test against the expanded allowlist; the same matching the egress gateway does. */
export const evaluatePolicyTests = (tests: readonly PolicyTest[], allowedHosts: readonly string[]): readonly PolicyTestResult[] =>
  tests.map((test) => {
    const actual = isHostAllowed(test.host, allowedHosts) ? "allow" : "block";
    return { ...test, actual, isPassing: actual === test.expect };
  });
