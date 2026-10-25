import type { HomeStore } from "@work-os/core/home/HomeStore";
import type { HomeConversation } from "@work-os/domain/home/HomeConversation";
import { toUserId, toWorkspaceId } from "@work-os/domain/identifiers/Identifiers";
import { tryCatchAsync } from "@work-os/shared/tryCatch";
import { WorkOsError } from "@work-os/shared/WorkOsError";
import { eq } from "drizzle-orm";

import { homeConversations } from "../tables/homeConversations.ts";
import type { WorkOsDatabase } from "../WorkOsDatabase.ts";

export const createHomeStore = (database: WorkOsDatabase): HomeStore => ({
  findHomeConversation: async (workspaceId) => {
    const rows = await tryCatchAsync(() => database.select().from(homeConversations).where(eq(homeConversations.workspaceId, workspaceId)));
    if (rows instanceof WorkOsError) return rows;

    const row = rows[0];
    if (row === undefined) return null;
    return { ...row, workspaceId: toWorkspaceId(row.workspaceId), lastUserId: toUserId(row.lastUserId) };
  },
  saveHomeConversation: async (conversation: HomeConversation) => {
    const saved = await tryCatchAsync(() =>
      database
        .insert(homeConversations)
        .values(conversation)
        .onConflictDoUpdate({ target: homeConversations.workspaceId, set: { lastUserId: conversation.lastUserId, updatedAt: conversation.updatedAt } }),
    );
    if (saved instanceof WorkOsError) return saved;

    return conversation;
  },
});
