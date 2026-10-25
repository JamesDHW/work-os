import type { FC } from "react";

import { Button } from "#web/ui/Button/Button.tsx";
import { Card } from "#web/ui/Card/Card.tsx";
import { Chip } from "#web/ui/Chip/Chip.tsx";
import { EmptyState } from "#web/ui/EmptyState/EmptyState.tsx";
import { SelectInput } from "#web/ui/Field/SelectInput.tsx";
import { TextInput } from "#web/ui/Field/TextInput.tsx";
import { MutedText } from "#web/ui/Heading/Heading.tsx";
import { Icon } from "#web/ui/Icon/Icon.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import type { EnvironmentEditorModel } from "./EnvironmentEditor.hook.ts";
import { entryDetail, entryRow, hostList, testInputRow } from "./EnvironmentsSection.css.ts";
import { TEST_EXPECT_OPTIONS } from "./environments.constants.ts";

export type PolicyTestsCardProps = {
  readonly model: EnvironmentEditorModel;
};

/** D77: hosts that must be allowed or blocked, checked as you edit and by `work-os doctor`. */
export const PolicyTestsCard: FC<PolicyTestsCardProps> = ({ model }) => {
  const failingCount = model.testResults.filter((result) => !result.isPassing).length;

  return (
    <Card>
      <section aria-label="Policy tests">
        <SectionLabel count={model.tests.length}>Policy tests</SectionLabel>
        <MutedText>{failingCount === 0 ? "Every test passes against the rules above." : `${String(failingCount)} failing: the rules above do not do what the tests expect.`}</MutedText>
        {model.tests.length === 0 ? <EmptyState>No tests. Add a host that must stay blocked, or one a tool needs.</EmptyState> : null}
        <ul className={hostList} aria-label="Tests">
          {model.testResults.map((result) => (
            <li key={`${result.host}:${result.expect}`} className={entryRow}>
              <code>{result.host}</code>
              <span className={entryDetail}>
                <Chip tone={result.isPassing ? "success" : "danger"}>{result.isPassing ? "Passes" : "Fails"}</Chip>
                {`must be ${result.expect === "allow" ? "allowed" : "blocked"}; is ${result.actual === "allow" ? "allowed" : "blocked"}`}
              </span>
              <Button tone="ghost" size="small" aria-label={`Remove the test for ${result.host}`} onClick={model.handleTestRemove(result)}>
                <Icon name="close" size="small" />
              </Button>
            </li>
          ))}
        </ul>
        <div className={testInputRow}>
          <TextInput value={model.testHost} onChange={model.handleTestHostChange} placeholder="pypi.org" aria-label="Host to test" />
          <SelectInput isCompact value={model.testExpect} onChange={model.handleTestExpectChange} aria-label="Expectation">
            {TEST_EXPECT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </SelectInput>
          <Button size="small" disabled={model.devcontainer === null || model.testHost.trim().length === 0} onClick={model.handleTestAdd}>
            Add test
          </Button>
        </div>
      </section>
    </Card>
  );
};
