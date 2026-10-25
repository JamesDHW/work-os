import { useRouter } from "@tanstack/react-router";
import { useEffect, useState, type ChangeEvent } from "react";

import type { Trigger, TriggerPreview } from "../../api/apiTypes.ts";
import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { toAutonomyLevel } from "../../standards/standardForm.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { PREVIEW_DELAY_MILLISECONDS } from "../triggers.constants.ts";
import { emptyTriggerForm, toTriggerForm, toTriggerWhen, type TriggerForm, type TriggerFormDefaults } from "./triggerForm.ts";

type TextField = "name" | "cron" | "standardId" | "projectId" | "promptTemplate" | "source";

export type TriggerDialogModel = {
  readonly form: TriggerForm;
  readonly preview: TriggerPreview | null;
  readonly isBusy: boolean;
  readonly canSave: boolean;
  readonly handleTextChange: (field: TextField) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => void;
  readonly handleKindSelect: (kind: string) => () => void;
  readonly handleAutonomySelect: (autonomy: string) => () => void;
  readonly handleSignalKindToggle: (signalKind: string) => () => void;
  readonly handleSave: () => void;
  readonly handleCancel: () => void;
};

export type TriggerDialogInput = {
  readonly workspaceId: string;
  readonly trigger: Trigger | null;
  readonly defaults: TriggerFormDefaults;
  readonly onClose: (isOpen: false) => void;
};

type TriggerBody = {
  readonly name: string;
  readonly standardId: string;
  readonly projectId: string;
  readonly autonomy: TriggerForm["autonomy"];
  readonly promptTemplate: string;
  readonly when: ReturnType<typeof toTriggerWhen>;
};

const sendTrigger = async (workspaceId: string, trigger: Trigger | null, body: TriggerBody) => {
  if (trigger === null) return apiClient.POST("/api/w/{workspaceId}/triggers", { params: { path: { workspaceId } }, body: { ...body, isEnabled: true } });

  return apiClient.PATCH("/api/w/{workspaceId}/triggers/{triggerId}", { params: { path: { workspaceId, triggerId: trigger.id } }, body });
};

export const useTriggerDialog = (input: TriggerDialogInput): TriggerDialogModel => {
  const { workspaceId, trigger } = input;
  const router = useRouter();
  const [form, setForm] = useState<TriggerForm>(() => (trigger === null ? emptyTriggerForm(input.defaults) : toTriggerForm(trigger, input.defaults)));
  const [preview, setPreview] = useState<TriggerPreview | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  useEffect(() => {
    const loadPreview = async (): Promise<void> => {
      const body = { name: form.name, when: toTriggerWhen(form), promptTemplate: form.promptTemplate };
      const result = await apiClient.POST("/api/w/{workspaceId}/triggers/preview", { params: { path: { workspaceId } }, body });
      setPreview(result.data ?? null);
    };
    const timeout = setTimeout(() => void loadPreview(), PREVIEW_DELAY_MILLISECONDS);
    return () => clearTimeout(timeout);
  }, [form, workspaceId]);

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const body = { name: form.name.trim(), standardId: form.standardId, projectId: form.projectId, autonomy: form.autonomy, promptTemplate: form.promptTemplate, when: toTriggerWhen(form) };
    const result = await sendTrigger(workspaceId, trigger, body);
    setIsBusy(false);
    const failure = describeFailure(result);
    if (failure !== null) {
      showToast({ tone: "danger", message: failure });
      return;
    }
    showToast({ tone: "success", message: trigger === null ? `Created ${body.name}.` : `Saved ${body.name}.` });
    input.onClose(false);
    await router.invalidate();
  };

  const toggleSignalKind = (signalKind: string): readonly string[] =>
    form.signalKinds.includes(signalKind) ? form.signalKinds.filter((kind) => kind !== signalKind) : [...form.signalKinds, signalKind];
  const hasRequiredFields = [form.name, form.standardId, form.projectId, form.promptTemplate].every((value) => value.trim().length > 0);

  return {
    form,
    preview,
    isBusy,
    canSave: !isBusy && hasRequiredFields && preview?.problem === null,
    handleTextChange: (field) => (event) => setForm({ ...form, [field]: event.target.value }),
    handleKindSelect: (kind) => () => setForm({ ...form, kind: kind === "event" ? "event" : "schedule" }),
    handleAutonomySelect: (autonomy) => () => setForm({ ...form, autonomy: toAutonomyLevel(autonomy) ?? form.autonomy }),
    handleSignalKindToggle: (signalKind) => () => setForm({ ...form, signalKinds: toggleSignalKind(signalKind) }),
    handleSave: () => void save(),
    handleCancel: () => input.onClose(false),
  };
};
