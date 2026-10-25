import type { FC } from "react";

import type { SignalFilter } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { FieldGroup } from "../../ui/Field/FieldGroup.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { FILTER_FIELD_OPTIONS, FILTER_HINT, FILTER_OPERATOR_OPTIONS } from "../triggers.constants.ts";
import { filterRow } from "./TriggerDialog.css.ts";
import type { TriggerDialogModel } from "./TriggerDialog.hook.ts";

export type SignalFilterRowsProps = {
  readonly model: TriggerDialogModel;
};

/** The event trigger's filters, one row each: field, operator, value. */
export const SignalFilterRows: FC<SignalFilterRowsProps> = ({ model }) => (
  <FieldGroup label="Only when" hint={FILTER_HINT}>
    {model.form.filters.map((filter, index) => (
      <FilterRow key={`${String(index)}-${filter.field}`} filter={filter} index={index} model={model} />
    ))}
    <div>
      <Button size="small" onClick={model.handleFilterAdd}>
        <Icon name="plus" />
        Add filter
      </Button>
    </div>
  </FieldGroup>
);

type FilterRowProps = {
  readonly filter: SignalFilter;
  readonly index: number;
  readonly model: TriggerDialogModel;
};

const FilterRow: FC<FilterRowProps> = ({ filter, index, model }) => (
  <div className={filterRow} aria-label={`Filter ${String(index + 1)}`}>
    <SelectInput aria-label="Field" value={filter.field} onChange={model.handleFilterChange(index, "field")}>
      {FILTER_FIELD_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </SelectInput>
    <SelectInput aria-label="Operator" value={filter.operator} onChange={model.handleFilterChange(index, "operator")}>
      {FILTER_OPERATOR_OPTIONS.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </SelectInput>
    <TextInput aria-label="Value" value={filter.value} onChange={model.handleFilterChange(index, "value")} placeholder="james/app" />
    <Button size="icon" tone="ghost" aria-label="Remove filter" onClick={model.handleFilterRemove(index)}>
      <Icon name="trash" />
    </Button>
  </div>
);
