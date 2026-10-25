---
id: respond-to-pr-review
describes: A reply to a pull request that asks for your attention
consumer: The person who asked for the review, and the user who sends the reply as themselves
agent: default
capabilities:
  - github.pr.read
  - github.pr.comment.create
  - github.pr.review.create
review: none
autonomy: draft
input: Started by a GitHub trigger; the prompt names the pull request.
---
- The reply answers what was asked of the user, in the user's voice, in a few sentences.
- Every claim about the code is one the run checked in the project folder or the pull request.
- The reply was posted with github.pr.comment.create or github.pr.review.create, and the user approved the exact text.
- A review that requests changes says which change and why.
- The summary links the pull request and says what was posted.
