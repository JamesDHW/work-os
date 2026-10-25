#!/usr/bin/env bash
# Throwaway server for the browser end-to-end test: the built web app, a scripted model and a fixed setup code.
set -euo pipefail
# The data folder sits where the CLI of profile "e2e" looks for it with HOME set to this folder, so the spec can run
# `work-os runs list` and the like against this server (e2e/flows/cli.ts).
scratch="${TMPDIR:-/tmp}/work-os-e2e-home-4399"
rm -rf "$scratch"
mkdir -p "$scratch/.work-os/e2e"
trap 'kill "${server_pid:-}" 2>/dev/null || true; rm -rf "$scratch"' EXIT INT TERM
pnpm -s web:build > /dev/null
export WORK_OS_DATA_DIR="$scratch/.work-os/e2e/server" WORK_OS_PORT="4399" WORK_OS_SETUP_CODE="E2E-SETUP-CODE" WORK_OS_DEFAULT_MODEL="scripted/scripted"
export WORK_OS_WEB_DIST="$PWD/apps/web/dist"
export WORK_OS_MASTER_KEY="$(node -e 'process.stdout.write(require("crypto").randomBytes(32).toString("base64"))')"
export WORK_OS_SCRIPTED_RESPONSES="$(cat e2e/scriptedModel.json)"
# D78: a fake transcriber, so the composer's microphone works against Chromium's fake audio device.
export WORK_OS_SCRIPTED_SPEECH="Write hello.txt by voice"
# Triggers: tick every second, poll sources every two, and send GitHub, Slack and calendar requests to the stubs the spec starts.
export WORK_OS_SCHEDULER_TICK_SECONDS="1" WORK_OS_TRIGGER_POLL_SECONDS="2" WORK_OS_HTTP_REWRITES="https://api.github.com=http://127.0.0.1:4501,https://slack.com/api=http://127.0.0.1:4502/api,https://calendar.test=http://127.0.0.1:4503"
node apps/server/src/main.ts &
server_pid=$!
wait "$server_pid"
