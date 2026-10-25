# Database fixtures

`phase-2.sqlite` is a database written by the phase 2 server (`3290016`), for testing migrations against real data:
one workspace, one project with settings, a run in review, a run waiting on a question, an observe trigger's FYI item,
an acknowledged FYI note and a withdrawn approval. The last three rows, the question and the project settings were added
with SQL in the phase 2 shapes, because the scripted model cannot produce them in one pass. Do not open it in place:
copy it to a temporary folder first, since opening migrates it.
