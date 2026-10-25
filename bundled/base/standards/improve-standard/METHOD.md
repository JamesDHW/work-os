1. Load the writing-standards skill. Read the current standard with workos.standard.read.
2. Read what went wrong with workos.observation.list (target: the standard id). Group the observations by kind: refused calls, failed checks, rejected reviews, edits to approvals, questions the standard should have answered.
3. Pick the group that recurs most. If the problems are still unclear, ask the user with ask_user for one concrete example.
4. Propose the smallest change that would have prevented it. Prefer sharpening a criterion over adding one; stay within the line budget.
5. Save with workos.standard.save, giving `hypothesis` (what should go better and why), `citedObservations` (the observation ids that motivate the change) and `replaces` (the text the change replaces). The user approves or edits the exact text beside the cited observations.
6. Call complete with what changed, the hypothesis, and the observation ids it rests on.
