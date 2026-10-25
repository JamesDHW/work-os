import { describe, expect, it } from "vitest";

import { groupModels } from "./groupModels.ts";

const model = (providerId: string, modelId: string) => ({ providerId, modelId, name: modelId, reference: `${providerId}/${modelId}` });

describe("groupModels", () => {
  it("groups the catalogue by provider in first-seen order", () => {
    const groups = groupModels([model("lmstudio", "qwen"), model("anthropic", "sonnet"), model("lmstudio", "llama")]);
    expect(groups.map((group) => [group.providerId, group.models.map((entry) => entry.modelId)])).toEqual([
      ["lmstudio", ["qwen", "llama"]],
      ["anthropic", ["sonnet"]],
    ]);
  });
});
