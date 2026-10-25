import type { FC } from "react";

import type { Project, Standard } from "../../api/apiTypes.ts";
import { CommandPalette } from "../../ui/CommandPalette/CommandPalette.tsx";
import { useCommandMenu } from "./CommandMenu.hook.ts";

export type CommandMenuProps = {
  readonly workspaceId: string;
  readonly isOpen: boolean;
  readonly onOpenChange: (isOpen: boolean) => void;
  readonly standards: readonly Standard[];
  readonly projects: readonly Project[];
};

export const CommandMenu: FC<CommandMenuProps> = ({ workspaceId, isOpen, onOpenChange, standards, projects }) => {
  const model = useCommandMenu({ workspaceId, standards, projects, onOpenChange });

  return <CommandPalette isOpen={isOpen} onOpenChange={model.handleOpenChange} query={model.query} onQueryChange={model.handleQueryChange} items={model.commands} onSelect={model.handleSelect} />;
};
