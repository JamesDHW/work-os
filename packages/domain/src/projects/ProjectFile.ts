import type { ConnectionId, EnvironmentId, ProjectId, RunnerId } from "../identifiers/Identifiers.ts";
import type { KnowledgeSource } from "./ProjectKnowledge.ts";
import type { StandardBinding } from "./StandardBinding.ts";

/** `projects/<id>/PROJECT.md` (D74): the project's configuration in frontmatter and its maintained summary as the body. */
export type ProjectFile = {
  readonly id: ProjectId;
  readonly name: string;
  readonly machine: RunnerId;
  readonly folder: string;
  readonly environmentId: EnvironmentId;
  /** Per connection kind, the connection the project's runs use. */
  readonly connections: Readonly<Record<string, ConnectionId>>;
  readonly routing: Readonly<Record<string, string>>;
  readonly standards: readonly StandardBinding[];
  readonly summary: {
    readonly markdown: string;
    readonly sources: readonly KnowledgeSource[];
    readonly savedAt: string | null;
  };
};
