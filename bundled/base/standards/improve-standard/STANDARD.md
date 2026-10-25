---
id: improve-standard
describes: An improved version of an existing standard
consumer: The people who start runs with that standard
agent: default
skills:
  - writing-standards
capabilities:
  - workos.standard.read
  - workos.standard.save
  - workos.observation.list
  - workos.project.standard.bind
review: required
input: Name the standard and what went wrong or could be better.
---
- The change addresses the problems the user described or the observations show, and each change cites the observation ids it rests on.
- The proposal states its hypothesis: what should go better, and why this change would do it.
- Criteria that still work are kept as they were.
- The improved standard still describes one kind of output for one consumer.
- The new version was saved with workos.standard.save and the user approved the text.
