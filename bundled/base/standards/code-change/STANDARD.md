---
id: code-change
describes: A change to a Git repository, from a ticket or a prompt, ready to review as a pull request
consumer: The people who review and merge the pull request
agent: default
capabilities:
  - git.push
  - github.pr.create
checks:
  - name: tests
    command: "if [ -f pnpm-lock.yaml ]; then pnpm run --if-present test; elif [ -f yarn.lock ]; then yarn run --if-present test; elif [ -f package.json ]; then npm run --if-present test; elif [ -f Makefile ] && grep -q '^test:' Makefile; then make test; elif [ -f Taskfile.yml ]; then task test; else echo 'No test command found (package.json, Makefile or Taskfile.yml).'; fi"
  - name: lint
    command: "if [ -f pnpm-lock.yaml ]; then pnpm run --if-present lint; elif [ -f yarn.lock ]; then yarn run --if-present lint; elif [ -f package.json ]; then npm run --if-present lint; elif [ -f Makefile ] && grep -q '^lint:' Makefile; then make lint; elif [ -f Taskfile.yml ] && grep -q 'lint:' Taskfile.yml; then task lint; else echo 'No lint command found.'; fi"
review: required
autonomy: supervised
input: Paste the ticket or say what should change, and in which repository folder.
---
- The change does what the ticket asks and nothing it did not ask for; anything left out is named in the summary.
- It is on a new branch named after the change, never on main or master, and the project's tests and lint pass (the checks run them).
- New behaviour has a test where the project has tests for that kind of code.
- The pull request's title says what changed; its body says why, how to verify it, and links the ticket.
- The summary links the pull request and lists anything the reviewer should look at first.
