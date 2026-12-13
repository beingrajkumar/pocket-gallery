import { drizzle } from "drizzle-orm/expo-sqlite";
import { openDatabaseSync } from "expo-sqlite";
import * as schema from "./schema";

export const sqlite = openDatabaseSync("pocket-gallery.db", {
  enableChangeListener: true,
});

export const database = drizzle(sqlite, { schema });

export function initializeDatabase() {
  sqlite.execSync(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS artworks (
      id INTEGER PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      creators TEXT NOT NULL DEFAULT '',
      creation_date TEXT NOT NULL DEFAULT '',
      department TEXT NOT NULL DEFAULT '',
      image_url TEXT NOT NULL DEFAULT '',
      high_res_url TEXT NOT NULL DEFAULT '',
      technique TEXT NOT NULL DEFAULT '',
      medium TEXT NOT NULL DEFAULT '',
      culture TEXT NOT NULL DEFAULT '',
      measurements TEXT NOT NULL DEFAULT '',
      credit_line TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      object_type TEXT NOT NULL DEFAULT '',
      last_seen_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS favorites (
      artwork_id INTEGER PRIMARY KEY NOT NULL REFERENCES artworks(id) ON DELETE CASCADE,
      saved_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS preferences (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
  `);
}
