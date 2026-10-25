import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import type { Project, Workspace } from "#web/api/apiTypes.ts";
import { Button } from "#web/ui/Button/Button.tsx";
import { Dot } from "#web/ui/Dot/Dot.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { Kbd } from "#web/ui/Kbd/Kbd.tsx";
import { Menu, type MenuItem } from "#web/ui/Menu/Menu.tsx";
import { NewWorkspaceDialog } from "../NewWorkspaceDialog/NewWorkspaceDialog.tsx";
import { actions, brandMark, pendingChip, scope, scopeButton, scopeName, scopeSeparator, searchButton, searchLabel, topBar } from "./TopBar.css.ts";
import { useTopBar } from "./TopBar.hook.ts";

export type TopBarProps = {
  readonly workspace: Workspace;
  readonly workspaces: readonly Workspace[];
  readonly projects: readonly Project[];
  readonly userName: string;
  readonly pendingCount: number;
  readonly userEntries: readonly MenuItem[];
  readonly onOpenPalette: () => void;
};

export const TopBar: FC<TopBarProps> = ({ workspace, workspaces, projects, userName, pendingCount, userEntries, onOpenPalette }) => {
  const model = useTopBar(workspace.id, workspaces, projects);

  return (
    <header className={topBar}>
      <div className={scope}>
        <span className={brandMark} aria-hidden />
        <Menu
          heading="Workspaces"
          items={model.workspaceEntries}
          trigger={
            <button type="button" className={scopeButton} aria-label="Switch workspace">
              <span className={scopeName}>{workspace.name}</span>
              <Icon name="selector" size="small" />
            </button>
          }
        />
        <span className={scopeSeparator} aria-hidden>
          /
        </span>
        <Menu
          heading="Projects"
          items={model.projectEntries}
          trigger={
            <button type="button" className={scopeButton} aria-label="Choose a project">
              <span className={scopeName}>{model.projectLabel}</span>
              <Icon name="selector" size="small" />
            </button>
          }
        />
      </div>
      <button type="button" className={searchButton} onClick={onOpenPalette} aria-label="Search or ask (⌘K)">
        <Icon name="search" />
        <span className={searchLabel}>Search or ask…</span>
        <Kbd>⌘K</Kbd>
      </button>
      <div className={actions}>
        <Link className={pendingChip} to="/w/$workspaceId/inbox" params={{ workspaceId: workspace.id }}>
          <Dot tone={pendingCount > 0 ? "warning" : "neutral"} />
          {pendingCount} waiting
        </Link>
        <Menu
          heading={userName}
          items={userEntries}
          trigger={
            <Button tone="ghost" size="icon" aria-label="Account">
              <Icon name="user" />
            </Button>
          }
        />
      </div>
      <NewWorkspaceDialog fromWorkspaceId={workspace.id} isOpen={model.isCreatingWorkspace} onOpenChange={model.handleCreatingWorkspaceChange} />
    </header>
  );
};
