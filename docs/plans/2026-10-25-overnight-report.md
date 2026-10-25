# work-os — overnight build report (2026-10-25)

Built from `docs/plans/2026-10-25-overnight-build.md` on the `overnight-build` branch (14 commits after `59a1c0a`). Every commit passed `pnpm typecheck`, `./node_modules/.bin/architecture-check`, `pnpm test`, `pnpm smoke` and `pnpm e2e` before it was made. Details, deviations and decisions on the way are in `BUILD-NOTES.md` under "Overnight build — 2026-10-25"; decisions are D54–D61 and D68 in `DECISIONS.md`.

## Look at this first

1. **Home** (`home.png`): the Home agent's chat beside Needs you, Moving and Today. Ask it something; its writes come back as approvals you can edit.
2. **Triggers** (`triggers.png`, `trigger-dialog.png`): schedules and GitHub events that start runs under their own autonomy.
3. **The run page** (`run.png`, `run-usage.png`): the transcript no longer jumps; tabs for changes, capabilities, spec and usage.
4. **Settings → Models** (`settings-models.png`): model tiers and 30 days of usage per provider.

## Shipped

| Plan | What | Commit |
| --- | --- | --- |
| §1 | Mental model in `CONTEXT.md`; D54–D61 | `0135725` |
| §2.1 | Run page keeps still while a run streams (root cause: router scroll reset on every invalidation); runner EPIPE crash fixed | `b4df798` |
| §2.2 | Question options are chips that fill the reply; no catch-all options | `2814b90` |
| §2.3 | Runs record their trigger; runs list shows project, standard, trigger; connections help | `862f44a` |
| §3.1–3.2 | Vercel-like tokens, Geist, primitives, top bar, side rail, ⌘K, `g` shortcuts | `c3e095b` |
| §3.3 | Runs table and run page; three-pane Inbox with keyboard moves | `29fad87`, `2ae8f18` |
| §3.3, D55 | Standards table and two-column editor with autonomy; Projects table and page; Settings with a sub-navigation | `54b0954` |
| §4 | The Home agent (one conversation per workspace, `bundled/home`, `workos.*` capabilities, memory with sources) | `2e87b24` |
| §5 | Triggers (schedule, event), signals, GitHub source, `respond-to-pr-review`, Triggers screen, Home "Today" | `e90cc79` |
| §6 | Model tiers; usage recorded for every model call and shown on runs, standards and Settings | `ce88210` |
| §7 | Project summary after every run, project notes, interviewing `author-standard`, `improve-standard` citing observations, observation provenance | `189063b` |
| §3.3 | Setup wizard; Home checklist | `5c93f87` |
| §9 | e2e: scroll, chips, wizard, Home agent proposal, schedule trigger, GitHub stub; screenshots below | throughout |

## Not shipped, or shipped differently

- **Tiers** are keys of the existing `models` map rather than a `models.tiers` object, so no manifest needed migrating.
- **Cost** is pi-ai's own estimate, not a price table in `models.constants.ts`.
- **The provider "Test" button** is saving the provider: its models appear at once.
- **Event filters** are signal kinds only; the field filter language is phase 2 §2.
- **Hono stub** for GitHub is plain `node:http` (e2e code may not import Hono).
- **§3.4:** no skeleton rows (loaders finish before a screen renders); Enter does not submit the trigger and provider dialogs.
- **Observations from corrections to the Home agent's drafts** are not yet recorded.

## To verify on the Mac

See "To verify on your machine (overnight build)" in `BUILD-NOTES.md`: the migrations on the real database (back it up first), the Home agent and summaries with a real model, GitHub polling with your token, schedules in local time, light theme.

## Screenshots (1440×900, dark)

| | |
| --- | --- |
| ![Home](../screenshots/2026-10-25/home.png) | ![Inbox](../screenshots/2026-10-25/inbox.png) |
| ![Runs](../screenshots/2026-10-25/runs.png) | ![Run](../screenshots/2026-10-25/run.png) |
| ![Run usage](../screenshots/2026-10-25/run-usage.png) | ![Standards](../screenshots/2026-10-25/standards.png) |
| ![Standard](../screenshots/2026-10-25/standard.png) | ![Projects](../screenshots/2026-10-25/projects.png) |
| ![Project](../screenshots/2026-10-25/project.png) | ![Triggers](../screenshots/2026-10-25/triggers.png) |
| ![New trigger](../screenshots/2026-10-25/trigger-dialog.png) | ![Setup](../screenshots/2026-10-25/setup.png) |
| ![Settings](../screenshots/2026-10-25/settings.png) | ![Models](../screenshots/2026-10-25/settings-models.png) |
| ![Machines](../screenshots/2026-10-25/settings-machines.png) | |
