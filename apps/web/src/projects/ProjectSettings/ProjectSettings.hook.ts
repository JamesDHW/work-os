import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Connection, Project } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { GITHUB_REPOSITORY_SETTING, SLACK_CHANNEL_SETTING, WORKSPACE_DEFAULT_CONNECTION } from "../projects.constants.ts";

export type ProjectSettingsForm = {
  readonly repository: string;
  readonly channel: string;
  readonly environmentId: string;
  /** The chosen connection per kind; the empty string uses the workspace's first. */
  readonly connectionByKind: Readonly<Record<string, string>>;
};

export type ProjectSettingsModel = {
  readonly form: ProjectSettingsForm;
  readonly isBusy: boolean;
  readonly isChanged: boolean;
  readonly handleTextChange: (field: "repository" | "channel" | "environmentId") => (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void;
  readonly handleConnectionChange: (kind: string) => (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleSave: () => void;
};

const toForm = (project: Project, connections: readonly Connection[]): ProjectSettingsForm => ({
  repository: project.settings[GITHUB_REPOSITORY_SETTING] ?? "",
  channel: project.settings[SLACK_CHANNEL_SETTING] ?? "",
  environmentId: project.environmentId,
  connectionByKind: Object.fromEntries(
    connections.filter((connection) => project.connectionIds.includes(connection.id)).map((connection) => [connection.kind, connection.id] as const),
  ),
});

const isSameForm = (left: ProjectSettingsForm, right: ProjectSettingsForm): boolean => JSON.stringify(left) === JSON.stringify(right);

const chosenConnections = (form: ProjectSettingsForm): readonly string[] => Object.values(form.connectionByKind).filter((connectionId) => connectionId !== WORKSPACE_DEFAULT_CONNECTION);

export const useProjectSettings = (workspaceId: string, project: Project, connections: readonly Connection[]): ProjectSettingsModel => {
  const router = useRouter();
  const saved = toForm(project, connections);
  const [form, setForm] = useState(saved);
  const [isBusy, setIsBusy] = useState(false);

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, projectId: project.id } };
    const settings = { [GITHUB_REPOSITORY_SETTING]: form.repository.trim(), [SLACK_CHANNEL_SETTING]: form.channel.trim() };
    const [settingsResult, projectResult] = await Promise.all([
      apiClient.PATCH("/api/w/{workspaceId}/projects/{projectId}/settings", { params, body: { settings } }),
      apiClient.PATCH("/api/w/{workspaceId}/projects/{projectId}", { params, body: { environmentId: form.environmentId, connectionIds: [...chosenConnections(form)] } }),
    ]);
    setIsBusy(false);
    const failure = describeFailure(settingsResult) ?? describeFailure(projectResult);
    showToast(failure === null ? { tone: "success", message: "Saved the project's settings." } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    form,
    isBusy,
    isChanged: !isSameForm(form, saved),
    handleTextChange: (field) => (event) => setForm({ ...form, [field]: event.target.value }),
    handleConnectionChange: (kind) => (event) => setForm({ ...form, connectionByKind: { ...form.connectionByKind, [kind]: event.target.value } }),
    handleSave: () => void save(),
  };
};
