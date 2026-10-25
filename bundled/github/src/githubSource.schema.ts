import { z } from "zod";

export const UserSchema = z.object({ login: z.string() });

export const PullsSchema = z.array(
  z.object({
    number: z.number(),
    title: z.string(),
    html_url: z.string(),
    user: z.object({ login: z.string() }),
    requested_reviewers: z.array(z.object({ login: z.string() })).default([]),
  }),
);

export const IssueCommentsSchema = z.array(
  z.object({
    id: z.number(),
    body: z.string().default(""),
    html_url: z.string(),
    issue_url: z.string(),
    created_at: z.string(),
    user: z.object({ login: z.string() }),
  }),
);

/** What the poller keeps between polls: who the token belongs to, ETags per URL, a comment cursor and open PRs per repository. */
export const PollStateSchema = z.object({
  login: z.string().optional(),
  etags: z.record(z.string(), z.string()).default({}),
  since: z.record(z.string(), z.string()).default({}),
  pulls: z.record(z.string(), z.array(z.object({ number: z.number(), title: z.string(), url: z.string(), author: z.string(), reviewers: z.array(z.string()) }))).default({}),
});

export type PollState = z.infer<typeof PollStateSchema>;
export type CachedPull = PollState["pulls"][string][number];
