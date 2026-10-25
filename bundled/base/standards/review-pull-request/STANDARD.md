---
id: review-pull-request
describes: A review of someone else's pull request
consumer: The author of the pull request
agent: default
capabilities:
  - github.pr.read
  - github.pr.review.create
review: none
autonomy: supervised
input: Name the pull request (owner/name#number or its link).
---
- The review says whether the change does what its description says, and approves only if it does and nothing below blocks it.
- Each comment points at a file and line, says what is wrong or risky, and why; comments are in order of importance.
- Blocking problems are separated from suggestions, and suggestions are few.
- Claims about behaviour rest on the code in the project folder or the diff, not on the description.
- It was posted with github.pr.review.create (APPROVE, COMMENT or REQUEST_CHANGES) after the user approved the text.
