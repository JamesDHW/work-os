---
id: reply-to-slack
describes: A reply to a Slack message that asks for your attention
consumer: The person who wrote to you, and you, who send the reply as yourself
agent: default
capabilities:
  - slack.message.read
  - slack.message.draft
  - slack.message.send
  - slack.reaction.add
  - workos.memory.search
  - workos.memory.read
review: none
autonomy: draft
input: Started by a Slack trigger; the prompt names the channel and the message.
---
- The reply answers what was asked, in a few sentences, in your register (memory note `voice` when there is one).
- It rests on the thread and the channel's recent messages, not on the one message alone.
- What memory says about the person or the topic is used, and nothing is claimed that memory or the thread does not support.
- The reply was sent with slack.message.send in the same thread, and you approved the exact text.
- The summary links the message and says what was sent.
