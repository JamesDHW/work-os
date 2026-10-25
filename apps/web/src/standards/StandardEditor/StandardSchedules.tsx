import { Link } from "@tanstack/react-router";
import { useState, type FC } from "react";

import type { Project, Standard, Trigger, TriggerSource } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { TriggerDialog } from "#web/triggers/TriggerDialog/TriggerDialog.tsx";
import { capabilityRow, scheduleList } from "./StandardEditor.css.ts";

export type StandardSchedulesProps = {
  readonly workspaceId: string;
  readonly standard: Standard;
  readonly triggers: readonly Trigger[];
  readonly projects: readonly Project[];
  readonly sources: readonly TriggerSource[];
};

/** The triggers that run this standard, with a way to add one without leaving the editor. */
export const StandardSchedules: FC<StandardSchedulesProps> = ({
  workspaceId,
  standard,
  triggers,
  projects,
  sources,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const own = triggers.filter((trigger) => trigger.standardId === standard.id);
  const handleAddClick = (): void => setIsAdding(true);

  return (
    <Card>
      <SectionLabel count={own.length}>Schedules</SectionLabel>
      {own.length === 0 ? (
        <EmptyState>Nothing runs this standard on its own yet.</EmptyState>
      ) : null}
      <ul className={scheduleList} aria-label="Schedules">
        {own.map((trigger) => (
          <li key={trigger.id} className={capabilityRow}>
            <Chip tone={trigger.isEnabled ? "success" : "neutral"}>
              {trigger.isEnabled ? "On" : "Off"}
            </Chip>
            <Link to="/w/$workspaceId/triggers" params={{ workspaceId }}>
              {trigger.name}
            </Link>
            <span>{trigger.description}</span>
          </li>
        ))}
      </ul>
      <div className={capabilityRow}>
        <Button size="small" onClick={handleAddClick}>
          <Icon name="plus" size="small" />
          Add schedule
        </Button>
      </div>
      <TriggerDialog
        workspaceId={workspaceId}
        trigger={null}
        isOpen={isAdding}
        onOpenChange={setIsAdding}
        standards={[standard]}
        projects={projects}
        sources={sources}
      />
    </Card>
  );
};
