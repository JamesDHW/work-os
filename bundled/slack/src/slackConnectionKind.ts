import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineConnectionKind } from "@work-os/sdk/defineConnectionKind";

import { callSlack } from "./callSlack.ts";
import { SLACK_CONNECTION_KIND } from "./slack.constants.ts";
import { AuthTestSchema } from "./slackApi.schema.ts";
import { slackCredential } from "./slackCredential.ts";

const signedInAs = async (http: Parameters<typeof callSlack>[0], token: string): Promise<string | CapabilityError> => {
  const body = await callSlack(http, token, "auth.test", {});
  if (body instanceof CapabilityError) return body;

  const auth = AuthTestSchema.safeParse(body);
  if (!auth.success) return new CapabilityError("Slack's auth.test answer did not parse.");
  return `${auth.data.user} in ${auth.data.team}`;
};

export const slackConnectionKind = defineConnectionKind({
  kind: SLACK_CONNECTION_KIND,
  label: "Slack",
  help: "Create a Slack app for your workspace, add the bot scopes channels:history, groups:history, im:history, mpim:history, channels:read, users:read, chat:write and reactions:write, install it, and paste its bot token. Invite the bot to the channels you want read. A user token (xoxp-) also lets it read your direct messages and send as you.",
  fields: [
    { name: "botToken", label: "Bot token", help: "", isSecret: true, isOptional: false, input: "text", placeholder: "xoxb-…" },
    { name: "userToken", label: "User token", help: "Optional.", isSecret: true, isOptional: true, input: "text", placeholder: "xoxp-…" },
  ],
  test: async ({ secret, http }) => {
    const credential = await slackCredential(secret).readCredential();
    if (credential instanceof CapabilityError) return credential;

    const bot = await signedInAs(http, credential.botToken);
    if (bot instanceof CapabilityError) return bot;
    if (credential.userToken === undefined) return `Signed in as ${bot}.`;

    const user = await signedInAs(http, credential.userToken);
    if (user instanceof CapabilityError) return new CapabilityError(`The bot token works (${bot}), but the user token does not: ${user.message}`);
    return `Signed in as ${bot}, reading as ${user}.`;
  },
});
