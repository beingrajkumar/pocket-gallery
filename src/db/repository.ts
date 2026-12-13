import { desc, eq, notInArray } from "drizzle-orm";
import { getDatabase } from "./client";
import { artworks, favorites, preferences, type Artwork } from "./schema";

export async function getCachedArtworks(limit = 60) {
  const database = await getDatabase();
  return database
    .select()
    .from(artworks)
    .orderBy(desc(artworks.lastSeenAt))
    .limit(limit);
}

export async function getArtwork(id: number) {
  const database = await getDatabase();
  const [artwork] = await database
    .select()
    .from(artworks)
    .where(eq(artworks.id, id))
    .limit(1);
  return artwork;
}

export async function saveArtworks(items: Artwork[]) {
  if (items.length === 0) return;
  const database = await getDatabase();
  const lastSeenAt = Date.now();
  await database.transaction(async (tx) => {
    for (const item of items) {
      await tx
        .insert(artworks)
        .values({ ...item, lastSeenAt })
        .onConflictDoUpdate({
          target: artworks.id,
          set: {
            title: item.title,
            creators: item.creators,
            creationDate: item.creationDate,
            department: item.department,
            imageUrl: item.imageUrl,
            highResUrl: item.highResUrl,
            technique: item.technique,
            medium: item.medium,
            culture: item.culture,
            measurements: item.measurements,
            creditLine: item.creditLine,
            description: item.description,
            objectType: item.objectType,
            lastSeenAt,
          },
        });
    }
  });
}

export async function getFavoriteArtworks() {
  const database = await getDatabase();
  const rows = await database
    .select({ artwork: artworks })
    .from(favorites)
    .innerJoin(artworks, eq(favorites.artworkId, artworks.id))
    .orderBy(desc(favorites.savedAt));
  return rows.map(({ artwork }) => artwork);
}

export async function getFavoriteIds() {
  const database = await getDatabase();
  const rows = await database
    .select({ id: favorites.artworkId })
    .from(favorites);
  return rows.map(({ id }) => id);
}

export async function toggleFavorite(artwork: Artwork) {
  const database = await getDatabase();
  const [saved] = await database
    .select({ id: favorites.artworkId })
    .from(favorites)
    .where(eq(favorites.artworkId, artwork.id))
    .limit(1);

  if (saved) {
    await database.delete(favorites).where(eq(favorites.artworkId, artwork.id));
    return false;
  }

  await saveArtworks([artwork]);
  await database.insert(favorites).values({
    artworkId: artwork.id,
    savedAt: Date.now(),
  });
  return true;
}

export async function getPreference<T>(key: string, fallback: T): Promise<T> {
  const database = await getDatabase();
  const [row] = await database
    .select({ value: preferences.value })
    .from(preferences)
    .where(eq(preferences.key, key))
    .limit(1);
  if (!row) return fallback;
  return JSON.parse(row.value) as T;
}

export async function setPreference(key: string, value: unknown) {
  const database = await getDatabase();
  await database
    .insert(preferences)
    .values({ key, value: JSON.stringify(value) })
    .onConflictDoUpdate({
      target: preferences.key,
      set: { value: JSON.stringify(value) },
    });
}

export async function clearUnfavoritedArtworks() {
  const database = await getDatabase();
  await database
    .delete(artworks)
    .where(
      notInArray(
        artworks.id,
        database.select({ id: favorites.artworkId }).from(favorites),
      ),
    );
}
