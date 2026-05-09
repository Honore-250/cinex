import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const shareLinksTable = pgTable("share_links", {
  id: serial("id").primaryKey(),
  token: text("token").notNull().unique(),
  content_id: integer("content_id").notNull(),
  media_type: text("media_type").notNull(),
  title: text("title").notNull(),
  poster_path: text("poster_path"),
  expires_at: timestamp("expires_at").notNull(),
  max_views: integer("max_views").notNull().default(5),
  view_count: integer("view_count").notNull().default(0),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export const insertShareLinkSchema = createInsertSchema(shareLinksTable).omit({ id: true, view_count: true, created_at: true });
export type InsertShareLink = z.infer<typeof insertShareLinkSchema>;
export type ShareLink = typeof shareLinksTable.$inferSelect;
