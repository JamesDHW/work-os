---
id: technical-plan
describes: A technical plan for a change, written before the change is made
consumer: The engineers who will build it and the person who decides whether to
agent: default
review: required
autonomy: supervised
input: Describe the change and its constraints. Name the folder to write the plan in, or it goes in docs/plans/.
---
- The plan states the problem and what is out of scope in a few sentences, before any solution.
- It rests on the code as it is: every module, function or table it names exists, or is marked as new.
- It gives at least two options where there is a real choice, with what each costs, and recommends one with a reason.
- The steps are ordered so each one can be built, tested and merged on its own.
- Risks and what would show the plan is wrong are listed, each with how it would be noticed.
- It is one markdown file in the project folder, at the path asked for or docs/plans/<yyyy-mm-dd>-<topic>.md.
