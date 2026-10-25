import { Link } from "@tanstack/react-router";
import type { FC } from "react";

import { Icon, type IconName } from "../../ui/Icon/Icon.tsx";
import type { NavigationTarget } from "../shell.constants.ts";
import { navCount, navLabelRecipe, navLinkRecipe } from "./NavLink.css.ts";

export type NavLinkProps = {
  readonly workspaceId: string;
  readonly to: NavigationTarget;
  readonly label: string;
  readonly icon: IconName;
  readonly shortcut: string;
  readonly isCollapsed: boolean;
  readonly count?: number | undefined;
};

// The label stays in the DOM when the rail is collapsed, so the link keeps its name for screen readers and tests.
export const NavLink: FC<NavLinkProps> = ({ to, workspaceId, icon, label, shortcut, isCollapsed, count }) => {
  const hasCount = count !== undefined && count > 0 && !isCollapsed;

  return (
    <Link className={navLinkRecipe({ isCollapsed })} to={to} params={{ workspaceId }} activeOptions={{ exact: to === "/w/$workspaceId" }} title={`${label} (${shortcut})`}>
      <Icon name={icon} />
      <span className={navLabelRecipe({ isCollapsed })}>{label}</span>
      {hasCount ? (
        <span className={navCount} aria-hidden>
          {count}
        </span>
      ) : null}
    </Link>
  );
};
