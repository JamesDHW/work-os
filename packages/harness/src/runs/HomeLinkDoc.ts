import { defineDoc } from "@earendil-works/pi-durable";

export type HomeLink = {
  readonly workspaceId: string;
};

/** Marks a conversation as a workspace's Home conversation (D54). */
export const HomeLinkDoc = defineDoc<HomeLink>({
  kind: "workos.home",
  version: 1,
  scope: "conversation",
  history: "latest",
  fork: "current",
  initial: () => ({ workspaceId: "" }),
});
