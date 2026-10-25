import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Environment } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { formatDevcontainer, parseDevcontainer, readEgress, readInspectTls, withWorkOs, type DevcontainerJson } from "./devcontainerJson.ts";

export type EnvironmentEditorModel = {
  readonly text: string;
  /** null while the text is not a JSON object; the list and switch are then read-only. */
  readonly devcontainer: DevcontainerJson | null;
  readonly egress: readonly string[];
  readonly inspectTls: boolean;
  readonly hostToAdd: string;
  readonly isBusy: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleHostToAddChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleHostAdd: () => void;
  readonly handleHostRemove: (host: string) => () => void;
  readonly handleInspectToggle: () => void;
  readonly handleSave: () => void;
};

export const useEnvironmentEditor = (workspaceId: string, environment: Environment): EnvironmentEditorModel => {
  const router = useRouter();
  const [text, setText] = useState(() => formatDevcontainer(environment.devcontainer));
  const [hostToAdd, setHostToAdd] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const devcontainer = parseDevcontainer(text);
  const egress = devcontainer === null ? environment.egress : readEgress(devcontainer);

  const changeWorkOs = (fields: DevcontainerJson): void => {
    if (devcontainer === null) return;
    setText(formatDevcontainer(withWorkOs(devcontainer, fields)));
  };

  const save = async (saved: DevcontainerJson): Promise<void> => {
    setIsBusy(true);
    const params = { path: { workspaceId, environmentId: environment.id } };
    const result = await apiClient.PUT("/api/w/{workspaceId}/environments/{environmentId}", { params, body: { devcontainer: { ...saved } } });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Saved environments/${environment.id}/devcontainer.json.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  return {
    text,
    devcontainer,
    egress,
    inspectTls: devcontainer === null ? environment.inspectTls : readInspectTls(devcontainer),
    hostToAdd,
    isBusy,
    handleTextChange: (event) => setText(event.target.value),
    handleHostToAddChange: (event) => setHostToAdd(event.target.value),
    handleHostAdd: () => {
      const host = hostToAdd.trim();
      if (host.length === 0) return;
      changeWorkOs({ egress: [...egress.filter((existing) => existing !== host), host] });
      setHostToAdd("");
    },
    handleHostRemove: (host) => () => changeWorkOs({ egress: egress.filter((existing) => existing !== host) }),
    handleInspectToggle: () => changeWorkOs({ inspectTls: devcontainer === null ? false : !readInspectTls(devcontainer) }),
    handleSave: () => {
      if (devcontainer === null) return;
      void save(devcontainer);
    },
  };
};
