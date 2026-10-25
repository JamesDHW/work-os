import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import type { PushDevice } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { captureFailure } from "../../api/captureFailure.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { enablePushNotifications } from "./enablePushNotifications.ts";
import { DEVICE_STATE_TEXT } from "./notifications.constants.ts";
import { readThisDevice, type ThisDevice } from "./readThisDevice.ts";

export type NotificationsSectionModel = {
  readonly thisDevice: ThisDevice | null;
  readonly stateText: string;
  readonly isSubscribedHere: boolean;
  readonly errorMessage: string | null;
  readonly isBusy: boolean;
  readonly handleEnableClick: () => void;
  readonly handleTestClick: () => void;
  readonly handleRemove: (endpoint: string) => () => void;
};

const describeState = (thisDevice: ThisDevice | null, isSubscribedHere: boolean): string => {
  if (thisDevice === null) return "";
  switch (thisDevice.permission) {
    case "unsupported":
      return DEVICE_STATE_TEXT.unsupported;
    case "denied":
      return DEVICE_STATE_TEXT.denied;
    case "default":
    case "granted":
      return isSubscribedHere ? DEVICE_STATE_TEXT.on : DEVICE_STATE_TEXT.off;
  }
};

const describeTest = (result: { readonly sentCount: number; readonly expiredCount: number; readonly failures: readonly string[] }): string => {
  const expired = result.expiredCount === 0 ? "" : ` ${String(result.expiredCount)} expired and were removed.`;
  const failed = result.failures.length === 0 ? "" : ` ${String(result.failures.length)} failed: ${result.failures.join("; ")}`;
  return `Sent to ${String(result.sentCount)} devices.${expired}${failed}`;
};

export const useNotificationsSection = (workspaceId: string, devices: readonly PushDevice[]): NotificationsSectionModel => {
  const router = useRouter();
  const [thisDevice, setThisDevice] = useState<ThisDevice | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const isSubscribedHere = devices.some((device) => device.endpoint === thisDevice?.endpoint);

  const refresh = async (): Promise<void> => {
    setThisDevice(await readThisDevice());
    await router.invalidate();
  };

  useEffect(() => {
    const read = async (): Promise<void> => setThisDevice(await readThisDevice());
    void read();
  }, []);

  const enable = async (): Promise<void> => {
    setIsBusy(true);
    const failure = await captureFailure(enablePushNotifications);
    setIsBusy(false);
    setErrorMessage(failure);
    await refresh();
  };

  const test = async (): Promise<void> => {
    setIsBusy(true);
    const result = await apiClient.POST("/api/push/test", { body: { url: `/w/${workspaceId}/inbox` } });
    setIsBusy(false);
    if (result.data === undefined) {
      setErrorMessage(describeFailure(result));
      return;
    }
    showToast({ tone: result.data.failures.length === 0 ? "success" : "danger", message: describeTest(result.data) });
  };

  const remove = async (endpoint: string): Promise<void> => {
    const result = await apiClient.DELETE("/api/push/subscriptions", { body: { endpoint } });
    setErrorMessage(describeFailure(result));
    await refresh();
  };

  return {
    thisDevice,
    stateText: describeState(thisDevice, isSubscribedHere),
    isSubscribedHere,
    errorMessage,
    isBusy,
    handleEnableClick: () => void enable(),
    handleTestClick: () => void test(),
    handleRemove: (endpoint) => () => void remove(endpoint),
  };
};
