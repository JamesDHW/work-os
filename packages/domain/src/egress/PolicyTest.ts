/** An expectation about an environment's network rules (D77): this host must be allowed, or must be blocked. */
export type PolicyTest = {
  readonly host: string;
  readonly expect: "allow" | "block";
};

export type PolicyTestResult = PolicyTest & {
  readonly actual: "allow" | "block";
  readonly isPassing: boolean;
};
