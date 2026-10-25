import { useRouter } from "@tanstack/react-router";
import { useState } from "react";

import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";

export type PackagesSectionModel = {
  readonly busyName: string | null;
  readonly handleUpdate: (name: string) => () => void;
  readonly handleRemove: (name: string) => () => void;
};

export const usePackagesSection = (workspaceId: string): PackagesSectionModel => {
  const router = useRouter();
  const [busyName, setBusyName] = useState<string | null>(null);

  const finish = async (failure: string | null, success: string): Promise<void> => {
    setBusyName(null);
    showToast(failure === null ? { tone: "success", message: success } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  const update = async (name: string): Promise<void> => {
    setBusyName(name);
    const params = { path: { workspaceId, packageName: name } };
    const result = await apiClient.POST("/api/w/{workspaceId}/packages/{packageName}/update", { params });
    await finish(describeFailure(result), `Updated ${name}.`);
  };

  const remove = async (name: string): Promise<void> => {
    setBusyName(name);
    const params = { path: { workspaceId, packageName: name } };
    const result = await apiClient.DELETE("/api/w/{workspaceId}/packages/{packageName}", { params });
    await finish(describeFailure(result), `This workspace no longer extends ${name}.`);
  };

  return {
    busyName,
    handleUpdate: (name) => () => void update(name),
    handleRemove: (name) => () => void remove(name),
  };
};
