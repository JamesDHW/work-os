import type { FC } from "react";

import type { ConversationSettings, ModelSummary } from "#web/api/apiTypes.ts";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { groupModels } from "./groupModels.ts";
import { picker } from "./SettingsPicker.css.ts";
import { useSettingsPicker, type SettingsTarget } from "./SettingsPicker.hook.ts";
import { AGENT_OWN_VALUE, EFFORT_OPTIONS } from "./settingsPicker.constants.ts";

export type SettingsPickerProps = {
  readonly target: SettingsTarget;
  readonly settings: ConversationSettings;
  readonly models: readonly ModelSummary[];
};

/** The composer's Model and Effort (D78), for this conversation only; "the agent's own" follows the agent's preset. */
export const SettingsPicker: FC<SettingsPickerProps> = ({ target, settings, models }) => {
  const model = useSettingsPicker(target, settings);
  const ownModel = settings.defaultModel ?? "unknown";
  const ownEffort = settings.defaultThinkingLevel ?? "unknown";

  return (
    <div className={picker}>
      <SelectInput isCompact aria-label="Model" value={settings.model ?? AGENT_OWN_VALUE} onChange={model.handleModelChange} disabled={model.isBusy}>
        <option value={AGENT_OWN_VALUE}>{`Agent's model (${ownModel})`}</option>
        {groupModels(models).map((group) => (
          <optgroup key={group.providerId} label={group.providerId}>
            {group.models.map((entry) => (
              <option key={entry.reference} value={entry.reference}>
                {entry.name}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectInput>
      <SelectInput isCompact aria-label="Effort" value={settings.effort ?? AGENT_OWN_VALUE} onChange={model.handleEffortChange} disabled={model.isBusy}>
        <option value={AGENT_OWN_VALUE}>{`Agent's effort (${ownEffort})`}</option>
        {EFFORT_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </SelectInput>
    </div>
  );
};
