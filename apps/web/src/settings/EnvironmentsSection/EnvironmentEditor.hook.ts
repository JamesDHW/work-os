import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Environment } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { formatDevcontainer, parseDevcontainer, readEgress, readGroups, readInspectTls, readTests, withWorkOs, type DevcontainerJson } from "./devcontainerJson.ts";
import { GROUP_PREFIX } from "./environments.constants.ts";
import { evaluateTests, type HostGroupMap, type PolicyTest, type PolicyTestResult } from "./networkPolicy.ts";

export type EnvironmentEditorModel = {
  readonly text: string;
  /** null while the text is not a JSON object; the lists and switch are then read-only. */
  readonly devcontainer: DevcontainerJson | null;
  readonly egress: readonly string[];
  /** The workspace's groups with the environment's own over them (D77). */
  readonly groups: HostGroupMap;
  readonly inspectTls: boolean;
  readonly tests: readonly PolicyTest[];
  /** Evaluated as the text changes, against the expanded allowlist. */
  readonly testResults: readonly PolicyTestResult[];
  readonly hostToAdd: string;
  readonly testHost: string;
  readonly testExpect: PolicyTest["expect"];
  readonly isBusy: boolean;
  readonly handleTextChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleHostToAddChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleHostAdd: () => void;
  readonly handleGroupAdd: (name: string) => () => void;
  readonly handleHostRemove: (host: string) => () => void;
  readonly handleInspectToggle: () => void;
  readonly handleTestHostChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleTestExpectChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleTestAdd: () => void;
  readonly handleTestRemove: (test: PolicyTest) => () => void;
  readonly handleSave: () => void;
  /** Adds a host from the request log to the allowlist and saves straight away. */
  readonly handleAllowHere: (host: string) => () => void;
};

export const useEnvironmentEditor = (workspaceId: string, environment: Environment, workspaceGroups: HostGroupMap): EnvironmentEditorModel => {
  const router = useRouter();
  const [text, setText] = useState(() => formatDevcontainer(environment.devcontainer));
  const [hostToAdd, setHostToAdd] = useState("");
  const [testHost, setTestHost] = useState("");
  const [testExpect, setTestExpect] = useState<PolicyTest["expect"]>("allow");
  const [isBusy, setIsBusy] = useState(false);
  const devcontainer = parseDevcontainer(text);
  const egress = devcontainer === null ? environment.egress : readEgress(devcontainer);
  const tests = devcontainer === null ? environment.tests : readTests(devcontainer);
  const groups = { ...workspaceGroups, ...(devcontainer === null ? environment.groups : readGroups(devcontainer)) };

  const changeWorkOs = (fields: DevcontainerJson): void => {
    if (devcontainer === null) return;
    setText(formatDevcontainer(withWorkOs(devcontainer, fields)));
  };
  const addEntry = (entry: string): void => changeWorkOs({ egress: [...egress.filter((existing) => existing !== entry), entry] });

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
    groups,
    inspectTls: devcontainer === null ? environment.inspectTls : readInspectTls(devcontainer),
    tests,
    testResults: evaluateTests(tests, egress, groups),
    hostToAdd,
    testHost,
    testExpect,
    isBusy,
    handleTextChange: (event) => setText(event.target.value),
    handleHostToAddChange: (event) => setHostToAdd(event.target.value),
    handleHostAdd: () => {
      const host = hostToAdd.trim();
      if (host.length === 0) return;
      addEntry(host);
      setHostToAdd("");
    },
    handleGroupAdd: (name) => () => addEntry(`${GROUP_PREFIX}${name}`),
    handleHostRemove: (host) => () => changeWorkOs({ egress: egress.filter((existing) => existing !== host) }),
    handleInspectToggle: () => changeWorkOs({ inspectTls: devcontainer === null ? false : !readInspectTls(devcontainer) }),
    handleTestHostChange: (event) => setTestHost(event.target.value),
    handleTestExpectChange: (event) => setTestExpect(event.target.value === "block" ? "block" : "allow"),
    handleTestAdd: () => {
      const host = testHost.trim();
      if (host.length === 0) return;
      changeWorkOs({ tests: [...tests.filter((test) => test.host !== host), { host, expect: testExpect }] });
      setTestHost("");
    },
    handleTestRemove: (removed) => () => changeWorkOs({ tests: tests.filter((test) => test !== removed) }),
    handleSave: () => {
      if (devcontainer === null) return;
      void save(devcontainer);
    },
    handleAllowHere: (host) => () => {
      if (devcontainer === null) return;
      const changed = withWorkOs(devcontainer, { egress: [...egress.filter((existing) => existing !== host), host] });
      setText(formatDevcontainer(changed));
      void save(changed);
    },
  };
};
