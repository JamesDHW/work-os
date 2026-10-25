1. Load the writing-standards skill. Read one or two existing standards with workos.standard.read to match the workspace's style.
2. Interview the user with ask_user, one question per call, short option labels, never an "other" option:
   1. What is the output, and who consumes it?
   2. One example of a good one, and one of a bad one (a link, a file in the project, or a sentence each).
   3. What would James reject on sight?
   4. Which checks already exist in the projects that will use it (test, lint, build commands), if any?
   5. What may the work touch outside the folder (GitHub, Slack, email, nothing)?
3. Draft STANDARD.md and METHOD.md. Criteria stay observable and within the workspace's line budget; keep the method a short list of steps.
4. Show the draft in your reply and ask with ask_user whether to save it or change something. Change it until the user is content.
5. Only then save with workos.standard.save. The user sees the exact text in the approval and can edit it before approving.
6. Ask with ask_user whether it is "Only for this project" or "Everywhere" (D73). Standards always live in the workspace; for "Only for this project", bind it to this run's project with workos.project.standard.bind, passing the checks from question 4 when that project has them. For "Everywhere", bind nothing: every project can run it.
7. Call complete with a summary of the standard, where it is bound, and the choices you made.
