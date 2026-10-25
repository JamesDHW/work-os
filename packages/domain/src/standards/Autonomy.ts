/**
 * How much a kind of work is trusted to do alone (D55). Raised only by a person.
 * observe: a trigger raises an FYI item and no run. draft: every external write asks, once at a time.
 * supervised: the default policy (D09). trusted: reversible writes go ahead; irreversible ones still ask.
 */
export type Autonomy = "observe" | "draft" | "supervised" | "trusted";
