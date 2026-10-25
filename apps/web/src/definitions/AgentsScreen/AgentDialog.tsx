import type { FC } from "react";

import type { AgentPreset, Skill } from "#web/api/apiTypes.ts";
import { SubmitForm } from "#web/ui/SubmitForm/SubmitForm.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { Dialog } from "#web/ui/Dialog/Dialog.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { TextArea } from "#web/ui/Field/TextArea.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { AGENT_TIERS, THINKING_LEVELS } from "../definitions.constants.ts";
import { useAgentDialog } from "./AgentDialog.hook.ts";

export type AgentDialogProps = {
  readonly workspaceId: string;
  readonly agent: AgentPreset | null;
  readonly skills: readonly Skill[];
  readonly onOpenChange: (isOpen: boolean) => void;
};

export const AgentDialog: FC<AgentDialogProps> = ({ workspaceId, agent, skills, onOpenChange }) => (
  <Dialog
    title={agent === null ? "" : `Edit ${agent.id}`}
    description="AGENT.md in the workspace package. A preset here overrides a bundled one of the same id."
    isOpen={agent !== null}
    onOpenChange={onOpenChange}
  >
    {agent === null ? null : (
      <AgentForm
        key={agent.id}
        workspaceId={workspaceId}
        agent={agent}
        skills={skills}
        onClose={onOpenChange}
      />
    )}
  </Dialog>
);

type AgentFormProps = {
  readonly workspaceId: string;
  readonly agent: AgentPreset;
  readonly skills: readonly Skill[];
  readonly onClose: (isOpen: false) => void;
};

const AgentForm: FC<AgentFormProps> = ({ workspaceId, agent, skills, onClose }) => {
  const handleSaved = (): void => onClose(false);
  const handleCancel = (): void => onClose(false);
  const model = useAgentDialog(workspaceId, agent, handleSaved);
  const { form } = model;
  const addable = skills.filter((skill) => !form.skills.includes(skill.name));

  return (
    <SubmitForm onSubmit={model.handleSave}>
      <Stack>
        <Field label="Name">
          <TextInput value={form.name} onChange={model.handleTextChange("name")} />
        </Field>
        <Stack direction="row" gap="sm">
          <Field label="Model" hint="An alias (default, fast, capable) or provider/model.">
            <TextInput value={form.model} onChange={model.handleTextChange("model")} />
          </Field>
          <Field label="Tier" hint="Wins over the model when set.">
            <SelectInput value={form.tier} onChange={model.handleTierChange}>
              {AGENT_TIERS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier === "" ? "None" : tier}
                </option>
              ))}
            </SelectInput>
          </Field>
          <Field label="Thinking" hint="How much it reasons before acting.">
            <SelectInput value={form.thinkingLevel} onChange={model.handleThinkingChange}>
              {THINKING_LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </SelectInput>
          </Field>
        </Stack>
        <Stack direction="row" gap="sm">
          {form.skills.map((skill) => (
            <span key={skill}>
              <Chip isMono>{skill}</Chip>
              <Button
                tone="ghost"
                size="small"
                aria-label={`Remove ${skill}`}
                onClick={model.handleSkillRemove(skill)}
              >
                <Icon name="close" size="small" />
              </Button>
            </span>
          ))}
          <SelectInput
            value={model.skillToAdd}
            onChange={model.handleSkillToAddChange}
            aria-label="Skill to add"
          >
            <option value="">Add a skill…</option>
            {addable.map((skill) => (
              <option key={skill.name} value={skill.name}>
                {skill.name}
              </option>
            ))}
          </SelectInput>
          <Button
            size="small"
            disabled={model.skillToAdd.length === 0}
            aria-label="Add skill"
            onClick={model.handleSkillAdd}
          >
            Add
          </Button>
        </Stack>
        <Field label="Instructions" hint="The agent's standing instructions, before the standard's.">
          <TextArea
            isCode
            value={form.instructions}
            onChange={model.handleTextChange("instructions")}
          />
        </Field>
        <Stack direction="row" gap="sm" justify="end">
          <Button onClick={handleCancel}>Cancel</Button>
          <Button tone="primary" type="submit" isBusy={model.isBusy}>
            Save agent
          </Button>
        </Stack>
      </Stack>
    </SubmitForm>
  );
};
