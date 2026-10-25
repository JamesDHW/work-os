---
id: triage-email
describes: A decision about what a new email needs from you
consumer: You, deciding where your attention goes
agent: default
tier: fast
capabilities:
  - email.message.read
  - email.message.label
  - email.draft.create
  - workos.memory.read
  - workos.memory.search
  - workos.inbox.note
review: none
autonomy: draft
input: Started by an email trigger; the prompt names the message's uid, sender and subject.
---
- Each message is classed as reply-needed, FYI or ignore, and the summary says which and why in one sentence.
- The rules in memory note `routing/email` come first; where they are silent, the class follows from what the message asks of you.
- An FYI message leaves one note on Home with the gist in two sentences; nothing else.
- A reply-needed message gets a draft reply saved with email.draft.create, for you to finish and send yourself.
- An ignore message is archived only when the rules say to archive that kind of message; otherwise it is left alone.
