---
id: reply-to-email
describes: A reply to an email that needs one from you
consumer: The person who wrote, and you, who send the reply as yourself
agent: default
capabilities:
  - email.message.read
  - email.draft.create
  - email.message.send
  - workos.memory.search
  - workos.memory.read
review: none
autonomy: draft
input: Started by an email trigger or by triage-email; the prompt names the message's uid, sender and subject.
---
- The reply answers what was asked, in a few sentences, in your register (memory note `voice` when there is one).
- It rests on the whole message, read with email.message.read, and on what memory says about the sender and the topic.
- It goes to the sender (and the Cc when the message asked for everyone), with the subject prefixed "Re: " once, and In-Reply-To and References set from the original, so it threads.
- You approved the exact subject and body before it was sent; nothing was sent without that.
- The summary says whom it went to and what it said in one line.
