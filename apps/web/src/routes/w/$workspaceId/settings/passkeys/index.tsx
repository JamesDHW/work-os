import { createFileRoute } from "@tanstack/react-router";
import type { FC } from "react";

import { PasskeysSection } from "#web/identity/PasskeysSection/PasskeysSection.tsx";
import { SettingsSection } from "#web/settings/SettingsSection/SettingsSection.tsx";

const PasskeysRoute: FC = () => (
  <SettingsSection title="Passkeys" description="Add a passkey on each device you use, such as your phone, so you can sign in there.">
    <PasskeysSection />
  </SettingsSection>
);

export const Route = createFileRoute("/w/$workspaceId/settings/passkeys/")({ component: PasskeysRoute });
