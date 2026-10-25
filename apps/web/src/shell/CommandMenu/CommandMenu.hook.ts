import { useNavigate } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Project, Standard } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import type { PaletteItem } from "../../ui/CommandPalette/PaletteItem.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { NAVIGATION_GROUPS } from "../shell.constants.ts";

export type CommandMenuModel = {
  readonly query: string;
  readonly commands: readonly PaletteItem[];
  readonly handleQueryChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleSelect: (command: PaletteItem) => void;
  readonly handleOpenChange: (isOpen: boolean) => void;
};

export type CommandMenuInput = {
  readonly workspaceId: string;
  readonly standards: readonly Standard[];
  readonly projects: readonly Project[];
  readonly onOpenChange: (isOpen: boolean) => void;
};

type Action = () => Promise<void>;

export const useCommandMenu = (input: CommandMenuInput): CommandMenuModel => {
  const { workspaceId } = input;
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const goToCommands = NAVIGATION_GROUPS.flatMap((group) => group.links).map((link) => ({
    command: { id: `go:${link.to}`, group: "Go to", label: link.label, hint: link.shortcut, icon: link.icon },
    action: async () => navigate({ to: link.to, params: { workspaceId } }),
  }));
  const runCommands = input.standards.map((standard) => ({
    command: { id: `run:${standard.id}`, group: "Start a run", label: `Run ${standard.id}`, hint: standard.describes, icon: "play" as const, keywords: `start play ${standard.describes}` },
    action: async () => navigate({ to: "/w/$workspaceId/runs", params: { workspaceId }, search: { start: standard.id } }),
  }));
  const standardCommands = input.standards.map((standard) => ({
    command: { id: `standard:${standard.id}`, group: "Standards", label: standard.id, hint: "Open standard", icon: "standard" as const, keywords: `open edit ${standard.describes}` },
    action: async () => navigate({ to: "/w/$workspaceId/standards/$standardId", params: { workspaceId, standardId: standard.id } }),
  }));
  const projectCommands = input.projects.map((project) => ({
    command: { id: `project:${project.id}`, group: "Projects", label: project.name, hint: project.location.path, icon: "folder" as const },
    action: async () => navigate({ to: "/w/$workspaceId/p/$projectId", params: { workspaceId, projectId: project.id } }),
  }));
  const askText = query.trim();
  const askCommands = askText.length === 0 ? [] : [{
    command: { id: "ask", group: "Ask", label: `Ask the Home agent: "${askText}"`, icon: "agent" as const, isPinned: true },
    action: async () => {
      const sent = await apiClient.POST("/api/w/{workspaceId}/home/messages", { params: { path: { workspaceId } }, body: { text: askText } });
      const failure = describeFailure(sent);
      if (failure !== null) {
        showToast({ tone: "danger", message: failure });
        return;
      }
      await navigate({ to: "/w/$workspaceId", params: { workspaceId } });
    },
  }];
  const entries = [...goToCommands, ...runCommands, ...standardCommands, ...projectCommands, ...askCommands];
  const actions = new Map<string, Action>(entries.map((entry) => [entry.command.id, entry.action]));

  const handleOpenChange = (isOpen: boolean): void => {
    setQuery("");
    input.onOpenChange(isOpen);
  };

  const handleSelect = (command: PaletteItem): void => {
    handleOpenChange(false);
    void actions.get(command.id)?.();
  };

  return { query, commands: entries.map((entry) => entry.command), handleQueryChange: (event) => setQuery(event.target.value), handleSelect, handleOpenChange };
};
