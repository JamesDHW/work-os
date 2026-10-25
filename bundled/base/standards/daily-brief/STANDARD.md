---
id: daily-brief
describes: A short morning brief of what needs you today
consumer: You, before you start the day
agent: default
tier: fast
capabilities:
  - workos.signal.list
  - workos.agenda.read
  - workos.inbox.list
  - workos.run.list
  - workos.memory.save
  - workos.inbox.note
review: none
autonomy: supervised
input: Started by the 08:00 schedule; no prompt is needed.
---
- It fits on one screen: today's calendar, what is waiting for you in the inbox, runs still going, and what came in since yesterday morning that needs you.
- Each line says what to do or decide, not only what happened; lines are in the order you should deal with them.
- Nothing is in it that the signals, calendar, inbox or runs do not show.
- It is saved as the memory note `briefs/<yyyy-mm-dd>` and left as one note on Home titled "Today: <date>".
