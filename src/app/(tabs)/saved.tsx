import { ArtworkCard } from "@/components/ArtworkCard";
import { ScreenHeader } from "@/components/ScreenHeader";
import { getFavoriteArtworks } from "@/db/repository";
import type { Artwork } from "@/db/schema";
import { useGallery } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function SavedScreen() {
  const {
    preferences,
    favoriteIds,
    toggleFavorite,
    ready,
    error: storageError,
  } = useGallery();
  const [items, setItems] = useState<Artwork[]>([]);
  const [error, setError] = useState<string | null>(null);
  const colors = getColors(preferences);
  const scale = preferences.textScale;

  useEffect(() => {
    if (!ready) return;
    let active = true;
    getFavoriteArtworks()
      .then((saved) => {
        if (active) {
          setItems(saved);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load saved artworks.",
          );
      });
    return () => {
      active = false;
    };
  }, [favoriteIds, ready]);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <ScreenHeader preferences={preferences} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.headingRow}>
          <Text
            style={{
              color: colors.text,
              fontSize: 25 * scale,
              fontWeight: "900",
            }}
          >
            Saved favourites
          </Text>
          <Text
            style={[
              styles.offline,
              {
                backgroundColor: colors.input,
                color: colors.text,
                borderColor: colors.border,
              },
            ]}
          >
            Offline ready
          </Text>
        </View>
        <Text
          style={{
            color: colors.muted,
            fontSize: 15 * scale,
            lineHeight: 23,
            marginTop: 9,
            marginBottom: 20,
          }}
        >
          Stored on this device so artwork details remain available without a
          connection.
        </Text>
        {storageError && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.text, marginBottom: 12 }}
          >
            Local storage: {storageError}
          </Text>
        )}
        {error && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.text, marginBottom: 12 }}
          >
            {error}
          </Text>
        )}
        {ready && items.length === 0 && !error && (
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={{
                color: colors.text,
                fontWeight: "900",
                fontSize: 21 * scale,
              }}
            >
              No saved favourites yet
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 16 * scale,
                lineHeight: 24,
                textAlign: "center",
              }}
            >
              Save artworks while exploring to keep their details on this
              device.
            </Text>
            <Text
              accessibilityRole="button"
              onPress={() => router.navigate("/(tabs)")}
              style={[
                styles.browse,
                {
                  backgroundColor: colors.accent,
                  color: preferences.highContrast ? "#000" : "#fff",
                  fontSize: 16 * scale,
                },
              ]}
            >
              Browse artworks
            </Text>
          </View>
        )}
        {items.map((artwork) => (
          <ArtworkCard
            key={artwork.id}
            artwork={artwork}
            preferences={preferences}
            saved
            onOpen={() => router.push(`/artwork/${artwork.id}`)}
            onToggleSaved={() => void toggleFavorite(artwork)}
          />
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 18, paddingBottom: 32 },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 8,
  },
  offline: {
    overflow: "hidden",
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 8,
    paddingHorizontal: 10,
    fontWeight: "700",
  },
  empty: {
    borderWidth: 1.5,
    borderRadius: 22,
    padding: 24,
    alignItems: "center",
    gap: 15,
    marginTop: 5,
  },
  browse: {
    overflow: "hidden",
    borderRadius: 16,
    paddingHorizontal: 22,
    paddingVertical: 15,
    fontWeight: "800",
    marginTop: 3,
  },
});
