import type { Project } from "#web/api/apiTypes.ts";

/** One binding as the form edits it: lists as one entry per line. */
export type BindingForm = {
  readonly standardId: string;
  readonly checks: string;
  readonly egress: string;
  readonly criteria: string;
};

type Binding = Project["standards"][number];

export const toBindingForm = (binding: Binding): BindingForm => ({
  standardId: binding.standardId,
  checks: (binding.checks ?? []).map((check) => check.command).join("\n"),
  egress: binding.egress.join("\n"),
  criteria: binding.criteria ?? "",
});

/** Empty checks keep the standard's own; empty criteria add none (D73). */
export const toBinding = (form: BindingForm, environmentId: string | null): Binding => {
  const checks = toLines(form.checks);
  const criteria = form.criteria.trim();
  return {
    standardId: form.standardId,
    checks: checks.length === 0 ? null : checks.map((command) => ({ name: command, command })),
    egress: [...toLines(form.egress)],
    environmentId,
    criteria: criteria.length === 0 ? null : criteria,
  };
};

const toLines = (text: string): readonly string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
