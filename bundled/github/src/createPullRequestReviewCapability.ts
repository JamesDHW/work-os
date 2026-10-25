import { CapabilityError } from "@work-os/sdk/CapabilityError";
import { defineCapability } from "@work-os/sdk/defineCapability";
import { z } from "zod";

import { GITHUB_API_URL, GITHUB_CONNECTION_KIND, REVIEW_EVENTS } from "./github.constants.ts";
import { githubHeaders } from "./githubHeaders.ts";
import { requireGithubAccess } from "./requireGithubAccess.ts";

const ReviewSchema = z.object({ html_url: z.string(), state: z.string() });

export const createPullRequestReviewCapability = defineCapability({
  id: "github.pr.review.create",
  connectionKind: GITHUB_CONNECTION_KIND,
  description:
    "Submit a review of a pull request as the connected user. Target: owner/name. Arguments: number, event (APPROVE, COMMENT or REQUEST_CHANGES), body. The user approves, and may edit, the text and the event.",
  effect: "reversible",
  executionSite: "server",
  editableFields: ["body", "event"],
  argumentsSchema: z.object({ number: z.coerce.number().int().positive(), event: z.enum(REVIEW_EVENTS), body: z.string().max(65_536).default("") }),
  execute: async (context) => {
    const access = requireGithubAccess(context.target, context.secret);
    if (access instanceof CapabilityError) return access;

    const response = await context.http.send({
      method: "POST",
      url: `${GITHUB_API_URL}/repos/${access.repository}/pulls/${context.arguments.number}/reviews`,
      headers: githubHeaders(access.secret),
      body: { event: context.arguments.event, body: context.arguments.body },
    });
    if (response instanceof CapabilityError) return response;

    const review = ReviewSchema.safeParse(response.body);
    if (!review.success) return new CapabilityError(`GitHub answered ${response.status}: ${JSON.stringify(response.body)}`);
    return `Reviewed #${context.arguments.number} (${review.data.state}): ${review.data.html_url}`;
  },
});
