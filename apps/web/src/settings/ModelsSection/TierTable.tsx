import type { FC } from "react";

import type { ModelSummary, ModelTierSetting } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { StatusBadge } from "../../ui/StatusBadge/StatusBadge.tsx";
import { Table } from "../../ui/Table/Table.tsx";
import { TableCell } from "../../ui/Table/TableCell.tsx";
import { TableRow } from "../../ui/Table/TableRow.tsx";
import { TIER_DESCRIPTIONS, TIER_TABLE_COLUMNS } from "./models.constants.ts";
import { tierSelect } from "./TierTable.css.ts";
import { useTierTable } from "./TierTable.hook.ts";

export type TierTableProps = {
  readonly workspaceId: string;
  readonly tiers: readonly ModelTierSetting[];
  readonly models: readonly ModelSummary[];
};

const describeStatus = (setting: ModelTierSetting): { readonly tone: "success" | "warning" | "neutral"; readonly label: string } => {
  if (setting.effectiveModel === null) return { tone: "warning", label: "Not set" };
  if (!setting.isAvailable) return { tone: "warning", label: "Not served" };

  return setting.model === null ? { tone: "neutral", label: "Uses default" } : { tone: "success", label: "Set" };
};

const describeUnlisted = (selected: string): string => (selected.length === 0 ? "Choose a model" : `${selected} (not served)`);

/** D59: agents and standards name a tier; this decides which model each tier is. */
export const TierTable: FC<TierTableProps> = ({ workspaceId, tiers, models }) => {
  const model = useTierTable(workspaceId);
  return (
    <Table label="Model tiers" columns={TIER_TABLE_COLUMNS}>
      {tiers.map((setting) => {
        const selected = model.selectedFor(setting);
        const isListed = models.some((candidate) => candidate.reference === selected);
        const status = describeStatus(setting);
        return (
          <TableRow key={setting.tier}>
            <TableCell kind="primary" title={TIER_DESCRIPTIONS[setting.tier]}>
              {setting.tier}
            </TableCell>
            <TableCell kind="text">
              <div className={tierSelect}>
                <SelectInput aria-label={`${setting.tier} model`} value={selected} onChange={model.handleModelChange(setting.tier)} disabled={models.length === 0}>
                {isListed ? null : <option value={selected}>{describeUnlisted(selected)}</option>}
                {models.map((candidate) => (
                  <option key={candidate.reference} value={candidate.reference}>
                    {candidate.reference}
                  </option>
                ))}
                </SelectInput>
              </div>
            </TableCell>
            <TableCell kind="shrink">
              <StatusBadge tone={status.tone} label={status.label} />
            </TableCell>
            <TableCell kind="shrink">
              <Button size="small" isBusy={model.busyTier === setting.tier} disabled={selected === (setting.model ?? "")} onClick={model.handleSaveClick(setting.tier)}>
                Save
              </Button>
            </TableCell>
          </TableRow>
        );
      })}
    </Table>
  );
};
