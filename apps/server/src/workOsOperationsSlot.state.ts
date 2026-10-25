import type { WorkOsOperations } from "@work-os/core/home/WorkOsOperations";

export type WorkOsOperationsSlot = {
  readonly read: () => WorkOsOperations | null;
  readonly provide: (operations: WorkOsOperations) => undefined;
};

// The capability registry is built before runs can start, but work-os's own capabilities start runs; the slot is
// provided once the run operations exist, before the server listens.
export const createWorkOsOperationsSlot = (): WorkOsOperationsSlot => {
  const filled = new Map<"operations", WorkOsOperations>();
  return {
    read: () => filled.get("operations") ?? null,
    provide: (operations) => {
      filled.set("operations", operations);
      return undefined;
    },
  };
};
