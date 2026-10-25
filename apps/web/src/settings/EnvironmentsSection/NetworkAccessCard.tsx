import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { Switch } from "#web/ui/Switch/Switch.tsx";
import type { EnvironmentEditorModel } from "./EnvironmentEditor.hook.ts";
import { entryDetail, entryRow, hostList, hostRow, inputRow, switchRow } from "./EnvironmentsSection.css.ts";
import { GROUP_PREFIX } from "./environments.constants.ts";
import { expandEntry, isGroupEntry } from "./networkPolicy.ts";

export type NetworkAccessCardProps = {
  readonly model: EnvironmentEditorModel;
};

/** The allowlist as hosts and groups (D77), each group with what it expands to, and HTTPS inspection (D69). */
export const NetworkAccessCard: FC<NetworkAccessCardProps> = ({ model }) => {
  const isInvalid = model.devcontainer === null;
  const addableGroups = Object.keys(model.groups).filter((name) => !model.egress.includes(`${GROUP_PREFIX}${name}`));

  return (
    <Card>
      <SectionLabel count={model.egress.length}>Network access</SectionLabel>
      <MutedText>Hosts and host groups a run's container may reach through the egress gateway, besides each standard's own. Everything else is blocked. Model calls run on the server and are never affected.</MutedText>
      {model.egress.length === 0 ? <EmptyState>No hosts. Runs in this environment reach nothing outside.</EmptyState> : null}
      <ul className={hostList} aria-label="Allowed hosts">
        {model.egress.map((entry) => (
          <li key={entry} className={entryRow}>
            <code>{entry}</code>
            <span className={entryDetail}>{isGroupEntry(entry) ? <GroupExpansion hosts={expandEntry(entry, model.groups)} /> : null}</span>
            <Button tone="ghost" size="small" aria-label={`Remove ${entry}`} disabled={isInvalid} onClick={model.handleHostRemove(entry)}>
              <Icon name="close" size="small" />
            </Button>
          </li>
        ))}
      </ul>
      <div className={inputRow}>
        <TextInput value={model.hostToAdd} onChange={model.handleHostToAddChange} placeholder="registry.npmjs.org or *.example.com" aria-label="Host to allow" />
        <Button size="small" disabled={isInvalid || model.hostToAdd.trim().length === 0} onClick={model.handleHostAdd}>
          Allow host
        </Button>
      </div>
      {addableGroups.length === 0 ? null : (
        <div className={hostRow} aria-label="Host groups">
          {addableGroups.map((name) => (
            <Button key={name} size="small" disabled={isInvalid} onClick={model.handleGroupAdd(name)} title={(model.groups[name] ?? []).join(", ")}>
              {`Allow group:${name}`}
            </Button>
          ))}
        </div>
      )}
      <div className={switchRow}>
        <Switch label="Inspect HTTPS" isOn={model.inspectTls} onToggle={model.handleInspectToggle} isDisabled={isInvalid} />
        <span>Inspect HTTPS so secrets are masked in encrypted requests too. The container trusts the gateway's own certificate authority, so tools that pin certificates will fail here.</span>
      </div>
    </Card>
  );
};

type GroupExpansionProps = {
  readonly hosts: readonly string[];
};

const GroupExpansion: FC<GroupExpansionProps> = ({ hosts }) => {
  if (hosts.length === 0) return <Chip tone="danger">No such group</Chip>;

  return (
    <>
      {hosts.map((host) => (
        <Chip key={host} isMono>
          {host}
        </Chip>
      ))}
    </>
  );
};

