import type { FC } from "react";

import { SubmitForm } from "#web/ui/SubmitForm/SubmitForm.tsx";
import { Button } from "#web/ui/Button/Button.tsx";
import { ErrorNotice } from "#web/ui/ErrorNotice/ErrorNotice.tsx";
import { Field } from "#web/ui/Field/Field.tsx";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { Stack } from "#web/ui/Stack/Stack.tsx";
import { PROVIDER_KIND_LABELS, PROVIDER_KINDS, PROVIDER_URL_PLACEHOLDERS } from "../models.constants.ts";
import type { ProviderFormModel } from "./ProviderForm.hook.ts";

export type ProviderFormProps = {
  readonly model: ProviderFormModel;
};

export const ProviderForm: FC<ProviderFormProps> = ({ model }) => (
  <SubmitForm onSubmit={model.handleSaveProviderClick}>
    <Stack>
      <Field label="Kind">
        <SelectInput value={model.kind} onChange={model.handleKindChange}>
          {PROVIDER_KINDS.map((kind) => (
            <option key={kind} value={kind}>
              {PROVIDER_KIND_LABELS[kind]}
            </option>
          ))}
        </SelectInput>
      </Field>
      {model.needsId ? (
        <Field label="Provider id" hint="Lowercase letters, digits and hyphens; the first half of model references such as gateway/gpt-5.">
          <TextInput value={model.providerId} onChange={model.handleProviderIdChange} placeholder="gateway" />
        </Field>
      ) : null}
      <Field label="Name" hint="Shown in lists; defaults to the id.">
        <TextInput value={model.name} onChange={model.handleNameChange} />
      </Field>
      {model.needsUrl ? (
        <Field label="Base URL">
          <TextInput value={model.baseUrl} onChange={model.handleBaseUrlChange} placeholder={PROVIDER_URL_PLACEHOLDERS[model.kind]} />
        </Field>
      ) : null}
      <Field label="API key" hint={model.kind === "lmStudio" ? "Leave empty for a local server." : "Leave empty to keep the saved key."}>
        <TextInput type="password" value={model.apiKey} onChange={model.handleApiKeyChange} autoComplete="off" />
      </Field>
      <ErrorNotice message={model.errorMessage} />
      <Stack direction="row" gap="sm" justify="end">
        <Button tone="primary" type="submit" disabled={!model.canSaveProvider}>
          Save provider
        </Button>
      </Stack>
    </Stack>
  </SubmitForm>
);
