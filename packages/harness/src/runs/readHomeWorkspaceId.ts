import type { Context } from "@earendil-works/chord";
import type { ConversationId, DocumentReader } from "@earendil-works/pi-durable";
import { toWorkspaceId, type WorkspaceId } from "@work-os/domain/identifiers/Identifiers";

import { HomeLinkDoc } from "./HomeLinkDoc.ts";

export const readHomeWorkspaceId = async (reader: DocumentReader, conversationId: ConversationId, context: Context): Promise<WorkspaceId | null> => {
  const link = await reader.snapshot(HomeLinkDoc, conversationId, context);
  const isHome = link !== undefined && link.workspaceId.length > 0;
  if (!isHome) return null;

  return toWorkspaceId(link.workspaceId);
};
