import type { FC } from "react";

import type { AgendaEntry, HomeConversation, InboxItem, ModelSummary, SpeechStatus, Project, Runner, RunSummary, Signal, Trigger, UnroutedOrigin } from "#web/api/apiTypes.ts";
import { RunList } from "#web/runs/RunList/RunList.tsx";
import { PageHeader } from "#web/ui/PageHeader/PageHeader.tsx";
import { SectionLabel } from "#web/ui/SectionLabel/SectionLabel.tsx";
import { HomeChat } from "../HomeChat/HomeChat.tsx";
import { HomeSignals } from "../HomeSignals/HomeSignals.tsx";
import { NeedsYou } from "../NeedsYou/NeedsYou.tsx";
import { SetupChecklist } from "../SetupChecklist/SetupChecklist.tsx";
import { Today } from "../Today/Today.tsx";
import { UnroutedOrigins } from "../UnroutedOrigins/UnroutedOrigins.tsx";
import { homeBody, homePage, sideColumn, sideSection } from "./HomeScreen.css.ts";
import { scopeHome } from "./scopeHome.ts";

export type HomeScreenProps = {
  readonly workspaceId: string;
  readonly home: HomeConversation;
  readonly inboxItems: readonly InboxItem[];
  readonly runs: readonly RunSummary[];
  readonly projects: readonly Project[];
  readonly runners: readonly Runner[];
  readonly models: readonly ModelSummary[];
  readonly speech: SpeechStatus;
  readonly triggers: readonly Trigger[];
  readonly unroutedOrigins: readonly UnroutedOrigin[];
  readonly agenda: readonly AgendaEntry[];
  readonly signals: readonly Signal[];
  /** The project scope (D75): Needs you, Moving and Signals show only this project; null for All projects. */
  readonly scopeProjectId: string | null;
};

export const HomeScreen: FC<HomeScreenProps> = ({ workspaceId, home, inboxItems, runs, projects, runners, models, speech, triggers, unroutedOrigins, agenda, signals, scopeProjectId }) => {
  const scoped = scopeHome({ inboxItems, runs, signals }, scopeProjectId);
  const openItems = scoped.inboxItems;
  const activeRuns = scoped.runs;
  const scopedSignals = scoped.signals;
  const isWaitingForApproval = openItems.some((inboxItem) => inboxItem.runId === null && inboxItem.payload.kind === "approval");

  return (
    <div className={homePage}>
      <PageHeader title="Home" description="Talk to the Home agent, answer what needs you, and see what is moving." />
      <div className={homeBody}>
        <HomeChat workspaceId={workspaceId} home={home} isWaitingForApproval={isWaitingForApproval} scopeProjectId={scopeProjectId} models={models} speech={speech} />
        <div className={sideColumn}>
          <SetupChecklist workspaceId={workspaceId} models={models} runners={runners} projects={projects} runs={runs} />
          <section className={sideSection} aria-label="Needs you">
            <SectionLabel count={openItems.length}>Needs you</SectionLabel>
            <NeedsYou workspaceId={workspaceId} inboxItems={openItems} />
          </section>
          {unroutedOrigins.length === 0 ? null : (
            <section className={sideSection} aria-label="Not in a project">
              <SectionLabel count={unroutedOrigins.length}>Not in a project</SectionLabel>
              <UnroutedOrigins workspaceId={workspaceId} origins={unroutedOrigins} />
            </section>
          )}
          <section className={sideSection} aria-label="Moving">
            <SectionLabel count={activeRuns.length}>Moving</SectionLabel>
            <RunList workspaceId={workspaceId} runs={activeRuns} projects={projects} runners={runners} emptyText="Nothing is running." />
          </section>
          <section className={sideSection} aria-label="Signals">
            <SectionLabel>Signals</SectionLabel>
            <HomeSignals signals={scopedSignals} />
          </section>
          <section className={sideSection} aria-label="Today">
            <SectionLabel>Today</SectionLabel>
            <Today workspaceId={workspaceId} triggers={triggers} agenda={agenda} />
          </section>
        </div>
      </div>
    </div>
  );
};
