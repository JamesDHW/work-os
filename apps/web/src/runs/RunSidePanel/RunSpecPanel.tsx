import type { FC } from "react";

import { KeyValue } from "../../ui/KeyValue/KeyValue.tsx";
import { Stack } from "../../ui/Stack/Stack.tsx";
import { describeSpec } from "../describeSpec.ts";
import { specJson, specSummary } from "./RunSidePanel.css.ts";

export type RunSpecPanelProps = {
  readonly spec: unknown;
};

/** What composed the run (D03), then the spec itself exactly as the runner received it. */
export const RunSpecPanel: FC<RunSpecPanelProps> = ({ spec }) => (
  <Stack>
    <KeyValue entries={describeSpec(spec)} />
    <details>
      <summary className={specSummary}>Composed spec (JSON)</summary>
      <pre className={specJson}>{JSON.stringify(spec, null, 2)}</pre>
    </details>
  </Stack>
);
