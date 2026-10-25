import { describe, expect, it } from "vitest";

import { toSignalId, toWorkspaceId } from "../identifiers/Identifiers.ts";
import { renderPromptTemplate } from "./renderPromptTemplate.ts";
import type { Signal } from "./Signal.ts";

const signal: Signal = {
  id: toSignalId("signal-1"),
  workspaceId: toWorkspaceId("workspace-1"),
  source: "github",
  kind: "github.reviewRequested",
  externalId: "ada/app#7:review-requested:ada",
  title: "Add a login page",
  url: "https://github.com/ada/app/pull/7",
  projectId: null,
  payload: { repository: "ada/app", pullRequest: { number: 7 } },
  occurredAt: "2026-10-25T09:00:00.000Z",
  seenAt: "2026-10-25T09:01:00.000Z",
};

describe("renderPromptTemplate", () => {
  it("fills signal fields, payload paths and the trigger name", () => {
    const template = "{{trigger.name}}: review {{signal.title}} ({{ signal.url }}) in {{signal.payload.repository}} #{{signal.payload.pullRequest.number}}";

    expect(renderPromptTemplate(template, "PR reviews", signal)).toBe("PR reviews: review Add a login page (https://github.com/ada/app/pull/7) in ada/app #7");
  });

  it("leaves unknown placeholders and missing signals empty", () => {
    expect(renderPromptTemplate("Weekly report {{signal.title}}{{nope}}", "Weekly", null)).toBe("Weekly report ");
  });
});
