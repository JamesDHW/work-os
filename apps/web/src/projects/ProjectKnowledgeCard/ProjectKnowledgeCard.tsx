import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { KnowledgeNote, ProjectKnowledge } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { Markdown } from "../../ui/Markdown/Markdown.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { noteBlock, sourceRow } from "./ProjectKnowledgeCard.css.ts";

export type ProjectKnowledgeCardProps = {
  readonly workspaceId: string;
  readonly knowledge: ProjectKnowledge;
};

/** What work-os knows about the project (D56), each note with where it came from (D57). */
export const ProjectKnowledgeCard: FC<ProjectKnowledgeCardProps> = ({ workspaceId, knowledge }) => (
  <Card>
    <SectionLabel>Summary</SectionLabel>
    {knowledge.summary === null ? <EmptyState>No summary yet. One is written when a run here completes.</EmptyState> : <NoteBlock workspaceId={workspaceId} note={knowledge.summary} />}
    {knowledge.notes.length === 0 ? null : <SectionLabel count={knowledge.notes.length}>Notes</SectionLabel>}
    {knowledge.notes.map((note) => (
      <NoteBlock key={note.path} workspaceId={workspaceId} note={note} title={note.name} />
    ))}
  </Card>
);

type NoteBlockProps = {
  readonly workspaceId: string;
  readonly note: KnowledgeNote;
  readonly title?: string;
};

const NoteBlock: FC<NoteBlockProps> = ({ workspaceId, note, title }) => (
  <div className={noteBlock}>
    {title === undefined ? null : <strong>{title}</strong>}
    <Markdown text={note.markdown} />
    <div className={sourceRow}>
      {note.savedAt === null ? null : (
        <span>
          Saved <RelativeTime time={note.savedAt} />
        </span>
      )}
      {note.sources.map((source) => (
        <SourceChip key={`${source.kind}:${source.id}`} workspaceId={workspaceId} kind={source.kind} id={source.id} quote={source.quote} />
      ))}
    </div>
  </div>
);

type SourceChipProps = {
  readonly workspaceId: string;
  readonly kind: string;
  readonly id: string;
  readonly quote: string;
};

const SourceChip: FC<SourceChipProps> = ({ workspaceId, kind, id, quote }) => {
  const label = <Chip isMono>{`${kind} ${id.slice(0, 8)}`}</Chip>;
  if (kind !== "run") return <span title={quote}>{label}</span>;

  return (
    <Link to="/w/$workspaceId/runs/$runId" params={{ workspaceId, runId: id }} title={quote}>
      {label}
    </Link>
  );
};
