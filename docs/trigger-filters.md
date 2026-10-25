# Trigger filters

An event trigger (D61) fires on signals of one source and, optionally, some of its kinds. **Filters** narrow it further: every filter must hold for the trigger to fire. They are saved with the trigger (`when.filters`), validated when it is saved, and the Triggers editor shows which of the source's last 50 signals the trigger would have fired on.

A filter is a field, an operator and a value:

| Operator | Meaning |
| --- | --- |
| `equals` | The field's value is the given text, ignoring case. |
| `contains` | The field's value contains the given text, ignoring case. |
| `matches` | The field's value matches the given JavaScript regular expression (case-sensitive; use `(?i:…)` to ignore case). An invalid pattern is refused when the trigger is saved. |

A field can have several values (a pull request's labels); the filter holds when any of them matches.

## Fields

Every source fills the same fields in its signals' payload, so one filter reads the same way across sources.

| Field | GitHub | Slack | Email | Calendar |
| --- | --- | --- | --- | --- |
| `repository` | `owner/name` | — | — | — |
| `channel` | — | channel id (and `channelName`) | — | calendar label |
| `from` | the comment or pull request author (`author`) | the message author | the sender, as `Name <address>` | the organiser |
| `subject` | the signal title | the message text | the subject | the event summary |
| `labels` | — | — | — | — |
| `isDirect` | `false` | `true` for a direct message | `true` when the address is in To, not only Cc | `false` |
| `mentionsMe` | `true` for `github.mentioned` | `true` when the message mentions you | `false` | `false` |

`from` falls back to the payload's `author`, and `subject` to the signal's title, when a source does not set them. Flags read as `false` when the source does not say.

## Examples

- Only review requests in one repository: source `github`, kinds `github.reviewRequested`, filter `repository equals james/app`.
- Mail from one company: source `email`, filter `from contains @acme.test`.
- Slack messages about deploys: source `slack`, filter `subject matches \bdeploy(ed|ing)?\b`.

## Routing rules (D66)

A routing rule places the signals of one origin in a project. It is a memory note in `memory/routing/<name>.md` whose frontmatter has a `route:` with a source and one filter, and a `project:` id. The Home agent proposes rules with `workos.routing.save`; once approved, every later signal the source does not place itself is matched against the rules, in name order, when it arrives.
