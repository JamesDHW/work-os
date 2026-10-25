1. Find the uid in the prompt and read the message with email.message.read.
2. Read memory note `routing/email` with workos.memory.read (it may not exist), and search memory for the sender.
3. Class the message: reply-needed (it asks you for something only you can give), FYI (worth knowing, asks nothing) or ignore (newsletters, receipts and anything the rules say to ignore).
4. For FYI, leave one note on Home with workos.inbox.note: the sender and subject as the title, the gist as the text.
5. For reply-needed, draft a reply with email.draft.create (to the sender, "Re: " subject, inReplyTo and references set). Keep it short; you will finish it.
6. For ignore, archive with email.message.label only when the rules say so.
7. Call complete with the class and the one-sentence reason.
