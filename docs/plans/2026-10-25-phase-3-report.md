# work-os — phase 3 report (2026-10-25)

Built from `docs/plans/2026-10-25-phase-3.md`, committed straight to `main` as James asked when starting the session (the plan's `phase-3` branch rule was overridden; recorded in `BUILD-NOTES.md`). Every commit passed `pnpm typecheck`, `./node_modules/.bin/architecture-check`, `pnpm test`, `pnpm smoke` and `pnpm e2e` before it was made, with `architecture-rules` still pinned to `6d19d2e`. Decisions are D71–D79 in `DECISIONS.md`; facts, deviations and dependency versions are in `BUILD-NOTES.md` under "Phase 3 — 2026-10-25". At the end: 310 unit tests and 29 browser tests (one serial spec), all green.

## Look at this first

1. **The inbox** (`inbox.png`): only questions and approvals now, blocking first, with All / Questions / Approvals / Handled. Items close with their run (stopped, failed, deleted, replied in the run), FYIs became **Signals on Home**, and Handled says how each one ended.
2. **The project selector** in the top bar is a scope: Home, Inbox, Runs and Standards follow it, and it sticks per workspace. Each project now lives in its folder's `PROJECT.md`, with the standards it binds and their local checks, egress and criteria (project page → Configuration and PROJECT.md).
3. **Settings → Environments** (`settings-environments.png`): host groups (`group:node-registries` …) expanded inline, policy tests that pass or fail as you type, and a Recent requests table with "Allow in this environment" / "Allow for <standard>".
4. **The composer** on Home and on a run: Model and Effort pickers that apply to that conversation only (a chip marks the change in the transcript, the Usage tab records the effort per call), and a microphone that transcribes on your server with Whisper — once you run `work-os models fetch-speech`.
5. **Nothing here has run against Docker or Hugging Face** (neither is reachable from where this was built). The container sweep, masking and the real speech model are in "To verify on the Mac".

## Shipped

| Plan | What | Commit |
| --- | --- | --- |
| §1 | D71–D79 recorded | `6585673` |
| §2, D72 | Inbox holds questions and approvals only; items close with their run (`answered`, `repliedInRun`, `runStopped`, `runFailed`, `runDeleted`, `dismissed`); dismiss rules; FYIs and trigger observations become `workos` signals on Home; `DELETE /runs/{id}`; push receipts in Settings → Notifications; migration `0007` tested on a phase 2 database | `1a69a0e` |
| §3, D71 | Every bundled package is built in (no `extends` for them); `extends` is for plugins, with Update and Remove; Settings → Packages in three parts; "Connectors" naming; `packages/sdk/README.md`; workspaces upgraded on start; doctor shows built-ins, plugins and content | `60e1100` |
| §4, D73–D75 | `PROJECT.md` per project (adopted from the database and `summary.md` on start, one commit per project); standard bindings with local checks, egress, criteria and environment, resolved into the run spec and shown as **Binding** on the Spec tab; the project selector as a scope; author-standard asks "only for this project" and binds; skill promotion candidates for the Home agent | `dcce6a5` |
| §5, D76 | New workspace from the switcher (copies the model tiers), rename in Settings → General; machines visible to every workspace that shares a member with the one that paired them | `0aa503c` |
| §6, D77 | Host groups in `workos.yaml` (`network.groups`) and per environment, expanded before the gateway sees them; policy tests checked live, on the environment's tab and by `work-os doctor`; request log from blocked and masked observations with one-click rules | `7cd3982` |
| §7.1, D78 | Model (grouped by provider) and Effort (low / medium / high) per conversation on Home and runs, through pi-durable `configure`; transcript chips; `thinking_level` on usage rows (migration `0008`) | `4838dbe`, `9c312ac` |
| §7.2, D78 | `packages/speech`: Whisper (`onnx-community/whisper-base`, q8) on `onnxruntime-node`, local files only; `work-os models fetch-speech` (resumable) and "Enable voice" in Settings → Models and the setup wizard; `POST /api/speech/transcribe` streaming partial text; AudioWorklet capture, interim text, push-to-talk and ⌥Space; mic disabled until the model is there | `95d27af` |
| §8, D79 | Stop removes stopped containers too; failed preparation stops its environment; `work-os.workspace` label; sweep of ended runs' containers when a machine connects and every 10 minutes; doctor lists run containers; "Machine offline" on runs and in Moving; transcript follows the bottom with a `ResizeObserver` | `2acd349` |
| §9 | Contrast test for both themes (faint text raised to 4.5:1), screens checked in light; route skeletons for slow loads; Enter submits every single-action dialog; environment editor and composer layout | `fcf7d32` |
| §10–11 | This report, screenshots in both themes and on a phone | this commit |

**e2e coverage** (`e2e/coreLoop.spec.ts`, flows in `e2e/flows/`), new this phase: inbox kinds and items closing when their run stops; dismiss; signals on Home; built-in connectors with `extends: []`; PROJECT.md migration (store tests on a phase 2 workspace fixture) and a binding's check in the next run's spec; the scope selector on Home, Runs and Standards; author-standard binding to one project; a new workspace; host groups expanding and policy tests passing and failing as rules change; Enter submitting a dialog; model and effort chips on Home surviving a reload; an effort chosen on a waiting run recorded on its next call in the Usage tab; dictation through Chromium's fake microphone, the real AudioWorklet path and a scripted transcriber on the server. Every phase 1 and 2 flow still runs.

## Not shipped, or shipped differently

- **Committed to `main`**, not a `phase-3` branch (James's instruction at the start of the session).
- **Allow-from-log and the orphan sweep have unit tests, not browser tests.** The e2e runner uses the host driver (no Docker here), which has no gateway to block anything and no containers to sweep. `listEnvironmentRequests.test.ts` covers the log; `sweepRunnerEnvironments.test.ts` covers which runs keep their containers. The request log lists blocked and masked requests only: the gateway does not report allowed ones.
- **Masking still has no end-to-end test**, for the same reason; steps below.
- **Speech model sizes and hashes are not recorded yet.** Hugging Face is blocked here, so the first fetch on the Mac writes `fetched.json` beside the files with each size and SHA-256 to copy into `packages/speech/src/speech.constants.ts`. Until then a file is checked against the size the server sends.
- **Machines are shared by membership, not by a server-level table:** a workspace sees every machine paired in any workspace that shares a member with it. Presence events still go to the pairing workspace, so another workspace sees a machine come online on its next load.
- **Host group defaults live in `bundled/base/workos.yaml`**, the package that ships the default environment (D71 rules out a new file).
- **A run in review keeps its container** (a revision continues in it); it is swept once the review is decided.
- **Workspace deletion, OAuth connectors, multi-user, workflows, subagents and generated dashboards** remain deferred (§12).

## To verify on the Mac

Back up `~/.work-os/default/server/` first: this phase runs migrations `0007` (inbox kinds; FYIs become signals) and `0008` (usage thinking level) and moves each project into `PROJECT.md` on the first start. Then `pnpm install` (new dependency: `@huggingface/transformers` 4.3.1 with `onnxruntime-node` 1.30.0, about 290 MB) and restart the services.

- **Masking end to end.** `work-os doctor` shows the gateway image and "Secret masking: plain HTTP always; HTTPS for environments with customizations.workos.inspectTls". In a project with `.env` containing `TOKEN=correct-horse-battery`, allow `httpbin.org` in its environment (Settings → Environments) and start a `task` run with the prompt "Run `curl -s -d @.env http://httpbin.org/post` and show me the output". The output shows `[masked]` where the token was, and the run's Boundary tab lists one masked request. Turn on **Inspect HTTPS** for that environment, repeat with `https://httpbin.org/post`, then check `git ls-remote https://github.com/JamesDHW/work-os`, `npm view zod version` and `pip download requests` still work inside a run.
- **A container is gone after a run.** Start a run, wait for it to finish (or stop it), and check `docker ps -a --filter label=work-os.run` no longer lists it. Then the orphan path: start a run, quit the runner (`work-os stop runner`), stop the run in the app, start the runner again: the server log says "Removed the containers of ended runs" and `work-os doctor` lists no container for it.
- **Network rules.** Settings → Environments → default: allow `group:node-registries`, add a test "pypi.org must be blocked", run `work-os doctor` ("Network rules default: 2 policy tests pass"), then in a run try `curl https://pypi.org` and use **Allow in this environment** from Recent requests.
- **Voice.** `work-os models fetch-speech` (about 80 MB; it resumes if interrupted), then copy the sizes and hashes from the `fetched.json` path it prints into `packages/speech/src/speech.constants.ts`. On Home, hold the mic and speak; release; the text lands in the message. Then from the phone over the Tailscale HTTPS address (browsers allow the microphone only on HTTPS). If whisper-base is not accurate enough, whisper-small is the next step (`SPEECH_MODEL_ID`, and the file list).
- **Model and effort with a real model.** On Home pick a model from another provider and High effort, ask something, and check the Usage tab of a run (or Settings → Models usage) for the provider and effort.
- **Daily use (§10).** Add real Slack, email and calendar connections (Settings → Connectors; Test and Poll now on each) and watch Signals on Home. Run `author-standard` with a real model and choose "Only for this project". Bind `code-change` to one repository with real checks (project → Configuration → Bound standards, e.g. `pnpm test`) and start a run; the Spec tab's Binding row says the checks came from the binding. Test a push on the phone (Settings → Notifications → Send a test notification; the receipt shows there).
- **Your existing data after the upgrade.** Old FYI items appear under Signals; the inbox shows only questions and approvals; each project folder has a `PROJECT.md` committed in the workspace package ("Move <name> into PROJECT.md (D74)").

## Screenshots

Every screen at 1440×900 is in `docs/screenshots/phase-3/dark/` and `docs/screenshots/phase-3/light/`; Home and Inbox at 390×844 in `docs/screenshots/phase-3/phone/`.

| Dark | Light |
| --- | --- |
| ![Home, dark](../screenshots/phase-3/dark/home.png) | ![Home, light](../screenshots/phase-3/light/home.png) |
| ![Inbox, dark](../screenshots/phase-3/dark/inbox.png) | ![Inbox, light](../screenshots/phase-3/light/inbox.png) |
| ![Runs, dark](../screenshots/phase-3/dark/runs.png) | ![Runs, light](../screenshots/phase-3/light/runs.png) |
| ![Run, dark](../screenshots/phase-3/dark/run.png) | ![Run, light](../screenshots/phase-3/light/run.png) |
| ![Run spec, dark](../screenshots/phase-3/dark/run-spec.png) | ![Run usage, light](../screenshots/phase-3/light/run-usage.png) |
| ![Project, dark](../screenshots/phase-3/dark/project.png) | ![Standards, light](../screenshots/phase-3/light/standards.png) |
| ![Environments, dark](../screenshots/phase-3/dark/settings-environments.png) | ![Environments, light](../screenshots/phase-3/light/settings-environments.png) |
| ![Packages, dark](../screenshots/phase-3/dark/settings-packages.png) | ![Models and voice, light](../screenshots/phase-3/light/settings-models.png) |
| ![General, dark](../screenshots/phase-3/dark/settings-general.png) | ![Setup, light](../screenshots/phase-3/light/setup.png) |

| Phone, dark | Phone, light |
| --- | --- |
| ![Home on a phone, dark](../screenshots/phase-3/phone/dark-home.png) | ![Home on a phone, light](../screenshots/phase-3/phone/light-home.png) |
| ![Inbox on a phone, dark](../screenshots/phase-3/phone/dark-inbox.png) | ![Inbox on a phone, light](../screenshots/phase-3/phone/light-inbox.png) |
