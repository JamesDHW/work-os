import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import type { Project } from "#web/api/apiTypes.ts";
import { apiClient } from "#web/api/client.ts";
import { describeFailure } from "#web/api/describeFailure.ts";
import { showToast } from "#web/ui/Toast/toasts.state.ts";
import { toBinding, toBindingForm, type BindingForm } from "./bindingForm.ts";

type BindingField = "checks" | "egress" | "criteria";

export type ProjectBindingsModel = {
  readonly forms: readonly BindingForm[];
  readonly standardToAdd: string;
  readonly isBusy: boolean;
  readonly isChanged: boolean;
  readonly handleStandardToAddChange: (event: ChangeEvent<HTMLSelectElement>) => void;
  readonly handleAdd: () => void;
  readonly handleRemove: (standardId: string) => () => void;
  readonly handleFieldChange: (standardId: string, field: BindingField) => (event: ChangeEvent<HTMLTextAreaElement>) => void;
  readonly handleSave: () => void;
};

/** D73: the project's bindings and their local parameters, saved together as the project's `standards:` in PROJECT.md. */
export const useProjectBindings = (workspaceId: string, project: Project): ProjectBindingsModel => {
  const router = useRouter();
  const saved = project.standards.map(toBindingForm);
  const [forms, setForms] = useState<readonly BindingForm[]>(saved);
  const [standardToAdd, setStandardToAdd] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const environmentOf = (standardId: string): string | null => project.standards.find((binding) => binding.standardId === standardId)?.environmentId ?? null;

  const save = async (): Promise<void> => {
    setIsBusy(true);
    const standards = forms.map((form) => toBinding(form, environmentOf(form.standardId)));
    const result = await apiClient.PATCH("/api/w/{workspaceId}/projects/{projectId}", { params: { path: { workspaceId, projectId: project.id } }, body: { standards } });
    setIsBusy(false);
    const failure = describeFailure(result);
    showToast(failure === null ? { tone: "success", message: `Saved the standards ${project.name} binds.` } : { tone: "danger", message: failure });
    await router.invalidate();
  };

  const add = (): void => {
    if (standardToAdd.length === 0) return;
    setForms((previous) => [...previous, { standardId: standardToAdd, checks: "", egress: "", criteria: "" }]);
    setStandardToAdd("");
  };

  return {
    forms,
    standardToAdd,
    isBusy,
    isChanged: JSON.stringify(forms) !== JSON.stringify(saved),
    handleStandardToAddChange: (event) => setStandardToAdd(event.target.value),
    handleAdd: add,
    handleRemove: (standardId) => () => setForms((previous) => previous.filter((form) => form.standardId !== standardId)),
    handleFieldChange: (standardId, field) => (event) => {
      const { value } = event.target;
      setForms((previous) => previous.map((form) => (form.standardId === standardId ? { ...form, [field]: value } : form)));
    },
    handleSave: () => void save(),
  };
};
