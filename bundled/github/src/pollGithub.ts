import { CapabilityError } from "@work-os/sdk/CapabilityError";
import type { SignalDraft, TriggerSourcePoll, TriggerSourcePollResult } from "@work-os/sdk/defineTriggerSource";
import type { HttpResponse } from "@work-os/sdk/HostServices";

import { GITHUB_API_URL, MENTIONED_KIND, PAGE_SIZE, PR_COMMENTED_KIND, REPOSITORY_PATTERN, REPOSITORY_SETTING, REVIEW_REQUESTED_KIND } from "./github.constants.ts";
import { githubHeaders } from "./githubHeaders.ts";
import { IssueCommentsSchema, PollStateSchema, PullsSchema, UserSchema, type CachedPull, type PollState } from "./githubSource.schema.ts";

type RepositoryPoll = {
  readonly repository: string;
  readonly projectId: string;
};

type Fetched = { readonly kind: "changed"; readonly response: HttpResponse } | { readonly kind: "unchanged" };

// Review requests for the token's user, mentions of them in comments, and comments on their own pull requests, for
// every repository a project maps to. ETags keep unchanged lists cheap; comments are read from the last poll onwards,
// so the first poll does not replay a repository's history.
export const pollGithub = async (poll: TriggerSourcePoll): Promise<TriggerSourcePollResult | CapabilityError> => {
  const state = readState(poll);
  const login = await knownLogin(poll, state);
  if (login instanceof CapabilityError) return login;

  const repositories = poll.projects.flatMap(toRepositoryPoll);
  const results = await Promise.all(repositories.map((repository) => pollRepository(poll, { ...state, login }, repository)));
  const failure = results.find((result) => result instanceof CapabilityError);
  if (failure !== undefined) return failure;

  const polled = results.filter((result): result is RepositoryResult => !(result instanceof CapabilityError));
  const nextState = {
    login,
    etags: { ...state.etags, ...Object.fromEntries(polled.flatMap((result) => Object.entries(result.etags))) },
    since: { ...state.since, ...Object.fromEntries(polled.map((result) => [result.repository, poll.now])) },
    pulls: { ...state.pulls, ...Object.fromEntries(polled.map((result) => [result.repository, result.pulls])) },
  };
  return { signals: polled.flatMap((result) => result.signals), state: nextState };
};

const readState = (poll: TriggerSourcePoll): PollState => {
  const parsedState = PollStateSchema.safeParse(poll.state);
  return parsedState.success ? parsedState.data : PollStateSchema.parse({});
};

const knownLogin = async (poll: TriggerSourcePoll, state: PollState): Promise<string | CapabilityError> => {
  if (state.login !== undefined) return state.login;

  return readLogin(poll);
};

const toRepositoryPoll = (project: TriggerSourcePoll["projects"][number]): readonly RepositoryPoll[] => {
  const repository = project.settings[REPOSITORY_SETTING] ?? "";
  if (!REPOSITORY_PATTERN.test(repository)) return [];

  return [{ repository, projectId: project.id }];
};

const readLogin = async (poll: TriggerSourcePoll): Promise<string | CapabilityError> => {
  const response = await poll.http.send({ method: "GET", url: `${GITHUB_API_URL}/user`, headers: githubHeaders(poll.secret) });
  if (response instanceof CapabilityError) return response;

  const user = UserSchema.safeParse(response.body);
  if (!user.success) return new CapabilityError(`GitHub answered ${response.status} when asked who the token belongs to.`);

  return user.data.login;
};

type RepositoryResult = {
  readonly repository: string;
  readonly signals: readonly SignalDraft[];
  readonly etags: Readonly<Record<string, string>>;
  readonly pulls: readonly CachedPull[];
};

const pollRepository = async (poll: TriggerSourcePoll, state: PollState & { readonly login: string }, target: RepositoryPoll): Promise<RepositoryResult | CapabilityError> => {
  const base = `${GITHUB_API_URL}/repos/${target.repository}`;
  const pullsUrl = `${base}/pulls?state=open&per_page=${PAGE_SIZE}`;
  const commentsUrl = `${base}/issues/comments?per_page=${PAGE_SIZE}&since=${encodeURIComponent(state.since[target.repository] ?? poll.now)}`;
  const [pullsFetch, commentsFetch] = await Promise.all([fetchWithEtag(poll, state, pullsUrl), fetchWithEtag(poll, state, commentsUrl)]);
  if (pullsFetch instanceof CapabilityError) return pullsFetch;
  if (commentsFetch instanceof CapabilityError) return commentsFetch;

  const pulls = pullsFetch.kind === "changed" ? toCachedPulls(pullsFetch.response) : (state.pulls[target.repository] ?? []);
  const comments = commentsFetch.kind === "changed" ? IssueCommentsSchema.safeParse(commentsFetch.response.body) : null;
  const signals = [
    ...pulls.filter((pull) => pull.reviewers.includes(state.login)).map((pull) => reviewRequested(target, pull, state.login, poll.now)),
    ...(comments?.success === true ? comments.data.flatMap((comment) => commentSignal(target, comment, pulls, state.login)) : []),
  ];
  return { repository: target.repository, signals, etags: { ...etagOf(pullsUrl, pullsFetch), ...etagOf(commentsUrl, commentsFetch) }, pulls };
};

const fetchWithEtag = async (poll: TriggerSourcePoll, state: PollState, url: string): Promise<Fetched | CapabilityError> => {
  const etag = state.etags[url];
  const headers = etag === undefined ? githubHeaders(poll.secret) : { ...githubHeaders(poll.secret), "if-none-match": etag };
  const response = await poll.http.send({ method: "GET", url, headers });
  if (response instanceof CapabilityError) return response;
  if (response.status === 304) return { kind: "unchanged" };
  if (response.status !== 200) return new CapabilityError(`GitHub answered ${response.status} for ${url}.`);

  return { kind: "changed", response };
};

const etagOf = (url: string, fetched: Fetched): Readonly<Record<string, string>> => {
  if (fetched.kind === "unchanged") return {};

  const etag = fetched.response.headers["etag"];
  return etag === undefined ? {} : { [url]: etag };
};

const toCachedPulls = (response: HttpResponse): readonly CachedPull[] => {
  const pulls = PullsSchema.safeParse(response.body);
  if (!pulls.success) return [];

  return pulls.data.map((pull) => ({
    number: pull.number,
    title: pull.title,
    url: pull.html_url,
    author: pull.user.login,
    reviewers: pull.requested_reviewers.map((reviewer) => reviewer.login),
  }));
};

const reviewRequested = (target: RepositoryPoll, pull: CachedPull, login: string, now: string): SignalDraft => ({
  kind: REVIEW_REQUESTED_KIND,
  externalId: `${target.repository}#${pull.number}:review-requested:${login}`,
  title: `Review requested: ${pull.title} (${target.repository}#${pull.number})`,
  url: pull.url,
  projectId: target.projectId,
  payload: { repository: target.repository, number: pull.number, title: pull.title, author: pull.author },
  occurredAt: now,
});

type IssueComment = ReturnType<typeof IssueCommentsSchema.parse>[number];

const commentSignal = (target: RepositoryPoll, comment: IssueComment, pulls: readonly CachedPull[], login: string): readonly SignalDraft[] => {
  if (comment.user.login === login) return [];

  const number = Number(/\/issues\/(\d+)$/u.exec(comment.issue_url)?.[1] ?? Number.NaN);
  const payload = { repository: target.repository, number, author: comment.user.login, body: comment.body, commentId: comment.id };
  const signal = { externalId: `comment:${comment.id}`, url: comment.html_url, projectId: target.projectId, payload, occurredAt: comment.created_at };
  if (comment.body.includes(`@${login}`)) {
    return [{ ...signal, payload: { ...payload, mentionsMe: true }, kind: MENTIONED_KIND, title: `${comment.user.login} mentioned you on ${target.repository}#${number}` }];
  }

  const isOnOwnPull = pulls.some((pull) => pull.number === number && pull.author === login);
  return isOnOwnPull ? [{ ...signal, kind: PR_COMMENTED_KIND, title: `${comment.user.login} commented on your pull request ${target.repository}#${number}` }] : [];
};
