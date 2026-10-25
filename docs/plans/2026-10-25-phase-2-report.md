# work-os — phase 2 report (2026-10-25)

Built from `docs/plans/2026-10-25-phase-2.md` on the `overnight-build` branch, after the phase 1 report. Every commit passed `pnpm typecheck`, `./node_modules/.bin/architecture-check`, `pnpm test`, `pnpm smoke` and `pnpm e2e` before it was made, with `architecture-rules` still pinned. Facts, deviations and versions are in `BUILD-NOTES.md` under "Phase 2 — 2026-10-25"; decisions are D62–D70 in `DECISIONS.md` (D68 is the implicit Home package, renumbered so the plan's D62–D67 hold; D69 and D70 are new).

## Look at this first

1. **Settings → Connections** (`settings-connections.png`): one card per kind — GitHub, Slack, email, calendar — each with Test, Poll now, last poll and last error. Add your Slack bot token, an IMAP app password and a private calendar address; nothing else is needed for signals to start arriving.
2. **Home** (`home.png`): Today now shows your calendar; "Not in a project" asks the Home agent to route a new repository, channel or sender, and the rule it writes applies from then on.
3. **A run's Boundary and Spec tabs** (`run-boundary.png`, `run-spec.png`): blocked hosts with "Allow for this standard", masked secrets, and the spec with the exact package versions the run used.
4. **A standard's What went wrong tab** (`standard-insight.png`) and the autonomy confirmation: observations by kind, the last change's hypothesis and corrections before vs after.
5. **The secret boundary has not run in Docker** — see "To verify on the Mac". It is the one part of this phase that could not be exercised end to end here.

## Shipped

| Plan | What | Commit |
| --- | --- | --- |
| §1 | D62–D67 recorded (D68 renumbered) | `1203b0d` |
| §2 | Event-trigger filters (`repository`, `channel`, `from`, `subject`, `labels`, `isDirect`, `mentionsMe` × equals/contains/matches) with a live preview against the last 50 signals; `workos.signal.list`, `workos.routing.save`; routing rules in `memory/routing/*.md` applied as signals arrive; "Not in a project" on Home | `dc6d341` |
| §3.1, §3.4 | Connection kinds declared by packages (`defineConnectionKind`, `CredentialProvider`), Settings → Connections per kind with Test / Poll now / last error; Slack source, capabilities and `reply-to-slack` | `930c856` |
| §3.3 | Calendar source (`ical.js` 2.2.1), `calendar.events.read`, Today strip, today's events in the Home agent's context | `3b104f9` |
| §3.2 | Email source (`imapflow` 2.4.0, `nodemailer` 10.1.0): first 16 KB only, drafts to IMAP Drafts, threaded send (irreversible), label/archive; `reply-to-email`, `triage-email`, `workos.inbox.note` | `a9ecc45` |
| §4, D67, D69 | Secret masking at the egress gateway (connection secrets + secret files in the project folder, salted hashes only), HTTPS inspection opt-in per environment, Boundary tab, project connections and environment editable, `doctor` masking line | `0764176` |
| §5 | `code-change`, `technical-plan`, `review-pull-request`, `write-post`, `daily-brief`; "Daily brief · Turn on" in setup | `8e4090b` |
| §6 | Corrections, deviations and masking recorded as observations; Signals column; What went wrong tab; last change with hypothesis and before/after; autonomy raise confirmation; Home agent may propose a raise (approval only) | `85f390a` |
| §7 | Skills page and skill descriptions in run instructions; Agents page with an editor; skill chips and a Schedules card in the Standards editor | `adb3c6c` |
| §7 | Settings → Environments (allowlist, HTTPS inspection, devcontainer.json editor, new environment); Settings → Packages (chain, workos.yaml, unparseable files, add by folder or Git URL) | `2261018` |
| §7 | Settings → Notifications state, devices and a test push; package versions and the start in the run spec; Spec tab shows the whole spec | `e9b84c2` |
| §7, D70 | CLI: `runs list|start|stop`, `inbox list|answer`, `triggers list|fire`; `doctor` tests connections and lists broken package files | `84b3bd8` |
| §7 | OpenAPI regenerated with every endpoint above (`packages/api-types`) | throughout |
| §8 | e2e for each flow below; screenshots of every screen | throughout |

**e2e coverage** (one serial spec, flows in `e2e/flows/`): setup wizard; a run to accepted review; scroll position while streaming; question chips; Home agent proposal → approval → run; schedule trigger; GitHub review request → draft → approval; trigger filter preview; Slack mention → draft reply → send, then routing the channel from Home; calendar → Today and an FYI item; email → draft reply → SMTP; autonomy raise; `improve-standard` citing an observation; skills and agents; skill chip and schedule from the Standards editor; environments; adding a folder package; notifications state; Spec tab; the real CLI against the e2e server.

**Already there from phase 1:** reopening a finished run — the message box stays on finished runs ("Reopen the run with a message") and sending reopens it in a new container on the same conversation.

## Not shipped, or shipped differently

- **No masking e2e test.** The e2e runner uses the host driver, which has no egress gateway; Docker has no daemon in this environment. The masking proxy is tested on its own (`apps/egress-gateway/src/maskingProxy.test.ts`: plain HTTP and intercepted HTTPS both arrive with `[masked]`).
- **The Standards editor does not filter capabilities by project** (§4). Per kind, a project uses its chosen connection or else the workspace's first, so every kind stays available to every project and there is nothing to filter. If projects should be able to forbid a kind, that is a new decision.
- **HTTPS inspection is off by default** (D69) until it has run with real tools.
- **Triggers are rows, not files**, so the daily brief's 08:00 schedule is offered by the setup wizard rather than shipped disabled in the package.
- **Installed packages** can be added but not updated or removed in the app (`git pull` in the folder; remove the name from `extends`). A package with code must bring its own `node_modules`.
- **The CLI's work commands run only on the server's machine** (D70: they sign in with a sign-in code written into the server's data folder).
- **OAuth** is deferred for every source (D64); tokens and app passwords are pasted.
- **Light theme** was not re-checked on the new screens; screenshots are dark only.
- **Flaky test:** "the transcript keeps its scroll position while a run streams" failed once in the e2e runs of the last part of this phase (scroll position 617 instead of 80) and passed on the rerun; one gate run before a commit also failed and passed when repeated, probably the same test. It looks timing-dependent; worth a look if it recurs.

## To verify on the Mac

- **Docker and the gateway:** `work-os doctor` should show the gateway image with openssl. Then, in a project with a `.env`, run something that sends its value to an allowed host (`curl -d @.env https://httpbin.org/post` with `httpbin.org` allowed): the Boundary tab should list it as masked. Repeat with `inspectTls: true` on the environment (Settings → Environments) and check git, npm, curl and pip still work inside it.
- **Real accounts:** add your Slack bot token, an IMAP app password and a private calendar address in Settings → Connections; press Test and Poll now on each. Add `slack`, `email` and `calendar` to `extends` in your workspace (Settings → Packages shows the chain; new workspaces have them already).
- **Push to the phone (D25):** open the Tailscale address on the phone, add to home screen, Settings → Notifications → Turn on, then **Send a test notification**; then start a run that asks a question and check the phone buzzes.
- **CLI:** `work-os runs list`, `work-os inbox list`, `work-os doctor` against your real server.
- **A real model** for the Home agent's routing proposals, `triage-email`, `daily-brief` and `improve-standard` — all tests here use the scripted provider.
- **Your existing data:** this phase adds no database migrations; stored JSON gained optional fields (trigger filters, `lastError`/`lastSignalCount` in poll state, `packages` in run specs) that older rows simply lack. Back the database up before switching anyway.

## Screenshots (1440×900, dark)

| | |
| --- | --- |
| ![Home](../screenshots/phase-2/home.png) | ![Inbox](../screenshots/phase-2/inbox.png) |
| ![Runs](../screenshots/phase-2/runs.png) | ![Run](../screenshots/phase-2/run.png) |
| ![Run usage](../screenshots/phase-2/run-usage.png) | ![Run spec](../screenshots/phase-2/run-spec.png) |
| ![Run boundary](../screenshots/phase-2/run-boundary.png) | ![Standards](../screenshots/phase-2/standards.png) |
| ![Standard](../screenshots/phase-2/standard.png) | ![What went wrong](../screenshots/phase-2/standard-insight.png) |
| ![Projects](../screenshots/phase-2/projects.png) | ![Project](../screenshots/phase-2/project.png) |
| ![Triggers](../screenshots/phase-2/triggers.png) | ![New trigger](../screenshots/phase-2/trigger-dialog.png) |
| ![Agents](../screenshots/phase-2/agents.png) | ![Edit agent](../screenshots/phase-2/agent-dialog.png) |
| ![Skills](../screenshots/phase-2/skills.png) | ![Setup](../screenshots/phase-2/setup.png) |
| ![Settings](../screenshots/phase-2/settings.png) | ![Models](../screenshots/phase-2/settings-models.png) |
| ![Machines](../screenshots/phase-2/settings-machines.png) | ![Connections](../screenshots/phase-2/settings-connections.png) |
| ![Environments](../screenshots/phase-2/settings-environments.png) | ![Packages](../screenshots/phase-2/settings-packages.png) |
| ![Add a package](../screenshots/phase-2/add-package-dialog.png) | ![Approvals](../screenshots/phase-2/settings-approvals.png) |
| ![Notifications](../screenshots/phase-2/settings-notifications.png) | ![Passkeys](../screenshots/phase-2/settings-passkeys.png) |
