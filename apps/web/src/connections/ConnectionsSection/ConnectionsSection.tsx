import type { FC } from "react";

import type { Connection, ConnectionKind } from "../../api/apiTypes.ts";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { ConnectionKindCard } from "../ConnectionKindCard/ConnectionKindCard.tsx";

export type ConnectionsSectionProps = {
  readonly workspaceId: string;
  readonly connections: readonly Connection[];
  readonly kinds: readonly ConnectionKind[];
};

/** One card per kind of connection the workspace's packages use (D64). */
export const ConnectionsSection: FC<ConnectionsSectionProps> = ({ workspaceId, connections, kinds }) => {
  if (kinds.length === 0) return <EmptyState>No package in this workspace uses a connection.</EmptyState>;

  return (
    <Stack>
      {kinds.map((kind) => (
        <ConnectionKindCard key={kind.kind} workspaceId={workspaceId} kind={kind} connections={connections.filter((connection) => connection.kind === kind.kind)} />
      ))}
    </Stack>
  );
};
