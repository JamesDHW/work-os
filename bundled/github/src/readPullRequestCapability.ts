import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { GITHUB_API_URL, GITHUB_CONNECTION_KIND, PAGE_SIZE } from "./github.constants.ts";
import { githubHeaders } from "./githubHeaders.ts";
import { requireGithubAccess } from "./requireGithubAccess.ts";

const PullRequestSchema = z.object({
  number: z.number(),
  title: z.string(),
  body: z.string().nullable(),
  user: z.object({ login: z.string() }),
  head: z.object({ ref: z.string() }),
  base: z.object({ ref: z.string() }),
  html_url: z.string(),
});
const CommentsSchema = z.array(z.object({ user: z.object({ login: z.string() }), body: z.string(), created_at: z.string() }));

export const readPullRequestCapability = defineCapability({
  id: "github.pr.read",
  connectionKind: GITHUB_CONNECTION_KIND,
  description: "Read a pull request: title, description, branches and its conversation. Target: owner/name. Argument: number.",
  effect: "read",
  executionSite: "server",
  editableFields: [],
  argumentsSchema: z.object({ number: z.coerce.number().int().positive() }),
  execute: async (context) => {
    const access = requireGithubAccess(context.target, context.secret);
    if (access instanceof CapabilityError) return access;

    const base = `${GITHUB_API_URL}/repos/${access.repository}`;
    const headers = githubHeaders(access.secret);
    const [pullResponse, commentsResponse] = await Promise.all([
      context.http.send({ method: "GET", url: `${base}/pulls/${context.arguments.number}`, headers }),
      context.http.send({ method: "GET", url: `${base}/issues/${context.arguments.number}/comments?per_page=${PAGE_SIZE}`, headers }),
    ]);
    if (pullResponse instanceof CapabilityError) return pullResponse;
    if (commentsResponse instanceof CapabilityError) return commentsResponse;

    const pullRequest = PullRequestSchema.safeParse(pullResponse.body);
    if (!pullRequest.success) return new CapabilityError(`GitHub answered ${pullResponse.status} for pull request #${context.arguments.number}.`);
    const comments = CommentsSchema.safeParse(commentsResponse.body);
    const thread = comments.success ? comments.data.map((comment) => `- ${comment.user.login} (${comment.created_at}): ${comment.body}`).join("\n") : "(no comments)";

    const { title, body, user, head, html_url: url } = pullRequest.data;
    return `#${context.arguments.number} ${title} by ${user.login} (${head.ref} → ${pullRequest.data.base.ref})\n${url}\n\n${body ?? ""}\n\nConversation:\n${thread}`;
  },
});
