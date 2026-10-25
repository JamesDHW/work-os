import { defineTriggerSource } from "@work-os/sdk/defineTriggerSource";

import { GITHUB_CONNECTION_KIND, GITHUB_SOURCE_ID, MENTIONED_KIND, POLL_INTERVAL_SECONDS, PR_COMMENTED_KIND, REVIEW_REQUESTED_KIND } from "./github.constants.ts";
import { pollGithub } from "./pollGithub.ts";

export const githubTriggerSource = defineTriggerSource({
  id: GITHUB_SOURCE_ID,
  connectionKind: GITHUB_CONNECTION_KIND,
  description: "Pull requests and comments in the repositories your projects map to (project setting github.repository).",
  signalKinds: [
    { kind: REVIEW_REQUESTED_KIND, description: "Someone asked you to review a pull request." },
    { kind: MENTIONED_KIND, description: "Someone mentioned you in a pull request or issue comment." },
    { kind: PR_COMMENTED_KIND, description: "Someone commented on one of your pull requests." },
  ],
  intervalSeconds: POLL_INTERVAL_SECONDS,
  poll: pollGithub,
});
