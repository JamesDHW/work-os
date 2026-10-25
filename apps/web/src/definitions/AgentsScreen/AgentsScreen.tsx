import { useState, type FC } from "react";

import type { AgentPreset, Skill } from "../../api/apiTypes.ts";
import { Card } from "../../ui/Card/Card.tsx";
import { EmptyState } from "../../ui/EmptyState/EmptyState.tsx";
import { PageHeader } from "../../ui/PageHeader/PageHeader.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { AGENT_TABLE_COLUMNS } from "../definitions.constants.ts";
import { AgentDialog } from "./AgentDialog.tsx";

export type AgentsScreenProps = {
  readonly workspaceId: string;
  readonly agents: readonly AgentPreset[];
  readonly skills: readonly Skill[];
};

/** Agent presets (§14): which model and tier, how much thinking, which skills, and the standing instructions. */
export const AgentsScreen: FC<AgentsScreenProps> = ({ workspaceId, agents, skills }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const editing = agents.find((agent) => agent.id === editingId) ?? null;
  const handleOpen = (agentId: string) => (): void => setEditingId(agentId);
  const handleOpenChange = (isOpen: boolean): void => {
    if (!isOpen) {
      setEditingId(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Agents"
        description="Who does the work: the model, how hard it thinks, the skills it may load and its standing instructions. Standards name an agent."
      />
      <Card padding="none">
        {agents.length === 0 ? <EmptyState>No agents are installed.</EmptyState> : null}
        <Table label="Agents" columns={AGENT_TABLE_COLUMNS}>
          {agents.map((agent) => (
            <TableRow key={agent.id} onOpen={handleOpen(agent.id)}>
              <TableCell kind="primary" title={agent.instructions.slice(0, 200)}>
                {agent.name} <code>{agent.id}</code>
              </TableCell>
              <TableCell kind="mono">{agent.model}</TableCell>
              <TableCell kind="muted">{agent.tier ?? "—"}</TableCell>
              <TableCell kind="muted">{agent.thinkingLevel}</TableCell>
              <TableCell kind="muted">
                {agent.skills.length === 0 ? "None" : agent.skills.join(", ")}
              </TableCell>
            </TableRow>
          ))}
        </Table>
      </Card>
      <AgentDialog
        workspaceId={workspaceId}
        agent={editing}
        skills={skills}
        onOpenChange={handleOpenChange}
      />
    </>
  );
};
