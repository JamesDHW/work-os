import type { FC } from "react";

import { DiffView } from "../../runs/DiffView/DiffView.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { lineDiff, toUnifiedText } from "../lineDiff.ts";
import { stripFrontmatter } from "../stripFrontmatter.ts";
import { citedList } from "./StandardProposal.css.ts";
import { useStandardProposal } from "./StandardProposal.hook.ts";

export type StandardProposalProps = {
  readonly workspaceId: string;
  readonly standardId: string;
  readonly proposedMarkdown: string;
  readonly hypothesis: string;
  readonly citedObservationIds: readonly string[];
};

/** A workos.standard.save proposal: the criteria diff, the hypothesis and the observations it cites (D57). */
export const StandardProposal: FC<StandardProposalProps> = ({ workspaceId, standardId, proposedMarkdown, hypothesis, citedObservationIds }) => {
  const { current, observations } = useStandardProposal(workspaceId, standardId);
  const cited = observations.filter((observation) => citedObservationIds.includes(observation.id));
  const diff = toUnifiedText(lineDiff(current?.criteria.trim() ?? "", stripFrontmatter(proposedMarkdown)));

  return (
    <Stack>
      {hypothesis.length === 0 ? null : (
        <>
          <SectionLabel>Hypothesis</SectionLabel>
          <MutedText>{hypothesis}</MutedText>
        </>
      )}
      <SectionLabel>{current === null ? "New standard" : "Criteria, before and after"}</SectionLabel>
      <DiffView diff={diff} />
      {citedObservationIds.length === 0 ? null : (
        <>
          <SectionLabel count={citedObservationIds.length}>Cited observations</SectionLabel>
          <ul className={citedList}>
            {cited.map((observation) => (
              <li key={observation.id}>
                <Chip isMono>{observation.kind}</Chip> {observation.quote ?? JSON.stringify(observation.detail)}
              </li>
            ))}
          </ul>
        </>
      )}
    </Stack>
  );
};
