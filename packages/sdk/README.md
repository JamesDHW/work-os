# @work-os/sdk

The public API for work-os packages. A package is a folder with a `workos.yaml`; it may hold Markdown content, and code in `src/extension.ts` that imports only this SDK (and `zod`). Effects — HTTP, credentials, workspace files — are handed to your code by the host; your code never reaches for them itself.

## Three kinds of extension (D71)

work-os has exactly three places a thing can come from. A new setting goes into one of them or into the database; no other configuration file exists.

| Kind | What it is | Where it lives | How a workspace gets it |
| --- | --- | --- | --- |
| **Built-in** | Connectors (connection kinds, their capabilities and trigger sources), the Home agent, the speech service | `bundled/*` in the work-os checkout | Always: every bundled package is in every workspace's chain |
| **Plugin** | A third-party package of code (and usually content) | A folder or Git clone in the server's `packages/` folder | Settings → Packages → Add plugin, which appends it to `extends` in `workos.yaml` — the only use of `extends` |
| **Content** | Standards, agents, skills, memory notes, project files | Markdown with frontmatter, one file per thing, in the workspace package | Edited in the app (or in the workspace package's Git repository) |

The chain a workspace loads is: built-ins (`home`, `base`, then the others by name), then its plugins in `extends` order, then its own package. A later package overrides an earlier one with the same id, so a workspace can always replace a built-in standard or agent with its own copy.

`bundled/slack` is the reference package; every example below is cut from it.

## 1. A built-in: a connector

A connector is a connection kind, the capabilities that use its credential, and optionally a trigger source that polls it. Declare all three in `src/extension.ts`:

```ts
import { defineExtension } from "@work-os/sdk/defineExtension";

export const extension = defineExtension({
  name: "slack",
  capabilities: [readSlackMessagesCapability, draftSlackMessageCapability, sendSlackMessageCapability, addSlackReactionCapability],
  triggerSources: [slackTriggerSource],
  connectionKinds: [slackConnectionKind],
});
```

The connection kind says what to ask for and how to check it, without changing anything (`bundled/slack/src/slackConnectionKind.ts`):

```ts
export const slackConnectionKind = defineConnectionKind({
  kind: "slack",
  label: "Slack",
  help: "Create a Slack app for your workspace, add the bot scopes …, install it, and paste its bot token.",
  fields: [
    { name: "botToken", label: "Bot token", help: "", isSecret: true, isOptional: false, input: "text", placeholder: "xoxb-…" },
    { name: "userToken", label: "User token", help: "Optional.", isSecret: true, isOptional: true, input: "text", placeholder: "xoxp-…" },
  ],
  test: async ({ secret, http }) => { /* sign in, change nothing, return a sentence or a CapabilityError */ },
});
```

A capability declares its effect (`read`, `reversible` or `irreversible`), where it runs and which arguments a person may edit before approving; the host decides whether to ask (D09). It reads the credential through a `CredentialProvider`, so an OAuth credential can replace a pasted one later (D64):

```ts
export const readSlackMessagesCapability = defineCapability({
  id: "slack.message.read",
  connectionKind: "slack",
  description: "Read a channel's latest messages, or a thread when threadTs is given. Target: the channel id.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ threadTs: z.string().optional(), limit: z.number().int().min(1).max(100).default(20) }),
  execute: async (context) => {
    const credential = await slackCredential(context.secret).readCredential();
    if (credential instanceof CapabilityError) return credential;
    // … call Slack through context.http and return text for the agent
  },
});
```

A trigger source polls on a schedule and returns signals (D65); triggers, routing rules and the Home agent all read them:

```ts
export const slackTriggerSource = defineTriggerSource({
  id: "slack",
  connectionKind: "slack",
  description: "Messages in the conversations the Slack token can read.",
  signalKinds: [{ kind: "slack.mentioned", description: "Someone mentioned you." }],
  intervalSeconds: 60,
  poll: pollSlack,
});
```

Built-ins ship in `bundled/`, so this is how work-os itself adds GitHub, Slack, email and calendar. Nobody opts in to them.

## 2. A plugin

A plugin is exactly the same shape — `workos.yaml`, optional `src/extension.ts`, optional content folders — kept outside work-os:

```
my-linear-plugin/
├── workos.yaml          name: linear
├── package.json         with @work-os/sdk and zod as dependencies
├── node_modules/        a plugin with code brings its own
├── src/extension.ts     defineExtension({ name: "linear", connectionKinds: […], capabilities: […], triggerSources: […] })
└── standards/triage-linear-issue/STANDARD.md
```

Add it in Settings → Packages → **Add plugin**, by an absolute folder on the server's machine (linked, so edits show at once) or a Git URL (cloned with `--depth 1`; **Update** pulls it, fast-forward only). **Remove** takes it out of this workspace's `extends`; the installed folder stays, since other workspaces on the server may use it. A plugin's code runs in the server process with the server's access: add only plugins you trust.

## 3. Content

Content is Markdown with frontmatter, one file per thing, and needs no code:

```
standards/<id>/STANDARD.md   frontmatter (agent, autonomy, capabilities, checks, egress, skills) + criteria
standards/<id>/METHOD.md     how the work is best done
agents/<id>/AGENT.md         a preset: model or tier, thinking level, skills, instructions (no permissions, D02)
skills/<id>/SKILL.md         name and description in frontmatter; the body is loaded on demand (D38)
memory/**/*.md               notes with sources (D57)
projects/<id>/PROJECT.md     a project's configuration and summary (D74)
```

A plugin may ship content too (a standard that uses its capabilities, say); the workspace's own copy of the same id always wins. Content edited in the app is committed to the workspace package.
