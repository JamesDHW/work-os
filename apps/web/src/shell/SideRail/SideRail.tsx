import type { FC } from "react";

import { Button } from "../../ui/Button/Button.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { NavLink } from "../NavLink/NavLink.tsx";
import { NAVIGATION_GROUPS } from "../shell.constants.ts";
import { railFooter, railGroup, railGroupLabel, sideRail } from "./SideRail.css.ts";

export type SideRailProps = {
  readonly workspaceId: string;
  readonly isCollapsed: boolean;
  readonly pendingCount: number;
  readonly onToggle: () => void;
};

export const SideRail: FC<SideRailProps> = ({ workspaceId, isCollapsed, pendingCount, onToggle }) => (
  <nav className={sideRail} aria-label="Main">
    {NAVIGATION_GROUPS.map((group) => (
      <div key={group.label} className={railGroup}>
        {isCollapsed ? null : <span className={railGroupLabel}>{group.label}</span>}
        {group.links.map((link) => (
          <NavLink
            key={link.to}
            workspaceId={workspaceId}
            to={link.to}
            label={link.label}
            icon={link.icon}
            shortcut={link.shortcut}
            isCollapsed={isCollapsed}
            count={link.to === "/w/$workspaceId/inbox" ? pendingCount : undefined}
          />
        ))}
      </div>
    ))}
    <div className={railFooter}>
      <Button tone="ghost" size="icon" onClick={onToggle} aria-label={isCollapsed ? "Expand the side rail" : "Collapse the side rail"}>
        <Icon name={isCollapsed ? "railExpand" : "railCollapse"} />
      </Button>
    </div>
  </nav>
);
