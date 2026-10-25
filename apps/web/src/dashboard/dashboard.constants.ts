export const HOME_CHAT_EMPTY_TEXT = "Ask the Home agent what needs doing, what is running, or to start something. It proposes; you approve.";

export const HOME_CHAT_PLACEHOLDER = "Ask the Home agent";

/** How many items "Needs you" shows before linking to the Inbox. */
export const NEEDS_YOU_LIMIT = 5;

/** How many recent signals Home lists (D72). */
export const HOME_SIGNALS_SHOWN = 6;

export type SetupStepId = "model" | "machine" | "project" | "run";

export type SetupStep = {
  readonly id: SetupStepId;
  readonly label: string;
  readonly hint: string;
};

export const SETUP_STEPS: readonly SetupStep[] = [
  { id: "model", label: "Add a model", hint: "Settings → Models" },
  { id: "machine", label: "Pair a machine", hint: "Settings → Machines" },
  { id: "project", label: "Add a project", hint: "Projects" },
  { id: "run", label: "Start a first run", hint: "Run the task standard on your project" },
];

export type WizardStepId = "account" | SetupStepId;

export const WIZARD_STEPS: readonly { readonly id: WizardStepId; readonly label: string; readonly description: string }[] = [
  { id: "account", label: "Create your account", description: "Done: you are signed in." },
  { id: "model", label: "Add a model", description: "Where runs get their model. Add a provider; saving it lists the models it serves." },
  { id: "machine", label: "Pair this machine", description: "A machine runs the work-os runner; runs execute in containers there." },
  { id: "project", label: "Add a project", description: "A folder on a paired machine. Runs work in it." },
  { id: "run", label: "Start with a standard", description: "Each run follows a standard. Start one, or let a trigger start them for you." },
];

export const STARTER_STANDARDS: readonly { readonly id: string; readonly label: string }[] = [
  { id: "task", label: "Do a task in the project folder" },
  { id: "code-change", label: "Make a change on a branch and open a pull request" },
  { id: "technical-plan", label: "Write a technical plan before building" },
  { id: "author-standard", label: "Write a standard of your own, through an interview" },
];

/** Offered at the last setup step; the schedule is in the server's time zone. */
export const DAILY_BRIEF_TRIGGER = {
  name: "Daily brief",
  standardId: "daily-brief",
  promptTemplate: "Write today's brief ({{trigger.name}}).",
  cron: "0 8 * * 1-5",
} as const;

export const PR_REVIEW_TRIGGER = {
  name: "Reply to PR review requests",
  standardId: "respond-to-pr-review",
  promptTemplate: "Respond to the review request: {{signal.title}} {{signal.url}}",
  signalKind: "github.reviewRequested",
} as const;
