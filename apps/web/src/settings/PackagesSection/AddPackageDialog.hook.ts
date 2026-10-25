import { useRouter } from "@tanstack/react-router";
import { useState, type ChangeEvent } from "react";

import { apiClient } from "../../api/client.ts";
import { describeFailure } from "../../api/describeFailure.ts";
import { showToast } from "../../ui/Toast/toasts.state.ts";
import { PACKAGE_SOURCE_SEGMENTS } from "./packages.constants.ts";

type SourceKind = (typeof PACKAGE_SOURCE_SEGMENTS)[number]["value"];

export type AddPackageDialogModel = {
  readonly isOpen: boolean;
  readonly kind: SourceKind;
  readonly location: string;
  readonly isBusy: boolean;
  readonly failure: string | null;
  readonly handleOpenChange: (isOpen: boolean) => void;
  readonly handleKindSelect: (value: string) => () => void;
  readonly handleLocationChange: (event: ChangeEvent<HTMLInputElement>) => void;
  readonly handleAdd: () => void;
};

const toBody = (kind: SourceKind, location: string) => {
  if (kind === "path") return { kind, path: location };
  return { kind, url: location };
};

export const useAddPackageDialog = (workspaceId: string): AddPackageDialogModel => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [kind, setKind] = useState<SourceKind>("path");
  const [location, setLocation] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  const add = async (): Promise<void> => {
    setIsBusy(true);
    const result = await apiClient.POST("/api/w/{workspaceId}/packages", { params: { path: { workspaceId } }, body: toBody(kind, location.trim()) });
    setIsBusy(false);
    setFailure(describeFailure(result));
    if (result.data === undefined) return;

    showToast({ tone: "success", message: `Added ${result.data.name}; this workspace now extends it.` });
    setIsOpen(false);
    setLocation("");
    await router.invalidate();
  };

  return {
    isOpen,
    kind,
    location,
    isBusy,
    failure,
    handleOpenChange: (nextIsOpen) => {
      setIsOpen(nextIsOpen);
      setFailure(null);
    },
    handleKindSelect: (value) => () => setKind(PACKAGE_SOURCE_SEGMENTS.find((segment) => segment.value === value)?.value ?? kind),
    handleLocationChange: (event) => setLocation(event.target.value),
    handleAdd: () => void add(),
  };
};
