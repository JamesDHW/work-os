import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { GITHUB_API_URL, GITHUB_CONNECTION_KIND } from "./github.constants.ts";
import { githubHeaders } from "./githubHeaders.ts";
import { requireGithubAccess } from "./requireGithubAccess.ts";

const CommentSchema = z.object({ html_url: z.string() });

export const createPullRequestCommentCapability = defineCapability({
  id: "github.pr.comment.create",
  connectionKind: GITHUB_CONNECTION_KIND,
  description: "Comment on a pull request's conversation as the connected user. Target: owner/name. Arguments: number, body. The user approves, and may edit, the text.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["body"],
  argumentsSchema: z.object({ number: z.coerce.number().int().positive(), body: z.string().min(1).max(65_536) }),
  execute: async (context) => {
    const access = requireGithubAccess(context.target, context.secret);
    if (access instanceof CapabilityError) return access;

    const response = await context.http.send({
      method: "POST",
      url: `${GITHUB_API_URL}/repos/${access.repository}/issues/${context.arguments.number}/comments`,
      headers: githubHeaders(access.secret),
      body: { body: context.arguments.body },
    });
    if (response instanceof CapabilityError) return response;

    const comment = CommentSchema.safeParse(response.body);
    if (!comment.success) return new CapabilityError(`GitHub answered ${response.status}: ${JSON.stringify(response.body)}`);
    return `Commented on #${context.arguments.number}: ${comment.data.html_url}`;
  },
});
