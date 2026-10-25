export const HOME_CHAT_EMPTY_TEXT = "Ask the Home agent what needs doing, what is running, or to start something. It proposes; you approve.";

export const HOME_CHAT_PLACEHOLDER = "Ask the Home agent";

/** How many items "Needs you" shows before linking to the Inbox. */
export const NEEDS_YOU_LIMIT = 5;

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
