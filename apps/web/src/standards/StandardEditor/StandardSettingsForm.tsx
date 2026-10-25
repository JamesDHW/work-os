import type { FC } from "react";

import type { AgentPreset, Capability } from "../../api/apiTypes.ts";
import { Button } from "../../ui/Button/Button.tsx";
import { Card } from "../../ui/Card/Card.tsx";
import { Chip } from "../../ui/Chip/Chip.tsx";
import { Field } from "../../ui/Field/Field.tsx";
import { SelectInput } from "../../ui/Field/SelectInput.tsx";
import { TextArea } from "../../ui/Field/TextArea.tsx";
import { TextInput } from "../../ui/Field/TextInput.tsx";
import { Icon } from "../../ui/Icon/Icon.tsx";
import { SectionLabel } from "../../ui/SectionLabel/SectionLabel.tsx";
import { SegmentedControl } from "../../ui/SegmentedControl/SegmentedControl.tsx";
import { AUTONOMY_SEGMENTS, MODEL_TIERS, REVIEW_MODE_LABELS, REVIEW_MODES } from "../standards.constants.ts";
import { autonomyExplanation, capabilityRow } from "./StandardEditor.css.ts";
import type { StandardEditorModel } from "./StandardEditor.hook.ts";

export type StandardSettingsFormProps = {
  readonly model: StandardEditorModel;
  readonly agents: readonly AgentPreset[];
  readonly capabilities: readonly Capability[];
};

export const StandardSettingsForm: FC<StandardSettingsFormProps> = ({ model, agents, capabilities }) => {
  const { form } = model;
  const autonomy = AUTONOMY_SEGMENTS.find((segment) => segment.value === form.autonomy);
  const addable = capabilities.filter((capability) => !form.capabilities.includes(capability.id));

  return (
    <>
      <Card>
        <SectionLabel>Autonomy</SectionLabel>
        <SegmentedControl label="Autonomy" segments={AUTONOMY_SEGMENTS} value={form.autonomy} onSelect={model.handleAutonomySelect} />
        <p className={autonomyExplanation}>{autonomy?.explanation}</p>
      </Card>
      <Card>
        <SectionLabel>What it is</SectionLabel>
        <Field label="Describes">
          <TextInput value={form.describes} onChange={model.handleTextChange("describes")} />
        </Field>
        <Field label="Consumer" hint="Who uses the result.">
          <TextInput value={form.consumer} onChange={model.handleTextChange("consumer")} />
        </Field>
        <Field label="Prompt hint" hint="Shown when someone starts a run.">
          <TextInput value={form.inputHint} onChange={model.handleTextChange("inputHint")} />
        </Field>
      </Card>
      <Card>
        <SectionLabel>Who does it</SectionLabel>
        <Field label="Agent">
          <SelectInput value={form.agentId} onChange={model.handleTextChange("agentId")}>
            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Skills" hint="Comma separated skill ids.">
          <TextInput value={form.skills} onChange={model.handleTextChange("skills")} />
        </Field>
        <Field label="Model tier" hint="Fast, default or capable; Settings → Models says which model each is.">
          <SelectInput value={form.tier} onChange={model.handleTextChange("tier")}>
            <option value="">The agent's tier</option>
            {MODEL_TIERS.map((tier) => (
              <option key={tier} value={tier}>
                {tier}
              </option>
            ))}
          </SelectInput>
        </Field>
        <Field label="Review">
          <SelectInput value={form.review} onChange={model.handleReviewChange}>
            {REVIEW_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {REVIEW_MODE_LABELS[mode]}
              </option>
            ))}
          </SelectInput>
        </Field>
      </Card>
      <Card>
        <SectionLabel count={form.capabilities.length}>What it may touch</SectionLabel>
        <div className={capabilityRow}>
          {form.capabilities.map((capabilityId) => (
            <span key={capabilityId} className={capabilityRow}>
              <Chip isMono>{capabilityId}</Chip>
              <Button tone="ghost" size="small" aria-label={`Remove ${capabilityId}`} onClick={model.handleCapabilityRemove(capabilityId)}>
                <Icon name="close" size="small" />
              </Button>
            </span>
          ))}
        </div>
        <div className={capabilityRow}>
          <SelectInput value={model.capabilityToAdd} onChange={model.handleCapabilityToAddChange} aria-label="Capability to add">
            <option value="">Add a capability…</option>
            {addable.map((capability) => (
              <option key={capability.id} value={capability.id}>
                {capability.id} ({capability.effect})
              </option>
            ))}
          </SelectInput>
          <Button size="small" disabled={model.capabilityToAdd.length === 0} onClick={model.handleCapabilityAddClick}>
            Add
          </Button>
        </div>
        <Field label="Network access" hint="One host per line, in addition to the environment's.">
          <TextArea isCode value={form.egress} onChange={model.handleTextChange("egress")} />
        </Field>
        <Field label="Checks" hint="One per line, as name: command. They run in the container before review.">
          <TextArea isCode value={form.checks} onChange={model.handleTextChange("checks")} />
        </Field>
      </Card>
    </>
  );
};
