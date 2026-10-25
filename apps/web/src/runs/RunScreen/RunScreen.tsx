import type { FC } from "react";

import type { Capability, ModelSummary, Observation, Project, Runner, RunDetail, RunUsage, SpeechStatus } from "#web/api/apiTypes.ts";
import { findOfflineMachine } from "../findOfflineMachine.ts";
import { isActiveRun } from "../isActiveRun.ts";
import { MessageBox } from "../MessageBox/MessageBox.tsx";
import { RunHeader } from "../RunHeader/RunHeader.tsx";
import { RunSidePanel } from "../RunSidePanel/RunSidePanel.tsx";
import { Transcript } from "../Transcript/Transcript.tsx";
import { conversationColumn, runBody, runPage } from "./RunScreen.css.ts";
import { useRunScreen } from "./RunScreen.hook.ts";

export type RunScreenProps = {
  readonly workspaceId: string;
  readonly detail: RunDetail;
  readonly capabilities: readonly Capability[];
  readonly projects: readonly Project[];
  readonly usage: RunUsage;
  readonly observations: readonly Observation[];
  readonly models: readonly ModelSummary[];
  readonly speech: SpeechStatus;
  readonly runners: readonly Runner[];
};

export const RunScreen: FC<RunScreenProps> = ({ workspaceId, detail, capabilities, projects, usage, observations, models, speech, runners }) => {
  const { run } = detail;
  const model = useRunScreen(workspaceId, run.id);
  const isActive = isActiveRun(run);
  const projectName = projects.find((project) => project.id === run.projectId)?.name ?? "Unknown project";

  return (
    <div className={runPage}>
      <RunHeader workspaceId={workspaceId} run={run} projectName={projectName} isStopping={model.isStopping} onStop={model.handleStop} offlineMachine={findOfflineMachine(run, projects, runners)?.name ?? null} />
      <div className={runBody}>
        <div className={conversationColumn}>
          <Transcript entries={detail.transcript} streamingText={detail.streamingText} isWorking={run.state.status === "running"} />
          <MessageBox workspaceId={workspaceId} runId={run.id} isAgentWorking={run.state.status === "running"} isFinished={!isActive} settings={detail.settings} models={models} speech={speech} />
        </div>
        <RunSidePanel workspaceId={workspaceId} detail={detail} capabilities={capabilities} usage={usage} observations={observations} />
      </div>
    </div>
  );
};
