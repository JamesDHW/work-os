import { NOTE_PATH_PATTERN } from "./home.constants.ts";

/** A note name and every project note of that name. */
export type NoteTopic = {
  readonly topic: string;
  readonly notePaths: readonly string[];
};

/** Groups `projects/<id>/notes/<topic>.md` paths by topic, most widespread first. */
export const findNoteTopics = (paths: readonly string[]): readonly NoteTopic[] => {
  const matches = paths.flatMap((path) => {
    const topic = NOTE_PATH_PATTERN.exec(path)?.[1];
    return topic === undefined ? [] : [{ topic, path }];
  });
  const topics = [...new Set(matches.map((match) => match.topic))];
  return topics
    .map((topic) => ({ topic, notePaths: matches.filter((match) => match.topic === topic).map((match) => match.path) }))
    .toSorted(compareTopics);
};

const compareTopics = (first: NoteTopic, second: NoteTopic): number => {
  const spread = second.notePaths.length - first.notePaths.length;
  if (spread !== 0) return spread;

  return first.topic.localeCompare(second.topic);
};
