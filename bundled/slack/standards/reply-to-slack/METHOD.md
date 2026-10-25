1. Find the channel id, the message ts and the thread ts in the prompt (the signal's payload has channel, ts and threadTs).
2. Read the thread with slack.message.read and the threadTs, then the channel's last 20 messages without one.
3. Search memory for the author and the topic with workos.memory.search, and read the `voice` note if it exists.
4. Draft the reply. If it is not yours to answer, or you would only be guessing, say so in the summary instead and stop.
5. Send it with slack.message.send to the channel, with threadTs so it lands in the thread. You approve or edit the exact text; if you turn it down, say what you would change and stop.
6. Call complete with the message link and what was sent.
