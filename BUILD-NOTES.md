# work-os — Build notes (one-shot v1 build)

Running log of the uninterrupted v1 build described in `BUILD.md`. Newest entries at the bottom of each section.

## Environment

- Built in a Linux cloud workspace (Ubuntu 24.04, 2 CPUs, 7 GB RAM), synced to `~/Repos/Personal/work-os` at each milestone.
- Node 24.20.0 (from the `node-linux-x64` npm package, because nodejs.org is blocked by the workspace's egress policy), pnpm 11.27.1.
- Docker Engine available locally, but every public image registry (Docker Hub, MCR, GHCR, ECR Public, Quay) is blocked. Container tests use locally built images (see M3).

## M0 — Preflight

- **architecture-rules** pinned to `eb48638` (GitHub `main`, identical to the local checkout). Installed from GitHub with pnpm.
- **Native test suite** (`ARCHITECTURE_NATIVE_TESTS=1`): 407 passed, 6 failed. No allocator failures in this environment.
  - `no-binding-alias`: 4 valid cases are reported (global `undefined` initialisation and reset, event callback, sibling-scope shadow). Matches LINT-RULE-FINDINGS §3. Left enabled; work-os code never reassigns, so exposure is low.
  - `pure-conditions`: misses `(count++, isReady) ? … : …` (a false negative; harmless here).
  - CLI naming test: fails because the temporary project cannot find the `oxlint-tsgolint` binary. Consumers must list `oxlint-tsgolint` as a direct devDependency (work-os does).
- **Lint and architecture check are one command.** `architecture-check` runs inventory, naming, imports, compiler policy and the full Oxlint profile. `pnpm lint` and `pnpm architecture:check` therefore run the same checker.
- **Suppression placement:** `no-raw-exceptions` reports on the `catch` clause, so its suppression sits on the line before `} catch`.
- **Pi Durable 1.0.2:** API matches the announcement. Relevant findings:
  - Tools use TypeBox schemas (`Type` re-exported from pi-ai); TypeBox stays inside `harness`.
  - `HarnessOptions.env(target)` receives the conversation id and returns any `ExecutionEnv` (FileSystem + Shell). A runner-backed environment is a supported shape.
  - A faux provider (`fauxProvider()` in pi-ai) scripts model responses, including tool calls, for tests.
  - Custom endpoints (LM Studio, gateways) via `createProvider({ baseUrl, headers, ... })`; per-request header transforms exist for attribution.
  - Durable approvals: a tool's `execute()` can wait; on restart a `replay: "safe"` tool reruns, so approval and capability tools are made idempotent by keying their records on the tool task id.
- **Drizzle:** the stable release (0.45.x) has no `node:sqlite` driver (only the 1.0 release candidates do). Decision: Drizzle's `sqlite-proxy` driver over `node:sqlite` `DatabaseSync`. Same schema API; Postgres later.
- **Release ages (D52):** every dependency resolved at a version ≥14 days old except `@earendil-works/*` 1.0.2.

## M3 — Runner, sandbox and egress gateway

- **Drivers:** `docker` (default) runs `devcontainer up` with an app-composed config (`--override-config`), the project folder bind-mounted at `/workspace`, the container on the internal `work-os-egress` network and labelled `work-os.run=<run id>`; tool calls are `docker exec … bash -c`. `unsafeHost` runs commands directly in the project folder and exists for tests and for machines without Docker; it is never chosen implicitly (`WORK_OS_RUNNER_DRIVER=unsafeHost`).
- **Egress gateway:** a container on both the default bridge and the internal network. It accepts CONNECT and plain HTTP proxy requests from registered container IPs to allowlisted hosts on ports 80/443 only, and reports blocked requests, which the runner forwards to the server as `egressBlocked` observations. The control API listens on `127.0.0.1:3129` with a per-runner-process bearer token. Verified here: the internal network has no direct route out, the gateway answers 403 for unlisted hosts, and blocked hosts are reported.
- **Changed files** come from content-hash manifests taken when the environment is first prepared and when the run completes (`.git` and `node_modules` skipped; files over 5 MB compared by size and modification time). A Git diff for the changed paths is added when the folder is a repository. Reopened runs keep their original start manifest, so the review shows everything the run changed.
- **Host commands:** only `git`, run in the project folder with `GIT_TERMINAL_PROMPT=0`; the credential travels per call as an `http.extraHeader` in `GIT_CONFIG_*` environment variables, never on the command line or on disk.
- **Pairing:** `work-os-runner pair <server URL> <code>` exchanges a one-time code (10 minutes) for a runner id and token, stored in `~/.work-os/runner/credentials.json` (0600).
- **Gateway image:** `pnpm egress:image` bundles the gateway with Vite into one file and builds `work-os/egress-gateway:local` from `node:24-alpine`. In this workspace (registries blocked) the image and the dev container image were built from a debootstrapped Ubuntu rootfs; `WORK_OS_NODE_IMAGE` overrides the base.
- **Smoke test:** `pnpm smoke` (`scripts/smoke-host.sh`) drives the public API end to end: setup, pairing, runner, project, run with the scripted model (bash writes `hello.txt`, then `complete`), review, accept. Passed with the host driver and, using local images, with the Docker driver.
- **Not done in M3:** the server ↔ runner link is tested through real processes in the smoke test rather than in-process in Vitest.

## M4 — Web app

- Screens: home (blocking inbox and active runs), inbox with question, approval, review and escalation answers, runs list with a start-run dialog, run page (transcript with live streaming text, steer and follow-up messages, changed files with a coloured diff, capability calls, add a capability, stop), projects with a machine folder browser, project page, standards list and editor, settings (machines and pairing codes, connections, standing approvals, passkeys, push notifications).
- Routes load data in TanStack loaders and return a `LoadResult` (`toFailure` / `toReady`), so a failed request renders an error notice instead of throwing. `useServerEvents` re-runs loaders on every server event.
- Routes import through a `#web/*` subpath import (`apps/web/package.json` `imports`), which TypeScript, Vite and the checker all resolve. This replaces `../../../../` chains (`no-deep-relative-imports`).
- Event handlers are named. During the build, async handlers went through a `startAction` wrapper to satisfy `no-misused-promises`; it was removed after the build (see "Rule changes after the build"). List items pass their id through the element's `value` or `name` attribute so one named handler serves every row (`named-jsx-handlers`).

- Verified in a browser (Playwright, Chromium) against the built app served by the server: every main screen renders in light and dark themes, and the end-to-end test below drives the core loop through the UI.
- After the first browser pass: tool entries in the transcript show a one-line preview of their arguments or output, the run page keeps the message box on finished runs (sending reopens the run, which the server already supports), and the connection-kind list skips capabilities that need no connection.

## M5 — CLI, end-to-end test and lint report

- **CLI** (`apps/cli`, `work-os`): `doctor` checks Node.js, Docker, the egress gateway image, this machine's runner pairing and the server; `pair <server URL> <code>` runs the runner's own pair command (the runner owns its credentials file); `install [--server-only | --runner-only]` writes a LaunchAgent (macOS) or a systemd user unit (Linux) per service and prints the command that starts it. It never starts or loads services itself.
- **End-to-end test** (`pnpm e2e`, `e2e/coreLoop.spec.ts`): Playwright starts a throwaway server with the built web app, a scripted model and a fixed setup code (`scripts/e2e-server.sh`). The test creates the account through the setup screen, pairs a machine from Settings and starts a host-driver runner with the code shown on screen, adds a project through the dialog, starts a run, waits for review, accepts it from the inbox and checks the file on disk. Passes here in about 12 seconds. Set `WORK_OS_CHROMIUM` to use an installed Chromium instead of Playwright's download.
- **Lint report:** `docs/lint-report.md` (findings by rule, every suppression with its reason, rules that never fired, configuration overrides).
- **Docs:** `README.md` (how to run and check it). STYLE.md §7 now records the loader pattern (`LoadResult`, props into screens, `#web/…` imports) and the handler pattern (row ids through `value` or `name`).
- **Final state:** typecheck clean (both programs), `architecture-check` clean, 96 unit tests, `pnpm smoke` passes with the host driver and with the Docker driver (local images), `pnpm e2e` passes.

## After the build — development and installed modes

- **Development:** `pnpm dev:server` (port 4311, `node --watch`, data in `~/.work-os/dev-server`, public origin `http://localhost:5173`), `pnpm dev:web` (Vite on 5173, proxying `/api` and WebSockets to 4311) and `pnpm dev:runner` (credentials in `~/.work-os/dev-runner`). Checked here: setup and sessions through the proxy, server-sent events through the proxy, pairing and a connected runner, and a server restart on an edit inside `packages/`.
- **Installed:** `work-os install` now also writes `~/.work-os/server.env` and `~/.work-os/runner.env` (mode 600, never overwritten), which the services load with `node --env-file-if-exists`. The server's file starts with `WORK_OS_WEB_DIST` pointing at the built app and commented entries for the public origin and model keys. Before this, an installed server would not have served the web app and had no way to receive a model key. Services also get the installing shell's `PATH` through the LaunchAgent or unit itself (Node's env file cannot override a variable launchd already set), because a login service's bare `PATH` misses `docker`, `git` and the `node` that the devcontainer CLI's launcher needs. Checked here by starting the server with the exact command line of a generated unit: it served the web app.

## Rule changes after the build

- **architecture-rules is linked locally** (`"architecture-rules": "link:../architecture-rules"`), so work-os uses the sibling checkout's committed `dist` instead of the pushed GitHub commit. Switch back to a `github:` spec once those commits are pushed. Until then, any architecture-rules commit changes work-os's checks immediately; the layers change below is an example.
- **Generated file types:** `apiTypes` and `webRouteTree` are marked `generated: { reason }` and lost their 13 rule overrides. The TanStack plugin writes its default header again.
- **Configuration files may default-export:** architecture-rules exempts `*.config.ts` (and the `.mts`, `.cts`, `.js`, `.mjs` and `.cjs` forms) from `named-exports`, so the five suppressions are gone.
- `apps/web/vite.config.ts` is now in the root `tsconfig.json`. It was in neither TypeScript program, so it was never type-checked or linted.

- **Async JSX handlers:** architecture-rules configures `no-misused-promises` with `checksVoidReturn: { attributes: false }`. React ignores a handler's return value, and the package's own RULES.md example passes an async `handleSave` to `onClick`. The other checks (conditions, spreads, non-JSX callbacks) stay on. `startAction` is deleted; 26 handlers are passed directly.

- **Row handlers:** `named-jsx-handlers` accepts a call with plain-value arguments, so rows bind their value with `onClick={model.handleRemoveClick(connection.id)}`. The `name`/`value` attribute lookups (`STANDARD_TEXT_FIELDS`, `toStandardTextField`, `APPROVAL_DURATIONS`, the folder picker's `value=""`) are gone.
- **Destructured props:** new rule `destructured-props`; all 40 components destructure their props. Three of them then hid an imported style with a prop of the same name (`Dialog` `title`, `Field` `label`/`hint`, `AppShell` `workspaceName`), so the styled text rendered the prop's value as its class name. TypeScript cannot see it because both are strings; fixed by renaming the styles, and `no-shadow` is now on in architecture-rules so it cannot happen again.
- **No mutable variables:** new rules `no-let` and `no-captured-mutation` (an array, object, `Map` or `Set` may only be changed by the function that created it, except in `*.state.ts` modules). Changes in work-os:
  - The six one-element-array "cells" are gone: the process timeout is `AbortSignal.timeout` (`isTimedOut: signal.aborted`); the egress gateway starts once when its controller is created, and every caller awaits that same start (this also fixes a race in which a second run was told the gateway was ready while it was still starting); the server authenticates a runner during the WebSocket upgrade; the runner link passes its retry count as a parameter and starts egress reporting per connection.
  - Runner-side caches are gone: containers are found by their `work-os.run` label on every call, and the host driver reads the project folder from the run's record on disk.
  - Live state lives in `*.state.ts` modules: `runnerConnections`, `pendingRequests`, `eventBus`, `inboxWaiters`, `pairingCodes`, `challengeStore`, `conversationWatchers`, `containerAddresses`, `outputBuffer` and the gateway's `allowlists`.
  - The CLI reads command output with `stream/consumers` instead of collecting chunks.
  - Tests and the e2e spec turn `no-captured-mutation` off: their fakes record the calls they receive.
- **No in-place array changes:** new rule `no-array-mutation` (an error; `*.state.ts` modules exempt; a reasoned suppression for measured performance cases). Four places changed: checks and database batches run one at a time with `Array.fromAsync`, the runner file system's line reader uses an iterator, and the gateway reads request bodies with `stream/consumers`. `tsconfig.base.json` adds the `ESNext.Array` lib for `Array.fromAsync` (Node 24 has it natively). Tests turn the rule off (their fakes push the calls they record), and so does the e2e spec, because Playwright's `locator.fill` shares a name with `Array.prototype.fill`.
- **Layers configuration (architecture-rules 6d19d2e):** architecture-rules renamed its configuration, and because it is linked locally, work-os broke as soon as that commit landed. `pnpm typecheck` and the Vite dev server failed with "Package subpath is not defined by exports", and `architecture-check` rejected the configuration. Changes:
  - `tsconfig.base.json` extends `architecture-rules/presets/tsconfig.json` (was `architecture-rules/tsconfig.base.json`). The compiler options are identical.
  - `architecture.config.ts` uses `layers` (was `fileTypes`) and `dependencies` (was `imports`). Node built-ins move into `external` with the `node:` prefix. `defaults.naming` and `defaults.rules` become top-level `naming` and `rules`, and the naming cases use the new names (`camelCase`, or `["PascalCase", "camelCase"]` for `pascalOrCamel`).
  - A script compared the normalized configuration before and after for all 30 layers: files, excludes, naming, internal and external dependencies, assets, generated settings and rule overrides. It found no differences.
  - `typescript/no-unsafe-type-assertion` is off by default now, so the two brand-constructor suppressions name only `architecture/no-type-assertions`.

## Deviations from ARCHITECTURE.md

- No `shiki`, `react-diff-view` or `cmdk`. The diff view is a small line-classifying component, code is not syntax-highlighted, and there is no command palette. The file types still allow these packages.
- The CLI's `pair` starts the runner's pair command instead of reimplementing pairing, so the CLI must run from a checkout next to `apps/runner`.
- The server ↔ runner link is tested through real processes (smoke and e2e) rather than in-process in Vitest.

## Known issues

- **Changed files were empty once.** The first Docker-driver smoke run of the final session reported `reviewing` with no changed files although `hello.txt` was written. Five reruns reported the file correctly, and the stored run record of a kept rerun had it. Not reproduced; worth watching on the first real runs.
- **Shutdown warning.** Stopping the server while a runner is connected logs `Failed query: update "runners" set "last_seen_at"`: the database closes before the runner's disconnect handler records the time. Harmless; the next connection updates it.
- **One Docker-driver runner per machine.** Every runner process starts its egress gateway as the container `work-os-egress-gateway` on control port 3129, so a second Docker-driver runner (for example `pnpm dev:runner` beside the installed one) replaces the first one's gateway. Stop the installed runner while developing, or run the development runner with `WORK_OS_RUNNER_DRIVER=unsafeHost`. A per-runner gateway name and port would remove the limit.
- **Peer dependency warning.** `@hono/node-ws` 1.3.1 declares `@hono/node-server ^1.19`; the build uses 2.1.1. WebSockets work (smoke and e2e), but `pnpm install` prints the warning.

## Decisions taken during the run

- **D49 (web data loading)** was still proposed; took the recommendation (loaders + `router.invalidate()` from SSE, no client cache library).
- **`tryCatch` split in two:** `tryCatch` (sync) and `tryCatchAsync` (async) instead of one overloaded function. Overloads need `function` declarations (banned by STYLE.md); two arrow functions keep one way per case without suppressions. STYLE.md examples updated.
- **Optional fields use `exactOptional()`** (zod 4.6) so schemas satisfy the domain types under `exactOptionalPropertyTypes`. Domain types use `field?: T` where a caller may omit a value, `T | null` where absence is known, `T | undefined` where it is not known. Schemas declare `satisfies z.ZodType<DomainType>` so drift is a type error.
- **Runner link is small:** `prepareEnvironment`, `stopEnvironment`, `exec` (with optional stdin), `collectChanges`, `hostCommand` (git only, credential per call) and `listFolders`. Pi Durable's `FileSystem` operations are implemented on the server as shell commands sent through `exec` (base64 for content), so file access happens inside the container with the container's permissions and the runner never maps container paths to host paths. Alternatives considered: a generic file-operation request (14 operations, host path mapping, a second code path for temporary files) and a file server inside the container (needs an agent binary in every image). Cost: one `docker exec` per file operation; acceptable for v1, revisit if latency shows.
- **Run waits for input:** a run whose agent answers without calling `complete` is `waiting` with reason `input` and gets a question in the inbox (the agent's last message), so every blocked run shows up in one place. Added `input` to `WaitingReason`.
- **Agent harness:** one Pi Durable Harness over `durable.sqlite`; each run is an ownerless conversation with a `workos.run` document linking it to the run. Tools: Pi's `read`/`write`/`edit`/`bash` (through the runner-backed environment) plus `ask_user`, `call_capability`, `complete` and `load_skill`. Turn settlement is detected with `waitForIdle()` after each submission and on resume; live progress is reported from the conversation view, throttled to one event per 400 ms. Pi Durable exports no constructor for its branded numeric conversation ids, so `harness/runs/toConversationId.ts` carries the one type-assertion suppression.
- **Scripted model:** `harness/models/createScriptedProvider.ts` wraps pi-ai's faux provider so tests and the end-to-end smoke run without a model key.
- **Observations:** recorded mechanically (questions, refused capabilities, failed checks, rejected reviews, revision requests, blocked egress) for `improve-standard` to use later. v1 does not yet feed them to the agent automatically.
- **HTTP API typing:** every route declares the shared error responses (400/401/403/404/409/500/503) and returns `WorkOsError`s through `respondWithError`, so failures stay values all the way to the response. Hono's typed responses reject readonly arrays and recurse forever on the recursive JSON type, so response mappers copy arrays and nested free-form JSON (run spec, capability arguments, devcontainer, passkey options) is typed as an opaque `JsonObject` (`Record<string, unknown>`) in responses. The recursive `JsonValue` schema also sent the OpenAPI generator into infinite recursion until it was defined once rather than inside the lazy getter.
- **Approval edits are text-only:** `editedArguments` in an approval answer is a string map (D-inbox: editable *text* payloads), which also keeps the recursive JSON type out of request schemas.
- **Runner link authentication:** during the build the runner sent its token in a first `hello` message, on the belief that the platform `WebSocket` client cannot set headers. Node's built-in client does send custom headers (checked after the build), so the token now travels in the upgrade's `Authorization` header and each server-side connection knows its runner from the start.
- **First-run setup:** the server logs a one-time setup code while no account exists; `POST /api/setup` with that code creates the first user, a personal workspace and a session. `WORK_OS_SETUP_CODE` fixes the code for tests. Passkeys are registered after setup and used for every later sign-in.
- **Master key:** read from the OS keychain (`@napi-rs/keyring`), or from `WORK_OS_MASTER_KEY` (base64, 32 bytes) where no keychain exists (CI, Linux servers without a secret service).
- **Default model alias:** new workspace packages set `default: anthropic/claude-sonnet-5-5` unless `WORK_OS_DEFAULT_MODEL` says otherwise. LM Studio models appear as `lmstudio/<model id>` when `WORK_OS_LMSTUDIO_URL` is set.
- **API types:** `pnpm api-types` composes the server against a throwaway data folder, writes `packages/api-types/openapi.json` and runs openapi-typescript. openapi-typescript needs the TypeScript 5 compiler API (TypeScript 7 has no JS API), so `api-types` pins `typescript` 5.9.3 as its own dev dependency. Logged as a dependency addition.
- **Runner credentials file:** the runner token is stored in `~/.work-os/runner/credentials.json` with mode 0600 rather than the OS keychain, because `@napi-rs/keyring` is only listed for `secrets` on the server. Logged under "To verify on your machine".

## Configuration changes to `architecture.config.ts`

- `defaults.rules["unnecessary-conditions"]`: `checkTypePredicates: false` (LINT-RULE-FINDINGS §1, decided before the run). Type predicates over `unknown` are the narrowing contract at boundaries.
- `test.imports.external` += `zod`: SDK tests build argument schemas.
- `harness.imports.external` += `@earendil-works/*/**` subpaths: Pi Durable and pi-ai publish their tools, storage, env and providers as subpath exports.
- `serverApp.imports.external` += `@hono/node-server/**` (static file serving); `serverApp.imports.builtins` += `fs/promises` (create the data folder before opening SQLite).
- `apiTypes.rules`: `max-file-lines-warn`, `readonly-type-properties` and `type-aliases` off for the generated file (the "exempt generated files" rule applied through configuration).
- `projects.tsconfigs` += `apps/web/tsconfig.json`: the web app is a separate TypeScript program (DOM lib, JSX).
- `WEB_CONCEPTS` += `settings`: the settings screen and its sections.
- `WEB_CONCEPTS` += `triggers` (2026-10-25): the Triggers screen. Home stays in the existing `dashboard` concept.
- `e2e.imports.builtins` += `http` (2026-10-25): the GitHub stub the trigger spec starts.
- `webUi.imports.external` += `react-markdown`, `remark-gfm`: the Markdown primitive lives in the UI layer.
- `tooling.imports.internal` += `e2e`: the Playwright config reads the e2e port from `e2e/e2e.constants.ts`.
- `e2e`: covers `e2e/**/*.ts` with `.spec` and `.constants` suffixes, and may use the `child_process`, `fs/promises`, `os` and `path` builtins (the spec starts a runner and creates a scratch project).
- `webRouteTree.rules`: the generated route tree turns off the rules its generated code breaks (interfaces, `as any` casts, mutable maps, re-bound imports, length). The TanStack plugin's default `/* eslint-disable */` header is replaced through `routeTreeFileHeader`, because `reasoned-suppressions` is a mandatory structural check and rejects a file-wide disable.

## Recurring rule conflicts

- **`id-denylist` on `data`** where an external API names a field `data` (OpenAI model lists, WebSocket message events, Hono SSE messages). Suppressed at the single point that touches the external shape, with the API named in the reason.

- **`no-misused-promises` on async handlers.** Every async click or submit handler returned a promise to a `void` prop. Resolved once with `startAction` rather than per-site suppressions. Later replaced: architecture-rules no longer checks JSX props for this, and `startAction` is gone.

## Tool failures

- **Device sync reused a stale file.** Committing a file to the user's machine under the same name as an earlier commit delivered the earlier content (the M2 sync landed the M1 bundle, so the repo looked unchanged). Fix: every sync uses a uniquely named bundle and the device checks its hash before fetching.
- **architecture-check printed `context canceled` once** (after the harness slice) and passed on the immediate rerun. Not reproduced since.

- **A `git checkout` of a file with uncommitted edits** (while looking for a checker option) reverted one earlier configuration change, `projects.tsconfigs` += `apps/web/tsconfig.json`. It was restored from the build log before the M4 commit, and every other change in that file was re-applied.

## Checker observations

- **Reassigned `let` is not reported.** `export let value = 1; value = 2;` passes: `prefer-const` only fires when a binding is never reassigned, and no rule bans `let` itself. STYLE.md bans `let`; the code follows STYLE.md, the checker does not enforce it.

## To verify on your machine

- **Install and run the browser test once:** `pnpm install`, then `pnpm exec playwright install chromium` and `pnpm e2e`.
- **Passkeys from your phone over Tailscale:** WebAuthn needs HTTPS outside `localhost`. Run `tailscale serve --bg 4310` (HTTPS on the Mac's tailnet name, proxied to the server), start the server with `WORK_OS_PUBLIC_ORIGIN=https://<machine>.<tailnet>.ts.net` and `WORK_OS_WEB_DIST=apps/web/dist` (after `pnpm web:build`), then add a passkey on the phone from Settings > Passkeys while signed in on the Mac. Passkeys were not exercised here (no authenticator in a headless browser); the setup flow and sessions were.
- **Push notifications:** after a passkey sign-in on the phone, add work-os to the home screen and use Settings > Notifications. Not exercised here.
- **LM Studio:** `WORK_OS_LMSTUDIO_URL=http://localhost:1234/v1` and `models.default: lmstudio/<model id>` in the workspace's `workos.yaml`. The provider is wired and type-checked; no real model was called in this build (runs used the scripted model).
- **CLI services:** `node apps/cli/src/main.ts install`, then the printed `launchctl bootstrap …` commands. The rendered files are unit-tested; loading them with launchd was not tried here.

- Runner pairing writes `~/.work-os/runner/credentials.json` (mode 0600). Check the mode after `work-os-runner pair`.
- Build the egress gateway image once: `pnpm egress:image` (pulls `node:24-alpine`).
- Docker Desktop for Mac: run the Docker smoke test, `WORK_OS_RUNNER_DRIVER=docker pnpm smoke`. It pulls `mcr.microsoft.com/devcontainers/base:ubuntu-24.04` the first time. Check that a run container cannot reach the internet directly and that an allowlisted host works through the gateway (`curl https://<allowed host>` inside a run).
- macOS keychain: the server asks for keychain access on first start to create its master key. On Linux without a secret service, set `WORK_OS_MASTER_KEY`.
- Model access: set `ANTHROPIC_API_KEY` (or another provider key) or `WORK_OS_LMSTUDIO_URL=http://localhost:1234/v1`, then set the workspace's `models.default` in `~/.work-os/server/workspaces/<id>/workos.yaml` (for example `lmstudio/<model id>`).

## Profiles, the `work-os` command and the dev loop (D53)

- **What changed:** `~/.work-os/<profile>/` holds one installation's settings (`server.env`, `runner.env`), data and logs; the server and runner read `WORK_OS_PROFILE`. The CLI gained `dev`, `setup`, `start`/`stop`/`restart`/`status`/`logs`, `sign-in-code`, `update`, `reset` and `uninstall`, with launchd and systemd behind a `ServiceManager` port. `pnpm dev:*` and `work-os install` are gone; `pnpm dev` and `pnpm work-os` replace them. Model providers live in a `model_providers` table (migration `0001`) with keys in the vault and are applied to pi-ai at runtime; the default model is edited in Settings and committed to `workos.yaml`.
- **Checked here:** `pnpm dev` from an empty home creates the account, signs in, pairs the runner, picks a default model (an Anthropic key in the environment, or LM Studio when it answers) and stops cleanly; a second run signs in without pairing again. `work-os pair` with no arguments pairs the local runner through a sign-in code. The Settings page renders the Models section. `setup --role server --no-start` writes the settings and service file on Linux, where `systemctl --user` then fails for lack of a session bus, as expected in a container. The compiled CLI (`pnpm cli:build`, Bun 1.4) runs `status`.
- **Not checked here:** launchd on a Mac (`setup`, `start`, `stop`), `--expose tailscale`, a Docker-driver `dev`, and the legacy move from `~/.work-os/server` into the `default` profile.
- **Decisions on the way:** ambient credentials (an AWS profile the sandbox happened to have) made pi-ai offer every Bedrock model and the default-model chooser picked one, so only providers saved in Settings or given an API-key variable count; the dev profile keeps a generated master key in `server.env` on Linux (no keychain), never on macOS; the dev loop writes its ports into `dev/server.env` so `status` and `pair` agree with it; `pnpm install` was needed after adding `@work-os/domain` to the CLI, which updated the lockfile.

## Overnight build — 2026-10-25

Built autonomously from `docs/plans/2026-10-25-overnight-build.md`. Decisions D54–D61 and the "Mental model" in `CONTEXT.md` came first; everything else builds on them.

### Environment

- Built in a Linux cloud workspace (2 CPUs, 7 GB), from a copy of the Mac checkout. Commits were made there and brought back to `~/Repos/Personal/work-os` as a Git bundle, so the Mac's `node_modules` (macOS binaries) were never touched.
- Node 24.22.1 (from the `node-linux-x64` npm package; nodejs.org is blocked here), pnpm 11.27.1.
- `architecture-rules` could not be fetched from `codeload.github.com` (blocked). The install used a local clone of the pinned commit `6d19d2e` through a pnpm hook kept outside the repository. The committed lockfile still names the GitHub tarball, and every lockfile change tonight was made with `pnpm install --lockfile-only` against the unchanged pinned entry.
- Playwright 1.63 with a preinstalled Chromium. `pnpm e2e` and `pnpm smoke` run here with the host driver.
- No `ANTHROPIC_API_KEY` and no LM Studio here. Every agent behaviour was exercised with the scripted provider.

### §2.1 The run page jumped to the top

- **Reproduced** with Playwright: the scripted model streams a long answer (`e2e/scriptedModel.json`, "Stream a long answer"). With the page scrolled to 120 px, `window.scrollY` went to 0 about 400 ms later, on the next server event. A MutationObserver showed the page's heading was the same DOM node before and after, and the height did not change. Nothing was unmounted.
- **Cause.** TanStack Router (router-core 1.171) subscribes to `onRendered` and calls `window.scrollTo(0, 0)` whenever `scroll.next` is true. Only a navigation with `resetScroll: false` clears it, and it is set back to true after every render. `router.invalidate()` loads and renders through the same path, so every server event (one every 400 ms while a run streams) scrolled the window to the top.
- **Not the cause:** pending state. `invalidate()` keeps a loaded match `success` unless `forcePending` is set or the match had failed, so `RunScreen` was never unmounted. `defaultPendingMs` is left at its default. `staleTime` does not change what `invalidate` reloads: a match that stays on screen is only reloaded when it is invalid.
- **Fix:**
  1. The window never scrolls. `html`, `body` and `#root` are 100 % high with `overflow: hidden`, and the shell's main area is the page's scroll container, so the router's reset has nothing to move. The main area scrolls to the top when the path changes (`useScrollToTopOnNavigation`, on `onResolved` with `pathChanged`), never on a reload of the same page.
  2. Server events are coalesced (one round per 150 ms; repeats collapse) and filtered: `router.invalidate({ filter })` reloads only the routes whose data the event changes (`ROUTES_BY_EVENT`), and the run page only for its own run.
  3. The run page is a fixed-height layout. The transcript is its own scroll container and follows the bottom while the reader is there (within 24 px), and stays put once they have scrolled up.
- **Test:** `e2e/coreLoop.spec.ts` scrolls the transcript up during a streaming run, waits for two `runUpdated` events and checks the position did not move.
- **Found on the way: the runner could crash with `EPIPE`.** `runProcess` wrote stdin to a command that exited without reading it. With no error listener, the stream error was unhandled and the whole runner process exited. The e2e runner died this way right after the first run, which is also a likely explanation for the known issue "Changed files were empty once": a runner that dies before `collectChanges` answers. Fixed with an error listener on stdin, plus a unit test that pipes 4 MB to `exit 0`.
- **Scripted model:** `WORK_OS_SCRIPTED_RESPONSES` also accepts `{ tokensPerSecond, scripts: [{ match, responses }] }`. The latest user message picks a script, and each model call plays the next step of it, so several conversations (runs, the Home agent) can share one server in e2e. The array form still plays one global queue (the smoke test).

### §2.2 Options in questions

- Options are now selectable chips. Choosing one fills the reply box. Nothing is sent until Send or Enter (Shift+Enter adds a line).
- `ask_user` tells the model the user can always type a free answer, that options are short labels, and that it must not add an "other" option. It gained `allowFreeText` (default true). When false, the reply box is hidden and the server accepts only an offered option (`validateInboxAnswer`).
- Belt and braces: with free text allowed, `removeCatchAllOptions` (domain) drops options such as "Other", "Something else — …" or "None of the above" before the question reaches the inbox. Models add them anyway.
- Question items created before this change have no `allowFreeText`. The API reports them as `true`.

### §2.3 Small things

- Every run records what started it in `spec.trigger` (`manual`, `schedule`, `event`, `homeAgent`). Runs recorded earlier have none and are reported as `manual`. The runs list shows the project, the standard, the trigger ("Manual", "Schedule", "GitHub PR", "Home agent") and a relative time with the absolute time on hover.
- Settings → Connections has a heading, help text for each connection kind, and a primary button.
- The Home sections are part of the §3 overhaul.

### §3.1–3.2 Tokens, primitives and the shell

- **Tokens.** `@work-os/design-tokens` now holds the Vercel-like palette (`vercelDark`, primary, and `vercelLight`), a 12/13/14/16/20/28 type scale (plus 11 px for section labels), 4-based spacing, radii of 6 px (controls) and 8 px (cards), layout sizes and one overlay shadow. Harbour light/dark are gone. Every style was moved to the new names by one mechanical mapping (`ink` → `text`, `line` → `border`, `card` → `raised`, `status.ok` → `status.success`, …).
- **Breakpoints** live in `apps/web/src/ui/breakpoints.constants.ts`, not in the tokens package. Media queries cannot read CSS variables, and the shell and screens may only import `ui/`.
- **Fonts.** Geist Sans and Geist Mono come from the `geist` npm package (1.7.2, the newest release older than 14 days). They are bundled by Vite (no CDN) and declared with `globalFontFace`. Two wrinkles: geist declares `next` as a peer dependency, so `pnpm-workspace.yaml` marks it optional through `packageExtensions` (otherwise pnpm would install Next.js); and its `exports` map hides the font files, so `vite.config.ts` aliases `geist-fonts` to its `dist/fonts` folder. Logged as a dependency addition; the plan asked for this package.
- **Primitives added or reworked in `ui/`:** Button (sizes, `isBusy` with a spinner), Chip, ChoiceChip, Dot, StatusBadge (dot + label), SectionLabel, Table/TableRow/TableCell (sticky header, row hover), Tabs, SplitPane, Composer, CommandPalette, Toast (`showToast`), KeyValue, Timeline, SegmentedControl, Switch, Menu, Kbd, Skeleton, Spinner, RelativeTime. EmptyState is a quiet centred sentence with an optional primary action; dashed boxes are gone.
- **Shell.** A top bar (workspace switcher, project selector, a ⌘K search field, "N waiting" linking to the Inbox, and a user menu with the theme toggle and sign out) and a side rail grouped Work / Define / System. The rail collapses, and remembers that in `localStorage`. ⌘K opens the command palette (go to a section, start a run of any standard, open a standard or a project). `g h`, `g i`, `g r`, `g s`, `g p` and `g ,` go to sections. The palette's "Ask the Home agent" arrives with §4.

### §3.3 Screens: Standards, Projects, Settings

- **Standards** is a table (standard, agent, autonomy, review, checks, capabilities, last run, runs with the accepted share). The numbers come from `GET /api/w/{id}/standard-stats`, one grouped query over `runs`. The editor is two columns: the documents (STANDARD.md, CRITERIA.md, notes) in tabs on the left, the settings form on the right. CRITERIA.md shows a line count against the workspace budget (`standards.criteriaLineBudget` in `work-os.json`, default 25; D58), from `GET /api/w/{id}/standard-settings`.
- **Autonomy (D55)** is a segmented control with a sentence for each rung. It is stored as `autonomy` in STANDARD.md frontmatter (default `supervised`, so existing standards are unchanged) and copied into the run spec. How `decideApproval` reads it:
  - `observe` and `draft`: every reversible external write asks, only "once" is offered, and standing grants are ignored. (`observe` only matters for triggers, which raise an FYI item instead of starting a run; a manual run under `observe` behaves as `draft`.)
  - `supervised`: unchanged (D09).
  - `trusted`: reversible writes go ahead without asking. Irreversible ones still ask, once only.
  Runs recorded earlier have no autonomy in their spec and are treated as `supervised`.
- **Projects** is a table (machine with its online state, folder, environment, run count, last run). A project page shows its facts, its standards as chips and its last ten runs.
- **Settings** has a sub-navigation (General, Models, Machines, Connections, Approvals, Notifications, Passkeys), one route and one loader per section; `/settings` redirects to General. Models has the default model above a providers table, and the provider form is in a dialog. Machines and Approvals are tables. General shows the workspace and the theme, which is now a small shared store (`ui/theme.state.ts`) so the top bar and the setting stay in step. The model tier table joins Models with §6.

### §4 The Home agent

- **One conversation per workspace** in a new `home_conversations` table (migration `0002`): the Pi conversation id and the person who last wrote to it, who is the person the agent acts for when no approval names someone else (D23). The first message creates it from the `home` agent preset; later messages join it, even while it is busy (`followUp`).
- **The Home package** is `bundled/home/` (the planned `chief-of-staff`, renamed). It holds `agents/home/AGENT.md` and the `workos.*` capabilities, and uses only `@work-os/sdk`. It is an *implicit* package: every workspace's chain includes it whatever `workos.yaml` says (`IMPLICIT_PACKAGES` in package-store), so existing workspaces get it without editing their manifest.
- **Tools.** The Home conversation selects one Pi extension, `work-os-home`, with one tool: `use_capability`. It has no shell, no file tools and no `complete`. Run conversations keep the coding tools and the run tools: the harness's default extension selection is now explicit (`settings.extensions`), so installing the Home extension did not add a tool to runs.
- **Capabilities** (`bundled/home/src`): `workos.memory.read`, `workos.memory.search`, `workos.memory.save`, `workos.run.start`, `workos.run.list`, `workos.inbox.list`, `workos.project.list`, `workos.standard.list`. They reach work-os through a new `workos` host service in the SDK (`WorkOsHost`); the package store adapts it from a core port (`WorkOsOperations`) that the server provides once the run operations exist. `workos.run.start` takes a project id or exact name, so a model does not have to look ids up first. `workos.trigger.*` arrives with §5, `workos.usage.read` with §6, `workos.project.summary.read` and the observation reads with §7.
- **Approvals.** The Home agent is treated as a supervised standard of its own (`HOME_STANDARD_ID = home`): reads go ahead, reversible writes ask, and "for this standard" makes later calls quiet (the plan's "always" for memory writes). "For this run" is not offered. The approval item is the proposal (D10): it has no run, shows in the Inbox and in "Needs you" on Home, and the person may edit `project` and `prompt` before approving. Capability calls made by the Home agent are recorded with `run_id` null (the column became nullable in `0002`).
- **D54 in practice:** `workos.standard.save` is now `irreversible`, so changing a standard is always a one-off approval, for runs of `author-standard` and `improve-standard` too.
- **Memory** notes are `memory/<name>.md` or `memory/<folder>/<name>.md` with a `sources:` list in their frontmatter (D57). The caller is always the first source (`home` and the conversation id, or `run` and the run id), with the quoted line the agent gives. Search is a case-insensitive match of every word, line by line. The package path allowlist gained `memory/**` and, for §7, `projects/<id>/summary.md` and `projects/<id>/notes/*.md`.
- **Home screen.** Left: the conversation (the run transcript component) and a composer. Right: a setup checklist until model, machine, project and first run exist; "Needs you" (open items, blocking first, oldest first, answerable inline, five at most); "Moving" (active runs); "Today" (scheduled triggers, from §5). `homeUpdated` server events reload only Home.
- **⌘K** lists "Ask the Home agent: "…"" for any text typed. Pinned items now come after the matches, so Enter still picks the best match.
- **Not done:** after a server restart, a Home conversation that was waiting for an approval resumes (the tool replays and finds its open item), but the page only refreshes on the next event. Observations from corrections to the Home agent's drafts need the observation `source` column of §7.

### §5 Triggers and GitHub

- **Model.** `triggers` (kind, standard, project, autonomy, prompt template, `when` as JSON: a cron, or a source with signal kinds; enabled; created by; last fired), `trigger_firings` (signal, run or FYI item, outcome) and `signals` (unique per workspace, source and external id), migration `0004`. Projects gained `settings` (migration `0003`), a string map such as `github.repository: owner/name`, editable on the project page.
- **Core** `packages/core/src/triggers/`: create, update (validated: the standard and project exist, the cron parses, the source is installed), delete, fire, fire now, preview, list with descriptions and next fire time, `evaluateSchedules`, `receiveSignals` and `pollTriggerSources`. A trigger starts a run exactly as Play does, for the person who created it, with `spec.trigger` set and its own autonomy replacing the standard's (`StartRunInput.autonomy`). Under `observe` it opens a non-blocking FYI inbox item instead (a new `fyi` payload, answered with Acknowledge).
- **Schedules** use `croner` 10.0.1 (core's one external dependency, as `ARCHITECTURE.md` allows; released 2026-02-01). Crons are read in the server's time zone; six fields put seconds first. A schedule fires once its next time after its last firing (or creation) has passed; missed times collapse into one firing. The scheduler ticks every 15 s (`WORK_OS_SCHEDULER_TICK_SECONDS`) and never overlaps ticks.
- **Sources.** `defineTriggerSource` in the SDK; an extension may export `triggerSources`. Sources poll per workspace that has a connection of their kind, at their own interval (`WORK_OS_TRIGGER_POLL_SECONDS` overrides it), and keep their state (ETags, cursors) in the settings table. A poll failure is logged and retried next interval.
- **GitHub** (`bundled/github/`): the source reads, for every project with `github.repository`, open pull requests (with `If-None-Match`) and issue comments since the last poll, and emits `github.reviewRequested`, `github.mentioned` and `github.prCommented`. The first poll does not replay old comments; open review requests count. New capabilities: `github.pr.read`, `github.pr.comment.create` and `github.pr.review.create` (reversible, editable text). New standard `respond-to-pr-review` (`autonomy: draft`, review none).
- **Home agent:** `workos.trigger.list`, `workos.trigger.create`, `workos.trigger.update`, `workos.trigger.delete`; every change is `irreversible`, so it always asks, once (D54).
- **UI.** Triggers under Define (`g t`): a table with an on/off switch, the plain-English schedule ("Every Monday at 09:00"), Fire now, Edit and Delete; a dialog with a live preview (next three times, or the prompt as the last matching signal would fill it); a Signals tab with each payload. The run header links a triggered run to Triggers. Home's Today lists today's scheduled firings.
- **Tests.** e2e: a `*/5 * * * * *` schedule fires a run and is switched off; a GitHub stub (`e2e/githubStub.ts`, plain `node:http` rather than Hono, since e2e code may not import Hono) reports a review request, the trigger starts a draft run, its comment waits for approval in the Inbox, and approving posts to the stub. The server reaches the stub through `WORK_OS_HTTP_REWRITES` (outbound URL prefixes rewritten in the package store's HTTP client; empty in production).
- **Not done:** the event filter language of phase 2 §2 (fields such as `repository` with equals/contains/matches); review comments on diffs (`pulls/comments`) are not polled.

### §6 Model tiers and usage

- **Tiers are aliases.** `fast`, `default` and `capable` are keys of the existing `models` map in `workos.yaml`, not a new `models.tiers` object: every manifest already has `models.default`, so nothing needs migrating, and a tier that is not set falls back to `default` (`withTierFallback`). This is how "an existing default fills all three" is met.
- `AGENT.md` and `STANDARD.md` take an optional `tier:`. The model for a run is the standard's tier, else the agent's tier, else the agent's `model` (`chooseRunModel`, which replaced the direct `resolveModelReference` in run composition). The Home agent preset is `tier: capable`. The standard editor has a "Model tier" select.
- `GET /api/w/{id}/models/tiers` and `PUT …/models/tiers/{tier}`; Settings → Models shows the tier table (model select, "Uses default", "Not served" when no provider serves the model) above the providers, and a 30-day total per provider below them. `PUT …/models/default` still works.
- **Usage** is a `model_usage` table (migration `0005`): one row per assistant message, keyed by its durable entry id, so recording twice is harmless. It is written when a conversation goes idle (the same moment a turn settles), for runs and the Home conversation alike; a long turn appears when it pauses or ends, not token by token. Cost is pi-ai's own estimate from the model's price table (0 for local and scripted models, shown as "—"), rather than a second price table in `models.constants.ts`.
- Shown on: the run page's Usage tab (calls and totals), the Runs table's Tokens column, the Standards table's "Avg tokens / run", Settings → Models (30 days per provider), and the Home agent's `workos.usage.read`.

### §7 Project knowledge, the interview and provenance

- **Project knowledge** lives in the workspace package: `projects/<id>/summary.md` and `projects/<id>/notes/*.md`, each with a `sources:` list and a `saved:` time in its frontmatter. The project page shows the summary and the notes with their sources (a run source links to the run).
- **The summary step.** When a run calls `complete`, a short model call on the `fast` tier folds the run's prompt and reported summary into the previous summary (at most 40 lines) and commits it. It runs beside the checks, never blocks or fails the run, and logs a failure instead. Its usage is recorded against the run. It uses a new `TextModel` port (`models.completeSimple` in the harness), not a Pi conversation, since it has no tools and nothing to resume.
- **Capabilities** (Home package, available to any standard that declares them): `workos.project.summary.read` (read; project by id or name), `workos.project.note.save` (reversible; the caller is the first source), `workos.observation.list` (read; per standard).
- **The interview.** `author-standard/METHOD.md` asks, one `ask_user` at a time: the output and its consumer, a good and a bad example, what James would reject, which checks exist, what it may touch; then drafts, shows the draft and asks before saving. `improve-standard/METHOD.md` reads the observations, groups them, proposes the smallest change, and saves with `hypothesis`, `citedObservations` and `replaces`. The approval for `workos.standard.save` shows the hypothesis, a before/after diff of the criteria and the cited observations; the hypothesis and the cited ids go into the commit message of the standard's new version.
- **Provenance (D57).** Observations gained `source` (run, inbox item, Home conversation, user or unknown), `quote` and `standard_id`, and `run_id` became nullable (migration `0006`). Existing rows get `source: unknown` and their standard from their run. Changing a standard's autonomy records an `autonomyChanged` observation by the person who saved it (D55).

### §3.3 Setup wizard

- `/w/{id}/setup`, reached after the first account is created (and its passkey created or postponed) and from Home's checklist. A rail of five steps on the left; each step can be skipped, and the wizard opens on the first step that is not done. Done-ness is read from the data (models, machines, projects, runs), so Home's checklist and the wizard always agree.
- **Add a model** shows the tier table once a provider serves models, and the provider form; saving a provider is its test, since the models it serves appear right away. A separate "Test without saving" endpoint was not built.
- **Pair this machine** is the Machines section (the command with its pairing code, and the machine turning Online as the runner connects). **Add a project** is the existing dialog with the folder picker. **Start with a standard** offers Run for `task` and `author-standard`, and, when a GitHub connection exists, creates the "Reply to PR review requests" trigger in one click.
- The e2e core loop now goes through the wizard instead of Settings and Projects.
- **Not built from §3.4:** skeleton rows (route loaders finish before a screen renders, so there is no partial table to hold space for), and Enter-to-submit in every dialog (the composer, replies and sign-in forms do; the trigger and provider dialogs need their button).

### To verify on your machine (overnight build)

- **Migrations 0002–0006 on your real database.** They add tables and columns and rebuild `capability_calls` and `observations` (nullable `run_id`; observations get `source: unknown` and their standard from their run). Back up `~/.work-os/<profile>/server/work-os.sqlite` first, start the server once, and check that old runs, inbox items and approvals still show.
- **The Home agent with a real model** (`tier: capable`, so set the `capable` tier in Settings → Models, or it uses your default). Ask it what is running, to remember a preference, and to start a run; each write should arrive as an approval in "Needs you".
- **GitHub polling with your token.** Add a GitHub connection, set `github.repository` on a project, create the "Reply to PR review requests" trigger (Triggers, or the last step of setup), and ask someone to request your review. Polling is every 2 minutes; `WORK_OS_TRIGGER_POLL_SECONDS` shortens it. Mentions and comments are read from the first poll onwards, not from history.
- **Schedules in your time zone.** Crons are read in the server's local time; check that a "0 9 * * 1" trigger fires at 09:00 on the Mac.
- **The project summary step** costs one `fast`-tier call per completed run. Set `fast` to a small local model if you do not want it on your default model.
- **Light theme** on the new screens (Triggers, setup, Settings sections); screenshots here are dark only.

## Phase 2 — 2026-10-25

Work from `docs/plans/2026-10-25-phase-2.md`, on `overnight-build` after the phase 1 report commit. Decisions are D62–D67 (from the plan's table) and D68 (the implicit Home package, which phase 1 recorded as D62 and which was renumbered so the plan's numbers hold).

### §2 Trigger filters, signals and routing for the Home agent

- **Filters** are `when.filters` on event triggers: field (`repository`, `channel`, `from`, `subject`, `labels`, `isDirect`, `mentionsMe`), operator (`equals`/`contains` ignoring case, `matches` as a JavaScript regex) and value; all must hold. They are documented in `docs/trigger-filters.md`, which also says what each source puts in each field. The API refuses an invalid pattern (zod refine) and `validateTrigger` refuses it for triggers the Home agent creates. Triggers saved before filters existed read as having none (the stored JSON type makes `filters` optional; the domain type does not).
- **The editor preview** now lists which of the source's last 50 signals the kinds and filters keep ("Matches 1 of the last 3 signals", up to five titles), and an invalid pattern shows as the preview's problem with Save disabled. Projects are not considered in the preview.
- **`workos.signal.list`** (read) lists recent signals or, with `unrouted: true`, the origins no project claims. **`workos.routing.save`** (reversible, asks) writes `memory/routing/<name>.md`: the usual memory-note frontmatter (sources, saved) plus `route: { source, field, operator, value, project }`.
- **Routing applies when signals arrive**: `receiveSignals` reads the rules only when a draft has no project, and places the signal by the first rule (name order) of its source whose filter holds. Rules do not re-place signals already stored; Home's "Not in a project" list leaves out origins a rule now covers.
- **Home** shows "Not in a project" (only when there is something in it): each origin (the repository, else the channel, else the sender's domain) with a Route button that asks the Home agent, in the chat, which project it belongs to. The agent does not watch for new origins on its own; asking is the person's click, so no model call happens unprompted.
- e2e specs now register flows from `e2e/flows/*.ts` in the one serial spec, so later phase 2 tests share the signed-in page without growing `coreLoop.spec.ts` past a line each.

### §3.1 Slack, and connection kinds (§3.4)

- **Connection kinds** are declared by packages (`defineConnectionKind` in `sdk`: kind, label, help, fields, `test`) next to their capabilities and trigger sources; GitHub declares one too. A kind with one field stores that value as the secret (so GitHub tokens are unchanged); a kind with several stores them as one JSON object. Adapters read it through `pastedCredential(secret, schema)` — the `CredentialProvider` of D64, which an OAuth provider can replace later. `POST /connections` takes either `secret` (the CLI and older clients) or the kind's `fields`.
- **Settings → Connections** is one card per kind the workspace's packages declare: its connections with **Test** (signs in, changes nothing; the answer shows under the connection) and Remove; for kinds with a trigger source, the last poll time, the number of new signals, the last error, and **Poll now**; and **Add**, a dialog with the kind's fields. Poll state now records `lastError` and `lastSignalCount` beside `lastPolledAt`.
- **Slack** (`bundled/slack`, in `DEFAULT_EXTENDS` for new workspaces): bot token plus optional user token (which, when present, is used for reading and sending, so it reads your DMs and sends as you). The poller uses `users.conversations` (the token's channels and DMs, first 200, no pagination), `conversations.history` from a per-channel cursor, and `conversations.replies` for up to 20 threads you wrote in. Each conversation starts at the first poll — no history replay. Signals `slack.mentioned`, `slack.dm`, `slack.threadReply`, with the filter fields (`channel`, `from`, `subject`, `isDirect`, `mentionsMe`) and a permalink built from the team URL. A project's `slack.channel` setting (id, name or #name) places a channel in it; otherwise routing rules do. Author names are looked up once with `users.info` and cached in the poll state.
- Capabilities `slack.message.read`, `slack.message.draft` (records the draft in the transcript, no external effect), `slack.message.send` (reversible, text editable), `slack.reaction.add`. Standard `reply-to-slack` (`autonomy: draft`).
- **Existing workspaces** extend `base` and `github` only: add `slack` (and later `email`, `calendar`) to `extends:` in the workspace's `workos.yaml`, or through Settings → Packages once that exists.
- e2e: a Slack stub (`e2e/slackStub.ts`, port 4502, through `WORK_OS_HTTP_REWRITES`) delivers one mention; the test adds the connection through the new UI, tests it, approves the drafted reply and sees it posted, then routes the channel from Home through the Home agent.

### §3.3 Calendar, and the agenda on Home

- **Calendar** (`bundled/calendar`, in `DEFAULT_EXTENDS`): one connection holds every private ICS address, one per line, optionally `Label | address`; `webcal:` is fetched as `https:`. Parsed with **`ical.js` 2.2.1** (Mozilla's, no dependencies, released 2025-08-08; chosen over `node-ical`, whose current releases are under 14 days old and which pulls in a Temporal polyfill). Its bundled `types.d.ts` leaves `getOccurrenceDetails` untyped, so moved occurrences (`RECURRENCE-ID`) are matched to their series by hand. Recurring events are expanded from the series start, at most 3,000 occurrences per event per poll; time zones defined in the file are registered before reading.
- The poller (every 10 min) reports `calendar.eventStarting` (a timed event starts within 15 minutes) and `calendar.eventAdded` (an event UID not seen before in the next 48 hours; the first poll only records what is there). Filter fields: `channel` is the calendar label, `subject` the summary, `from` the organiser. Read capability `calendar.events.read` (a range, up to 31 days). No calendar standard: the daily brief (§5) is what reads it.
- **Agenda**: a trigger source may now return `agenda` entries (sdk `AgendaEntry`) with a poll; work-os keeps the latest per workspace and source (a settings row) and serves `GET /agenda?from&to`. Home's **Today** shows the browser's today as a strip of events, the one under way or next outlined in the accent colour, above the schedules that fire today. The Home agent gets today's calendar (server time zone) appended to every message in a `<workos-context>` block that the transcript strips, and has `workos.agenda.read` for other days.
- e2e: a calendar stub (port 4503, `https://calendar.test`) serves one event starting ten minutes after each request; the test adds the connection, tests it, sees the observe trigger's FYI item for "Starting soon: Team sync" and the event outlined in Today.

### §3.2 Email

- **`bundled/email`** (in `DEFAULT_EXTENDS`) uses **`imapflow` 2.4.0** (released 2026-10-10) and **`nodemailer` 10.1.0** (2026-10-10), with `@types/nodemailer` 8.0.2 (2026-09-15) — the newest releases at least 14 days old; both are by the same author and are the usual Node IMAP/SMTP clients. They are imported only by `bundled/email` (the `extension` layer's allowed externals now name them, plus `ical.js`). `sdk` gained `attempt`/`attemptAsync` so packages can call throwing libraries without their own try/catch.
- Connection fields: IMAP host and port (993 = TLS), username, app password, optional SMTP host (defaults to the IMAP host) and port (465 = TLS; other ports upgrade with STARTTLS when offered), and an optional address when it is not the username. **Test** signs in to IMAP (STATUS of INBOX: messages and unread) and SMTP (`verify`), and says which half failed.
- The poller (every 2 min) opens INBOX by UID: the first poll, or a changed UIDVALIDITY, only records where the inbox ends; later polls fetch `lastUid+1:*` (filtered again, since `n:*` returns the newest message even when older), up to 50 per poll, each **only to its first 16 KB** (`BODY.PEEK[]<0.16384>`), so attachments are never downloaded and nothing is marked read. Headers and the plain text are parsed in the package (`parseMessage`: RFC 2047 words, folded headers, quoted-printable and base64, the first text/plain part, tags stripped from HTML-only mail). Signal `email.received`: from, to, cc, subject, the first 2 KB of text, message id, references, uid; `isDirect` when your address is in To.
- Capabilities: `email.message.read` (one message to 256 KB), `email.draft.create` (reversible; composes with nodemailer's MailComposer and APPENDs to the \Drafts folder, or `Drafts`), `email.message.send` (**irreversible**: asks every time, subject and body editable; `In-Reply-To` and `References` set for replies), `email.message.label` (archive to \Archive or `Archive`, mark read, or move to a folder).
- Standards `reply-to-email` (draft) and `triage-email` (`fast` tier): classes a message as reply-needed, FYI or ignore by memory note `routing/email` first, leaves an inbox note for FYI with the new **`workos.inbox.note`** (an FYI item from a run or the Home agent, origin `agentNote`, no approval: it changes nothing outside work-os), and saves a draft reply for reply-needed.
- Each IMAP use is its own connection (sign in, lock the folder, work, release, sign out): polls are minutes apart, so a pooled connection would sit idle.
- e2e: `e2e/mailStub.ts` is a small IMAP server (ports 4504) and SMTP server (4505) — enough of both protocols for imapflow and nodemailer, including literals and AUTH PLAIN. Its INBOX receives one message from its second SELECT, so the first poll sees an empty inbox. The test adds the connection, tests it, approves the drafted reply, and checks the subject and text that reached SMTP.

### §4 The secret boundary (D67, D69) and project connections

- **What is protected.** At run start the server hashes the credentials of the connections the run's declared capabilities use (the whole secret, each string field of a multi-field one, and each without spaces), salted with a token new for the run, and sends only the hashes, the salt, the environment's secret file names and `inspectTls` with `prepareEnvironment`. The runner (Docker driver) adds the project folder's own: files named like `.env`, `.env.*`, `*.env`, `*.pem`, `*.key`, `id_rsa`/`id_ecdsa`/`id_ed25519`, `credentials(.json)`, `secrets.json`, `.npmrc`, `.netrc`, `.pypirc` (or the environment's `customizations.workos.secretFiles`), outside `.git` and `node_modules`, up to 100 files of 64 KB. From each it takes assignment values, PEM lines and JSON strings that look like keys (16–128 characters, no spaces, at least two character classes). Values never leave the machine they are on.
- **What the gateway does.** It hashes every 16–128-character token (and each side of `=` or `:` inside one) in a request's path, headers and body and replaces matches with `[masked]`, recording `{run, host, origin}` — never the value. The runner drains those like blocked hosts and the server records `egressMasked` observations. Plain HTTP is always checked. HTTPS is checked only when the environment sets `inspectTls` and the gateway has `openssl` (D69); otherwise it is tunnelled unread. Bodies over 10 MB from a protected run are refused (413).
- **Verified here:** the masking proxy end to end in `apps/egress-gateway/src/maskingProxy.test.ts` — a plain request and an intercepted HTTPS request (local servers, the gateway's own authority, openssl from this container) both arrive with `[masked]` in place of the secret in path, header and body. **Not verified:** the gateway image with openssl, a Docker run container trusting the authority, and real tools through it — Docker has no daemon in this session. The e2e suite runs the host driver, which has no gateway, so there is no masking e2e test.
- **Run page → Boundary** lists hosts the gateway blocked, each with **Allow for <standard>** (adds it to the standard's egress), and masked secrets by origin and host, with a line saying whether HTTPS is inspected for this run's environment.
- **Projects** can now change environment and connections after creation (`PATCH /projects/{id}`), and set a Slack channel. Per kind, a chosen connection is the only one the project's runs use; a kind with none chosen uses the workspace's first, so adding a new kind of connection never breaks an older project. (This is what `findConnectionSecret` already did; it is now editable.) The Standards editor does not filter capabilities by project, since every kind remains available to every project under this rule.
- **`work-os doctor`** has a "Secret masking" line: whether the gateway container is running and whether its image has openssl for HTTPS inspection.

### §5 Daily-use standards

- In `bundled/base/standards/`, each with a `METHOD.md` and `autonomy: supervised`: **`code-change`** (a branch, the project's own tests and lint as checks, `git.push`, `github.pr.create`), **`technical-plan`** (a markdown plan in `docs/plans/` unless told otherwise), **`review-pull-request`** (`github.pr.read`, `github.pr.review.create`), **`write-post`** (from past posts and memory note `voice`; writes `posts/drafts/…`, no external capability) and **`daily-brief`** (`fast` tier; calendar, inbox, runs and signals since yesterday morning; saved as memory note `briefs/<date>` and left as one inbox note).
- `code-change`'s checks discover the commands: the `test`/`lint` scripts through pnpm, yarn or npm by lockfile, else `make test`/`make lint` when the Makefile has the target, else `task test`/`task lint`; a project with none passes with a line saying so. The commands are in the standard, so they are in every run's spec.
- Triggers are database rows, not package files, so the daily brief's schedule is offered rather than shipped: the setup wizard's last step has **Daily brief · Turn on**, which creates "Daily brief" at `0 8 * * 1-5` (weekdays, server time) on the first project. Its memory save asks the first time; approve it for the standard to stop that.
- The setup wizard's starters now include `code-change` and `technical-plan`.
