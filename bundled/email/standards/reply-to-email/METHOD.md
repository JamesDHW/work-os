1. Find the message's uid in the prompt (the signal's payload has uid, from, subject, messageId and references).
2. Read it with email.message.read and the uid.
3. Search memory for the sender's address and the topic with workos.memory.search, and read the `voice` note if it exists.
4. Draft the reply. If it is not yours to answer, or you would only be guessing, say so in the summary instead and stop.
5. Send it with email.message.send: to the sender, subject "Re: …" unless it already starts so, inReplyTo the original Message-ID and references its References. You approve or edit the exact text; if you turn it down, save it with email.draft.create instead only if you asked for that, then stop.
6. Call complete with whom it went to and what it said.
