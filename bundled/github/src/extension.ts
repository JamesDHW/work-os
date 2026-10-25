import { defineExtension } from "@work-os/sdk/defineExtension";

import { createPullRequestCapability } from "./createPullRequestCapability.ts";
import { createPullRequestCommentCapability } from "./createPullRequestCommentCapability.ts";
import { createPullRequestReviewCapability } from "./createPullRequestReviewCapability.ts";
import { githubConnectionKind } from "./githubConnectionKind.ts";
import { githubTriggerSource } from "./githubTriggerSource.ts";
import { pushBranchCapability } from "./pushBranchCapability.ts";
import { readPullRequestCapability } from "./readPullRequestCapability.ts";
import { readRepositoryCapability } from "./readRepositoryCapability.ts";

export const extension = defineExtension({
  name: "github",
  capabilities: [
    readRepositoryCapability,
    readPullRequestCapability,
    createPullRequestCapability,
    createPullRequestCommentCapability,
    createPullRequestReviewCapability,
    pushBranchCapability,
  ],
  triggerSources: [githubTriggerSource],
  connectionKinds: [githubConnectionKind],
});
