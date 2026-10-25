import { useState, type ChangeEvent } from "react";

import type { RunSummary } from "#web/api/apiTypes.ts";
import { filterRuns, type RunFilters } from "../filterRuns.ts";
import { NO_RUN_FILTERS, RUN_STATUS_FILTERS, TRIGGER_FILTERS } from "../runs.constants.ts";

type FilterControl = HTMLInputElement | HTMLSelectElement;

export type RunsScreenModel = {
  readonly filters: RunFilters;
  readonly visibleRuns: readonly RunSummary[];
  readonly handleFilterChange: (field: keyof RunFilters) => (event: ChangeEvent<FilterControl>) => void;
};

/** The project filter starts at the project scope (D75); the screen is remounted when the scope changes. */
export const useRunsScreen = (runs: readonly RunSummary[], scopeProjectId: string | null): RunsScreenModel => {
  const [filters, setFilters] = useState<RunFilters>(() => ({ ...NO_RUN_FILTERS, projectId: scopeProjectId ?? "" }));

  const handleFilterChange = (field: keyof RunFilters) => (event: ChangeEvent<FilterControl>): void => {
    const { value } = event.target;
    setFilters((previous) => ({ ...previous, ...toFilterChange(field, value) }));
  };

  return { filters, visibleRuns: filterRuns(runs, filters), handleFilterChange };
};

const toFilterChange = (field: keyof RunFilters, value: string): Partial<RunFilters> => {
  switch (field) {
    case "status":
      return { status: RUN_STATUS_FILTERS.find((option) => option.value === value)?.value ?? "all" };
    case "trigger":
      return { trigger: TRIGGER_FILTERS.find((option) => option.value === value)?.value ?? "all" };
    case "query":
    case "standardId":
    case "projectId":
      return { [field]: value };
    default:
      return field satisfies never;
  }
};
