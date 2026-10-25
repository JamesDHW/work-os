---
id: write-post
describes: A short post for LinkedIn or a blog, in your voice, from a topic or notes
consumer: The people who follow you, and you, who publish it yourself
agent: default
capabilities:
  - workos.memory.read
review: required
autonomy: supervised
input: Give the topic or notes, and the folder of your past posts if it is not posts/.
---
- It sounds like the past posts in the folder and the memory note `voice`: their length, sentence length, register and how they open.
- It makes one point, stated in the first two lines, and supports it with something concrete (a number, an example, a story).
- It has no claims that the notes or the past posts do not support, and no hashtags beyond what the past posts use.
- It ends with a line that invites a reply, as the past posts do, or without one if they do not.
- It is one markdown file, posts/drafts/<yyyy-mm-dd>-<slug>.md unless another path was asked for. Nothing is published.
