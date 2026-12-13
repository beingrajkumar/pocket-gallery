import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const artworks = sqliteTable("artworks", {
  id: integer("id").primaryKey(),
  title: text("title").notNull(),
  creators: text("creators").notNull().default(""),
  creationDate: text("creation_date").notNull().default(""),
  department: text("department").notNull().default(""),
  imageUrl: text("image_url").notNull().default(""),
  highResUrl: text("high_res_url").notNull().default(""),
  technique: text("technique").notNull().default(""),
  medium: text("medium").notNull().default(""),
  culture: text("culture").notNull().default(""),
  measurements: text("measurements").notNull().default(""),
  creditLine: text("credit_line").notNull().default(""),
  description: text("description").notNull().default(""),
  objectType: text("object_type").notNull().default(""),
  lastSeenAt: integer("last_seen_at").notNull().default(0),
});

export const favorites = sqliteTable("favorites", {
  artworkId: integer("artwork_id")
    .primaryKey()
    .references(() => artworks.id, { onDelete: "cascade" }),
  savedAt: integer("saved_at").notNull(),
});

export const preferences = sqliteTable("preferences", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Artwork = typeof artworks.$inferSelect;
