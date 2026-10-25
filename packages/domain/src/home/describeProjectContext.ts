import type { Project } from "../projects/Project.ts";
import type { ProjectKnowledge } from "../projects/ProjectKnowledge.ts";
import type { StandardBinding } from "../projects/StandardBinding.ts";
import { PROJECT_CONTEXT_NOTE_CHARACTERS, PROJECT_CONTEXT_NOTES } from "./home.constants.ts";

/**
 * What the Home agent gets when the person has scoped the app to a project (D75): its PROJECT.md — configuration and
 * summary — and its notes. Never anything from the project's folder (D56).
 */
export const describeProjectContext = (project: Project, knowledge: ProjectKnowledge): string => {
  const routing = Object.entries(project.settings).map(([key, value]) => `${key}: ${value}`);
  const summary = knowledge.summary?.markdown ?? "";
  const lines = [
    `The person is looking at project ${project.name} (${project.id}). Answer for this project unless they ask about others.`,
    `Environment: ${project.environmentId}. Routing: ${routing.length === 0 ? "none" : routing.join(", ")}.`,
    `Bound standards: ${project.standards.length === 0 ? "none" : project.standards.map(describeBinding).join("; ")}.`,
    "",
    "Summary:",
    summary.length === 0 ? "(none yet)" : summary,
    ...knowledge.notes.slice(0, PROJECT_CONTEXT_NOTES).flatMap((note) => ["", `Note ${note.name}:`, note.markdown.slice(0, PROJECT_CONTEXT_NOTE_CHARACTERS)]),
  ];
  return lines.join("\n");
};

const describeBinding = (binding: StandardBinding): string => {
  const checks = binding.checks === null ? "" : ` (checks: ${binding.checks.map((check) => check.command).join(", ")})`;
  return `${binding.standardId}${checks}`;
};
