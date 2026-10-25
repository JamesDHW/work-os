import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, Standard } from "#web/api/apiTypes.ts";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { capabilityRow, scheduleList } from "./StandardEditor.css.ts";

export type StandardBindingsProps = {
  readonly workspaceId: string;
  readonly standard: Standard;
  readonly projects: readonly Project[];
};

/** The projects that bind this standard (D73). Their local checks, egress and criteria are edited on the project page. */
export const StandardBindings: FC<StandardBindingsProps> = ({ workspaceId, standard, projects }) => {
  const binders = projects.filter((project) => project.standards.some((binding) => binding.standardId === standard.id));

  return (
    <Card>
      <section aria-label="Used by">
        <SectionLabel count={binders.length}>{`Used by ${String(binders.length)} project${binders.length === 1 ? "" : "s"}`}</SectionLabel>
        <MutedText>
          {binders.length === 0
            ? "No project binds it; every project can still run it as written."
            : "A project's own checks, egress and criteria for this standard are set on the project's page."}
        </MutedText>
        <ul className={scheduleList} aria-label="Projects that bind it">
          {binders.map((project) => (
            <li key={project.id} className={capabilityRow}>
              <Link to="/w/$workspaceId/p/$projectId" params={{ workspaceId, projectId: project.id }}>
                {project.name}
              </Link>
              {binders.length === 1 ? <Chip>Only this project</Chip> : null}
            </li>
          ))}
        </ul>
      </section>
    </Card>
  );
};
