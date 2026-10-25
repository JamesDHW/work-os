import type { FC, ReactNode } from "react";

import type { Project, Standard, Workspace } from "../../api/apiTypes.ts";
import { ToastViewport } from "../../ui/Toast/ToastViewport.tsx";
import { CommandMenu } from "../CommandMenu/CommandMenu.tsx";
import { SideRail } from "../SideRail/SideRail.tsx";
import { TopBar } from "../TopBar/TopBar.tsx";
import { main, mainInner, shellRecipe } from "./AppShell.css.ts";
import { useAppShell } from "./AppShell.hook.ts";

export type AppShellProps = {
  readonly workspace: Workspace;
  readonly workspaces: readonly Workspace[];
  readonly userName: string;
  readonly pendingCount: number;
  readonly projects: readonly Project[];
  readonly standards: readonly Standard[];
  readonly children: ReactNode;
};

export const AppShell: FC<AppShellProps> = ({ workspace, workspaces, userName, pendingCount, projects, standards, children }) => {
  const model = useAppShell(workspace.id);

  return (
    <div className={shellRecipe({ isRailCollapsed: model.isRailCollapsed })}>
      <TopBar
        workspace={workspace}
        workspaces={workspaces}
        projects={projects}
        userName={userName}
        pendingCount={pendingCount}
        userEntries={model.userEntries}
        onOpenPalette={model.handlePaletteOpen}
      />
      <SideRail workspaceId={workspace.id} isCollapsed={model.isRailCollapsed} pendingCount={pendingCount} onToggle={model.handleRailToggle} />
      <main ref={model.mainRef} className={main}>
        <div className={mainInner}>{children}</div>
      </main>
      <CommandMenu workspaceId={workspace.id} isOpen={model.isPaletteOpen} onOpenChange={model.handlePaletteOpenChange} standards={standards} projects={projects} />
      <ToastViewport />
    </div>
  );
};
