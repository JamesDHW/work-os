1. Read the ticket or prompt, then the code it touches. If the ask is ambiguous in a way that changes the design, ask one question before writing code.
2. Create a branch for the change: `git switch -c <short-name>` (in a worktree if the folder has other work in progress: `git worktree add ../<short-name> -b <short-name>`).
3. Make the change in small steps, running the project's tests as you go (the commands the checks use: the `test` and `lint` scripts of package.json, a Makefile, or a Taskfile).
4. Add or update tests for the behaviour you changed, in the style of the tests next to it.
5. Commit with a message whose subject says what changed and whose body says why.
6. Push the branch with git.push (target: the branch name), then open the pull request with github.pr.create: title, body with why, how to verify and the ticket link, head the branch, base the default branch.
7. Call complete with the pull request link and what the reviewer should look at first.
