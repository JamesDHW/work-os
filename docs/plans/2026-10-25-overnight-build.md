# work-os — Overnight build plan (2026-10-25)

> For a Claude session working autonomously in `/Users/james/Repos/Personal/work-os`. James is asleep. Do not wait for answers; every open question has an assumption in §8. Work top to bottom: the sections are ordered by impact, and a finished §3 is worth more than a half-finished §3–§6.

## 0. How to work

1. Read, in this order: `CONTEXT.md`, `DECISIONS.md` (index first), `ARCHITECTURE.md`, `STYLE.md`, `BUILD-NOTES.md`, `docs/lint-report.md`. `STYLE.md` wins over habit. `architecture.config.ts` defines the import rules and `./node_modules/.bin/architecture-check` enforces them.
2. Start the dev loop: `pnpm install`, then `pnpm dev:server`, `pnpm dev:web`, `pnpm dev:runner` as the README says. No `ANTHROPIC_API_KEY` is available. LM Studio may be running at `http://localhost:1234/v1` and is slow; use it only to sanity-check a real conversation once. All automated tests use the scripted provider (`harness/models/createScriptedProvider.ts`).
3. One commit per numbered item below, each leaving `pnpm typecheck`, `./node_modules/.bin/architecture-check`, `pnpm test`, `pnpm smoke` and `pnpm e2e` green. Never commit red. Commit messages in the existing style (short imperative subject, body says why).
4. Record every product decision you take as a new entry in `DECISIONS.md` (`D54` onward, same format: context, options, decision, consequences) and add it to the index. Record build facts, deviations and anything that needs James's machine or a real key under a new dated heading in `BUILD-NOTES.md`, including a "To verify on your machine" list.
5. Do not ask James anything. Where this plan is silent, take the reading that is most consistent with `CONTEXT.md` §2 principles and write it down in `BUILD-NOTES.md`.
6. Finish by writing `docs/plans/2026-10-25-overnight-report.md`: what shipped, what did not, what to look at first, and a screenshot of every screen (§7).

## 1. First: write the mental model and the decisions (30 minutes, no code)

Add a section **"Mental model"** near the top of `CONTEXT.md`, after "Purpose of this document", and record `D54`–`D61` in `DECISIONS.md`. Everything below builds on these, so write them first; they also stop later sessions drifting.

**Mental model (write this in your own words, keep it under a page):**

- work-os is a harness for teaching a system James's judgement, one kind of work at a time, and spending his attention only where that teaching happens.
- Two halves. The **twin** is the model of his judgement: standards, memory, preferences, and the record of what he corrected and why. The **production system** is the mechanism that runs work through that model: runs, inbox, triggers, checks. The harness keeps them in sync: every run is a chance for the model to be wrong visibly, and every correction updates it.
- The theory it encodes is a theory of delegation: trust is earned per kind of work through observed, corrected practice, and is raised by a human, never claimed. The harness is agnostic to the work (as learnharness is agnostic to the subject) and opinionated about how trust grows.
- The thing it optimises: James's attention stays at the edge of what the system can do alone. Not on routine review of things it already does well (those move up the autonomy ladder), not on things far beyond it (he does those himself), but on the judgement calls that move a standard up one rung.
- Lean mapping: standardised work = Standard; jidoka (stop on abnormality and call a person) = inbox and approval policy; poka-yoke = checks; the value-stream map of what arrives and what is produced = what the Home agent holds and what triggers are drawn from; kaizen = `improve-standard`, small and evidence-linked.
- The loop per standard: grill me (extract what good looks like) → codify (short standard) → run with oversight → observe divergences → improve with evidence → raise autonomy.
- The test for "more than a hub": delete every connection and what remains must still be valuable (standards, memory with provenance, the correction history, the trust level each kind of work has earned). That is why it is local and James's.

**Decisions to record:**

| Id | Decision |
| --- | --- |
| D54 | **One Home agent.** The ⌘K assistant (D15) and the chief of staff (D36) merge into one agent on Home with memory across projects. It may act (start runs, create triggers, save standards, write memory) only through `workos.*` capabilities that go through the same declare/grant/approve machinery as external capabilities. Creating or changing a trigger, a standard, or a standing grant is always an approval. Supersedes D15 and D36. |
| D55 | **Autonomy ladder.** Every standard and every trigger carries `autonomy: observe \| draft \| supervised \| trusted`. `observe`: the trigger only raises an FYI inbox item, no run. `draft`: a run happens, every external write asks, only "once" is offered. `supervised`: today's default policy (D09). `trusted`: standing grants may be used, irreversible actions still ask. The ladder is raised only by a human, in the UI, and the change is recorded as an observation. |
| D56 | **Two-tier knowledge.** The Home agent reads workspace memory and each project's `summary.md`, never project folders. Project knowledge lives server-side in the workspace package under `projects/<projectId>/` (`summary.md` maintained at the end of every run; `notes/*.md` facts the project agent writes). Events (runs, reviews, observations, signals) stay in the database and are queryable. |
| D57 | **Provenance.** Every memory note and every observation records where it came from: run id, inbox item id, or Home-agent conversation id, plus the quoted line. Improvement proposals must cite the observations that motivate them, and the review shows them beside the diff. |
| D58 | **Standards stay short.** `STANDARD.md` criteria have a size budget (default 25 lines; configurable in `workos.yaml`). An `improve-standard` proposal that adds text must say what it replaces, and states the hypothesis it tests ("fewer corrections of kind X"); the next runs report whether it held. Prefer a check or code over prose. |
| D59 | **Model tiers.** Agents request a tier (`fast \| default \| capable`), not a model. The workspace maps each tier to a concrete `provider/model` in Settings. Replaces the single `models.default`. Keeps D24. |
| D60 | **Usage is recorded on every model call** (input, output, cache tokens, model, provider, run id, trace id) on the Model port, and shown per run and per standard. Spend policy stays in the gateway (D24). |
| D61 | **Triggers are first-class.** Kinds: `schedule` (cron) and `event` (a connection's poller emits events; a trigger matches them). A trigger names a standard, a project, an autonomy level and a prompt template. Triggered runs act for the user who created the trigger (D23). GitHub is the first event source. |

## 2. Quick fixes (high certainty, do these before anything else)

### 2.1 Run page scrolls to the top while a run is active

`apps/web/src/shell/useServerEvents.ts` calls `router.invalidate()` on every server event, which re-runs every loader in the tree (including `/w/$workspaceId`'s session fetch) and re-renders the whole page. Reproduce with Playwright against a scripted run that streams, then fix the cause, not the symptom:

1. Coalesce events: at most one invalidation per 150 ms, and only for events the current route cares about (`runUpdated` for a run that is not the open one should not invalidate the run page). Pass a `filter` to `router.invalidate` where the installed TanStack Router version supports it; otherwise key the SSE hook's invalidation to the matched route ids.
2. Check whether the invalidation puts the route into a pending state that unmounts `RunScreen` (set `defaultPendingMs`/`defaultPendingMinMs` or a `pendingComponent` deliberately, and keep `staleTime` so loaders do not refetch on every render).
3. Make the run page a fixed-height layout (header, then a two-column body that fills the viewport) where the **transcript is its own scroll container** that follows the bottom while the user is at the bottom and stays put when they have scrolled up. This is the correct chat behaviour regardless of the bug.

Add a Playwright test that scrolls the transcript up, waits for two `runUpdated` events, and asserts the scroll position did not change.

### 2.2 "Something else" option in questions

Clicking an option in `apps/web/src/inbox/AnswerForm/QuestionAnswer.tsx` sends the option text as the answer, so "Something else — tell me what output and who consumes it" is sent literally. Fix in two places:

- **UI:** options become selectable chips. Clicking one selects it and fills the reply box with its text; the user may edit or add to it; **Send** submits. Nothing is sent on click. Enter in the textarea sends; Shift+Enter adds a line.
- **Tool:** in `packages/harness/src/tools/askUserTool.ts`, change the tool description so the model knows the user can always type a free answer and must not add an "other" or "something else" option. Add an optional `allowFreeText` boolean (default `true`) and a `question` guidance line: "ask one thing at a time; options are short labels, not sentences". Teach the same in `bundled/base/skills/writing-standards` and in `author-standard/METHOD.md`.

### 2.3 Small things seen in the screenshots

- Runs list: show the trigger ("Manual", "Schedule", "GitHub PR") and the project, not just the standard id and a timestamp; relative times ("2 m ago") with the absolute time on hover.
- Home: the two dashed boxes become real sections with counts and links; see §3.
- Settings → Connections form: the kind select, label and token in one row is fine, but it needs a heading, help text per kind, and the button should be `primary`.

## 3. UI overhaul: Vercel-like, dense, calm

James's words: "clean and modern", "Vercel-like", "not random boxes everywhere". Reference screens (described, do not copy features that are not in this plan): a dark near-black app; a top bar with workspace switcher, a project selector, a ⌘K search field, a pending-count chip and notification bell; a left rail with grouped navigation; the Inbox as a three-pane list/detail with Reject / Request revision / Approve at the top right of the detail; runs as a table (status dot + label, name, branch chip in mono, trigger, started, duration, progress); a chat screen with a composer pinned to the bottom that has a model picker and an effort picker; small uppercase section labels; monospace for ids, paths and branches.

Work only through `packages/design-tokens` and `apps/web/src/ui/*`; screens then pick up the new components. Keep vanilla-extract recipes and the no-raw-colours rule (`STYLE.md`, D48/D49).

### 3.1 Tokens and primitives

- Palette: background `#0a0a0a`, surface `#111`, raised `#171717`, border `#262626`, border-strong `#333`, text `#ededed`, muted `#a1a1a1`, faint `#666`; accent blue `#0070f3` (hover `#3291ff`), success `#50e3c2`/`#0cce6b`, warning `#f5a623`, danger `#ee0000`. Light theme equivalents. Put these in the tokens package; no hex in components.
- Type: load **Geist Sans** and **Geist Mono** from the `geist` npm package (local, no CDN); fallbacks system-ui / ui-monospace. Scale: 12 / 13 / 14 (body) / 16 / 20 / 28. Page titles 20 px semibold, not 28 px.
- Spacing scale 4-based; radius 6 px (controls) and 8 px (cards); 1 px borders, no drop shadows except the ⌘K palette and dialogs.
- Components to add or rework in `ui/`: `TopBar`, `SideRail` (collapsible, remembers state in `localStorage`), `SectionLabel` (uppercase 11 px tracking), `Table` (sticky header, row hover, mono cells), `Chip` (branch/id/capability), `Tabs`, `SplitPane` (list/detail), `Composer` (textarea that grows, Enter to send, pinned bottom, left slot for attachments later, right slot for pickers and the send button), `CommandPalette` (⌘K), `Toast`, `KeyValue` list for specs, `Timeline` for run events, `Dot` status indicator. Replace the dashed-border `EmptyState` with a quiet centred message plus a primary action.

### 3.2 Shell

- Top bar: workspace switcher (left), project selector (shows the project on project and run pages, "All projects" elsewhere), ⌘K search (opens the command palette: navigate, start a run, open a standard, ask the Home agent), pending count (`N waiting`) linking to the Inbox, theme toggle and sign out in a user menu.
- Side rail groups: **Work** (Home, Inbox, Runs), **Define** (Standards, Triggers, Projects), **System** (Settings). Keyboard shortcuts `g h`, `g i`, `g r`.

### 3.3 Screens

- **Home** (§4 builds the agent): left 60 %: the Home agent's chat with the `Composer`. Right 40 %: "Needs you" (inbox items, blocking first, each one answerable inline for questions and approvals), "Moving" (active runs with a one-line status and last transcript line), "Today" (next scheduled triggers). Empty states are one quiet sentence each.
- **Inbox**: three panes. Left: filter tabs (All / Blocking / Approvals / Reviews / FYI) and the list (kind badge, title, run or source, age, "Blocking N" chip). Right: the item with its actions top-right, the payload (editable fields for approvals, diff viewer for reviews, markdown for questions), and the answer area. Selecting an item updates the URL (`/inbox/$itemId`). Keyboard: `j`/`k` move, `a` approve, `r` reject, `e` focuses the reply.
- **Runs**: table as described; filters by status, standard, project, trigger; search. Row click opens the run.
- **Run**: header (title, status dot, standard chip, project chip, trigger, started, duration, Stop). Body: left transcript (own scroll container, follow-bottom, tool calls as collapsed rows with a one-line preview, streaming cursor), composer pinned at the bottom; right: tabs **Changes** (file list + diff), **Capabilities** (declared, calls, add), **Spec** (`KeyValue` of the run spec), **Usage** (§6).
- **Standards**: list as a table (id, describes, agent, autonomy, review, checks, capabilities, last run, runs / accepted rate). Detail: a two-column editor: left the frontmatter as a form (autonomy as a segmented control with the four rungs and a one-line explanation of each; model tier; capabilities as chips with add/remove; checks list), right `STANDARD.md` criteria and `METHOD.md` as two tabs of a markdown editor with a live line count against the size budget (D58). "Run this standard" button top-right.
- **Triggers**: §5.
- **Projects**: table (name, machine, path mono, environment, runs, last run); detail shows `summary.md`, notes, recent runs, and the project's standards.
- **Settings**: a left sub-navigation (General, Models, Machines, Connections, Approvals, Notifications, Passkeys) with one section per page rather than stacked cards. Models page: a tier table (fast / default / capable → model select) above the providers list; provider add form in a dialog.
- **Setup flow** (`SignInScreen` today): a five-step wizard with a progress rail: 1 Create your account (setup code, passkey or dev sign-in), 2 Add a model (provider form with a "Test" button that lists models), 3 Pair this machine (shows the exact `pnpm dev:runner pair …` / `work-os pair …` command with a copy button and waits for the runner to appear), 4 Add a project (folder picker), 5 Start with a standard (lists `task`, `author-standard`, and the GitHub standard from §5 with "Run" buttons). Each step can be skipped; the wizard reappears on Home as a checklist until all steps are done.

### 3.4 Interaction rules

- Every async action: button shows a spinner, stays disabled, errors appear as a `Toast` and inline.
- Forms submit on Enter; dialogs close on Escape; focus returns to the trigger.
- No layout shift when data arrives: skeleton rows for tables and lists.
- Lists update in place from SSE; nothing scrolls on its own except the transcript follow-bottom.

## 4. The Home agent (D54)

Build the chief-of-staff module described in `ARCHITECTURE.md` as **one** agent on Home, using the public extension API only (`sdk`), in `bundled/home/` (rename the planned `chief-of-staff` package).

- **Conversation:** one durable Pi conversation per workspace (`home` kind), resumable, visible on Home and through ⌘K ("Ask"). Messages through `POST /api/w/{workspaceId}/home/messages`, transcript through `GET /api/w/{workspaceId}/home`, events through the existing SSE stream (`homeUpdated`).
- **Agent preset** `bundled/home/agents/home/AGENT.md`: tier `capable`; instructions: it knows the workspace's standards, projects (summaries only), triggers, recent runs and inbox; it proposes before it acts; it asks one question at a time; it writes memory with provenance; it never opens a project folder.
- **Memory:** `memory/**/*.md` in the workspace package (D20), schema-free, with a frontmatter `sources:` list (D57). Tools: `workos.memory.read`, `workos.memory.search` (grep is enough), `workos.memory.save` (reversible write → ask under `supervised`; the first approval can be "always for this standard", which makes memory writes quiet).
- **Acting capabilities** (all in `workos.*`, registered like any adapter's, all writes): `workos.run.start` (standard, project, prompt), `workos.trigger.create` / `update` / `delete` (irreversible-class: always ask), `workos.standard.save` (exists), `workos.inbox.answer` (draft an answer to an inbox item; the human still sends). Reads: `workos.standard.read`, `workos.project.summary.read`, `workos.run.list`, `workos.inbox.list`, `workos.trigger.list`, `workos.usage.read`.
- **Proposals:** when the agent wants to act, the approval item in the Inbox is the proposal (payload editable, D10). On Home the item also appears in "Needs you".
- **Self-improvement:** the agent may propose `improve-standard` runs; it never edits a standard directly. Observations from corrections to its drafts are recorded with provenance to the Home conversation.
- Keep ⌘K working as a command palette that can also send a line to the Home agent.

## 5. Triggers and the first signal: GitHub (D61)

### 5.1 Core

- Table `triggers` (id, workspace id, kind `schedule|event`, name, standard id, project id, autonomy, prompt template, `schedule` cron or `event` match `{ source, filter }`, enabled, created by, created at, last fired at). Table `trigger_firings` (trigger id, event id, run id, fired at, outcome).
- Feature folder `packages/core/src/triggers/` with `createTrigger`, `listTriggers`, `fireTrigger`, `evaluateSchedules` (using `croner`, already allowed in `ARCHITECTURE.md`), `matchEvent`. A trigger fires by composing a run spec exactly as Play does, with `spec.trigger` recorded (D23 principal rules).
- Table `signals` (id, workspace id, source, connection id, kind, external id, occurred at, payload json, project id nullable, seen at). Pollers write signals idempotently by `(source, external id)`.
- API: `GET/POST /api/w/{workspaceId}/triggers`, `PATCH/DELETE …/triggers/{triggerId}`, `POST …/triggers/{triggerId}/fire` (manual test), `GET …/signals`.
- Autonomy `observe` raises an FYI inbox item per signal instead of a run; `draft` starts a run whose approvals only offer "once".

### 5.2 GitHub event source

In `bundled/github/`: a poller (`defineTriggerSource`) that every 2 minutes (configurable) reads, for each repository the workspace's projects map to (project setting `github.repository: owner/name`, editable on the project page): review requests for the connection's user, mentions in PR and issue comments, and new PR comments on the user's own PRs. Emit signals `github.reviewRequested`, `github.mentioned`, `github.prCommented`. Use the GitHub REST API with the existing token; respect ETags so polling is cheap.

New capability `github.pr.comment.create` (reversible write → ask, editable body) and `github.pr.review.create` (reversible write → ask, editable body, event approve/comment/request changes).

### 5.3 Standard that uses it

`bundled/github/standards/respond-to-pr-review/` (`STANDARD.md` + `METHOD.md`): input is a signal; the run reads the PR and the thread (`github.repository.read` exists), drafts a reply or a review comment, and calls the comment capability, which asks for approval with the editable text. Criteria stay under the D58 budget. Default `autonomy: draft`.

### 5.4 UI

- **Triggers** screen: table (enabled toggle, name, kind, when / on what, standard, project, autonomy, last fired, firings) and a create/edit dialog (kind, source and filter or cron with a human preview "Every Monday at 09:00", standard, project, autonomy segmented control, prompt template with `{{event.title}}`-style placeholders and a preview from the last signal). "Fire now" for testing.
- Run page header shows the trigger and links to the signal; signal payload viewable.
- Setup wizard step 5 offers "Reply to PR review requests" as a one-click trigger when a GitHub connection exists.

Smoke: a scripted GitHub API (a tiny Hono stub started by the test) emits a review request; the trigger fires; the scripted model drafts a comment; the approval appears in the Inbox; approving posts to the stub; the run completes.

## 6. Model tiers and usage (D59, D60)

- Replace `models.default` with `models.tiers: { fast, default, capable }` in `workos.yaml` (migrate: an existing default fills all three). `AGENT.md` gains `tier:`; `STANDARD.md` may override with `tier:`. `readDefaultModel` becomes `resolveModelForRun(spec)`.
- Settings → Models: the tier table at the top; each row a select of catalogue models with provider labels; a warning chip when a tier points at a missing model.
- Usage: table `model_usage` (run id, conversation id, provider, model, input, output, cache read, cache write, at, trace id). Record from pi-ai's usage on every completed call in the Model port implementation. Show: Run → Usage tab (calls, tokens, estimated cost if the provider has a price table in `models.constants.ts`; otherwise tokens only); Runs table column "Tokens"; Standards table column "Avg tokens / run"; Settings → Models a 30-day total per provider.

## 7. Project knowledge and the interview (D56, D57, D58)

- `projects/<projectId>/summary.md` and `notes/*.md` in the workspace package; store functions in `package-store`. At the end of every run (after `complete`, before checks), a short "update summary" step runs with the `fast` tier: given the previous summary and the run's final summary, write the new summary (≤ 40 lines). Scripted in tests.
- Capabilities `workos.project.note.save` (reversible write, ask; "always" allowed) and `workos.project.summary.read`. Project page shows summary and notes with their provenance.
- `author-standard/METHOD.md` becomes an interview: ask what the output is and who consumes it; ask for one good and one bad example; ask what James would reject; ask which checks exist; ask what it may touch; then draft criteria under the budget, show them, and only then save. One question per `ask_user`, short option labels, never an "other" option (§2.2).
- `improve-standard/METHOD.md`: read the observations for the standard (new read capability `workos.observation.list`), group them, propose the smallest change, cite the observation ids in the proposal, state the hypothesis, say what text is replaced. The review item shows the cited observations beside the diff.
- Observations and memory notes get `source` fields (D57); migrate existing rows with `source: unknown`.

## 8. Assumptions (already decided; do not re-open)

- Opus builds with the scripted provider; a real model is optional and slow. Design every new agent behaviour so it is testable scripted.
- GitHub is the only event source tonight. Slack, Gmail and Calendar are deferred; leave `defineTriggerSource` general enough that each is one bundled package.
- Project knowledge is server-side in the workspace package, not in `.work-os/` inside repos.
- Calendar strip on Home: deferred (needs Google OAuth). Leave a "Today" section that shows scheduled triggers only.
- Secret masking of egress and per-project credential scoping beyond today's egress allowlist: deferred; note in `BUILD-NOTES.md` as the next security item.
- The merged Home agent is one conversation per workspace, not per device.
- Light theme must still work, but dark is primary and what the screenshots show.
- Keep the `architecture-rules` package pinned as it is; do not bump it.

## 9. Verification and hand-off

- `pnpm typecheck && ./node_modules/.bin/architecture-check && pnpm test && pnpm smoke && pnpm e2e` green at every commit.
- Extend `e2e/coreLoop.spec.ts` or add specs for: the scroll regression (§2.1), option chips (§2.2), the setup wizard, a schedule trigger firing a scripted run, the GitHub stub flow (§5), the Home agent proposing a run that lands in the Inbox and is approved.
- Capture Playwright screenshots (1440×900, dark theme) of every screen listed in §3.3 into `docs/screenshots/2026-10-25/` and embed them in the report.
- Report at `docs/plans/2026-10-25-overnight-report.md` with: shipped / not shipped / to verify on James's machine / what to look at first.
