1. Read the pull request, its description and its diff with github.pr.read.
2. Check out or read the touched files in the project folder, so you see the code around the change, not only the diff.
3. Run the project's tests if the change could affect them and they are quick.
4. Note problems in order of importance: correctness, then security and data, then design, then naming and style.
5. Choose APPROVE, COMMENT or REQUEST_CHANGES, write the review, and post it with github.pr.review.create. The user approves or edits the text.
6. Call complete with the pull request link and the verdict.
