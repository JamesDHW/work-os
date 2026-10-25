import { useState } from "react";

import type { Trigger } from "../../api/apiTypes.ts";
import type { TriggersTab } from "../triggers.constants.ts";

type Editing = { readonly kind: "closed" } | { readonly kind: "new" } | { readonly kind: "edit"; readonly trigger: Trigger };

export type TriggersScreenModel = {
  readonly tab: TriggersTab;
  readonly isDialogOpen: boolean;
  readonly editedTrigger: Trigger | null;
  readonly handleTabSelect: (tab: string) => () => void;
  readonly handleNewClick: () => void;
  readonly handleEdit: (trigger: Trigger) => void;
  readonly handleDialogOpenChange: (isOpen: boolean) => void;
};

export const useTriggersScreen = (): TriggersScreenModel => {
  const [tab, setTab] = useState<TriggersTab>("triggers");
  const [editing, setEditing] = useState<Editing>({ kind: "closed" });

  return {
    tab,
    isDialogOpen: editing.kind !== "closed",
    editedTrigger: editing.kind === "edit" ? editing.trigger : null,
    handleTabSelect: (selected) => () => setTab(selected === "signals" ? "signals" : "triggers"),
    handleNewClick: () => setEditing({ kind: "new" }),
    handleEdit: (trigger) => setEditing({ kind: "edit", trigger }),
    handleDialogOpenChange: (isOpen) => {
      if (!isOpen) {
        setEditing({ kind: "closed" });
      }
    },
  };
};
