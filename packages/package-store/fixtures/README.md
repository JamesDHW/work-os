# Package fixtures

`phase-2-workspace/` is a workspace package as the phase 2 server wrote it (without its `.git` folder): `workos.yaml`
with the bundled packages in `extends`, and a project's `summary.md`. Tests copy it to a temporary folder and run the
phase 3 upgrades on the copy (D71, D74). The project id matches `packages/db/fixtures/phase-2.sqlite`.
