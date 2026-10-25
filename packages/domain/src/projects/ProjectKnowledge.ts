/** One source a knowledge note rests on (D57): a run, an inbox item, the Home conversation, or a person. */
export type KnowledgeSource = {
  readonly kind: string;
  readonly id: string;
  readonly quote: string;
};

/** A markdown note in the workspace package with its provenance (D56, D57). */
export type KnowledgeNote = {
  readonly path: string;
  readonly name: string;
  readonly markdown: string;
  readonly sources: readonly KnowledgeSource[];
  readonly savedAt: string | null;
};

export type ProjectKnowledge = {
  /** The body of `projects/<id>/PROJECT.md` (D74), kept up to date at the end of every run. */
  readonly summary: KnowledgeNote | null;
  /** `projects/<id>/notes/*.md`, facts agents saved about the project. */
  readonly notes: readonly KnowledgeNote[];
};
