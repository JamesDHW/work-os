import { describe, expect, it } from "vitest";

import { toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";

import { createPreviewTrigger } from "./previewTrigger.ts";
import { reviewSignal } from "./triggerFixtures.test.ts";

const signals = [
  { ...reviewSignal, id: reviewSignal.id, title: "Fix the login", payload: { repository: "ada/app" } },
  { ...reviewSignal, title: "Add a page", payload: { repository: "ada/site" } },
];

describe("previewTrigger", () => {
  it("lists which recent signals of the source the kinds and filters match, and fills the prompt from the newest", async () => {
    const previewTrigger = createPreviewTrigger({ signalStore: { listSignals: async () => signals }, clock: { now: () => "2026-10-25T10:00:00.000Z" } });

    const preview = await previewTrigger({
      workspaceId: toWorkspaceId("workspace-1"),
      name: "Reviews",
      promptTemplate: "Review {{signal.title}}",
      when: { kind: "event", source: "github", signalKinds: [], filters: [{ field: "repository", operator: "equals", value: "ada/app" }] },
    });

    expect(preview).toMatchObject({
      description: 'On anything from github where repository equals "ada/app"',
      prompt: "Review Fix the login",
      checkedSignalCount: 2,
      matchingSignals: [{ title: "Fix the login" }],
    });
  });
});
