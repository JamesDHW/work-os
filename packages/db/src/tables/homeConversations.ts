import { sqliteTable, text } from "drizzle-orm/sqlite-core";

export const homeConversations = sqliteTable("home_conversations", {
  workspaceId: text("workspace_id").primaryKey(),
  conversationId: text("conversation_id").notNull(),
  lastUserId: text("last_user_id").notNull(),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
