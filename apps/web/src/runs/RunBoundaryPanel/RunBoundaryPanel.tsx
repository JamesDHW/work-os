import type { FC } from "react";

import type { Observation, RunDetail } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { MutedText } from "../../ui/Heading/Heading.tsx";
import { RelativeTime } from "../../ui/RelativeTime/RelativeTime.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { readSpecList, readSpecValue } from "../readSpecValue.ts";
import { boundaryList, boundaryMeta, boundaryRow } from "./RunBoundaryPanel.css.ts";
import { useRunBoundary } from "./RunBoundaryPanel.hook.ts";

export type RunBoundaryPanelProps = {
  readonly workspaceId: string;
  readonly detail: RunDetail;
  readonly observations: readonly Observation[];
};

const textOf = (observation: Observation, key: string): string => {
  const value = observation.detail[key];
  return typeof value === "string" ? value : "";
};

const describeInspection = (detail: RunDetail): string => {
  const isInspecting = readSpecValue(detail.spec, ["environment", "inspectTls"]) === true;
  if (isInspecting) return "Secrets are masked in plain HTTP and, through the gateway's certificate, in HTTPS.";

  return "Secrets are masked in plain HTTP. HTTPS is passed through unread; set customizations.workos.inspectTls in the environment to mask inside it too.";
};

/** What the egress gateway did for this run (D67): hosts it blocked, with Allow, and secrets it masked, by origin. */
export const RunBoundaryPanel: FC<RunBoundaryPanelProps> = ({ workspaceId, detail, observations }) => {
  const model = useRunBoundary(workspaceId, detail.run.standardId);
  const blocked = [...new Set(observations.filter((observation) => observation.kind === "egressBlocked").map((observation) => textOf(observation, "host")))];
  const masked = observations.filter((observation) => observation.kind === "egressMasked");
  const allowed = new Set(readSpecList(detail.spec, ["environment", "egress"]));

  return (
    <Stack>
      <MutedText>{describeInspection(detail)}</MutedText>
      <SectionLabel count={blocked.length}>Blocked hosts</SectionLabel>
      {blocked.length === 0 ? (
        <EmptyState>Nothing was blocked.</EmptyState>
      ) : (
        <ul className={boundaryList} aria-label="Blocked hosts">
          {blocked.map((host) => (
            <li key={host} className={boundaryRow}>
              <code>{host}</code>
              <Button size="small" disabled={allowed.has(host)} isBusy={model.busyHost === host} onClick={model.handleAllow(host)}>
                {allowed.has(host) ? "Allowed" : `Allow for ${detail.run.standardId}`}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <SectionLabel count={masked.length}>Masked secrets</SectionLabel>
      {masked.length === 0 ? (
        <EmptyState>No request carried a protected secret.</EmptyState>
      ) : (
        <ul className={boundaryList} aria-label="Masked secrets">
          {masked.map((observation) => (
            <li key={observation.id} className={boundaryRow}>
              <span>
                <code>{textOf(observation, "origin")}</code> → <code>{textOf(observation, "host")}</code>
              </span>
              <span className={boundaryMeta}>
                <RelativeTime time={observation.createdAt} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </Stack>
  );
};
