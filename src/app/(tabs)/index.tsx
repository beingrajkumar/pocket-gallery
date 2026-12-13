import { ArtworkCard } from "@/components/ArtworkCard";
import { ScreenHeader } from "@/components/ScreenHeader";
import { useGallery } from "@/hooks/gallery-context";
import { useArtworks } from "@/hooks/use-artworks";
import { getColors } from "@/utils/theme";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const filters = ["All works", "American", "European", "Nepalese"];

export default function ExploreScreen() {
  const {
    preferences,
    favoriteIds,
    toggleFavorite,
    ready,
    error: storageError,
  } = useGallery();
  const { items, total, loading, error, search, loadMore, retry } =
    useArtworks();
  const [query, setQuery] = useState("");
  const [submittedQuery, setSubmittedQuery] = useState("");
  const [filter, setFilter] = useState("All works");
  const colors = getColors(preferences);
  const scale = preferences.textScale;
  const selectedCulture = filter === "All works" ? "" : filter;

  const submitSearch = () => {
    Keyboard.dismiss();
    setSubmittedQuery(query.trim());
    void search(query.trim(), selectedCulture);
  };
  const openArtwork = (id: number) => router.push(`/artwork/${id}`);

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <ScreenHeader preferences={preferences} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
      >
        <View style={styles.headingRow}>
          <Text
            style={[
              styles.heading,
              { color: colors.text, fontSize: 25 * scale },
            ]}
          >
            Explore collection
          </Text>
          <Text
            style={[
              styles.count,
              { color: colors.muted, fontSize: 14 * scale },
            ]}
          >
            {items.length.toLocaleString()} out of {total.toLocaleString()}{" "}
            results
          </Text>
        </View>
        <Text
          style={[styles.intro, { color: colors.muted, fontSize: 15 * scale }]}
        >
          Discover artworks from the Cleveland Museum of Art.
        </Text>
        {storageError && (
          <Text
            accessibilityRole="alert"
            style={[styles.error, { color: colors.text }]}
          >
            Local storage: {storageError}
          </Text>
        )}
        {error && (
          <View
            style={[
              styles.notice,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              accessibilityRole="alert"
              style={{ color: colors.muted, fontSize: 14 * scale, flex: 1 }}
            >
              {items.length > 0
                ? "You’re offline. Showing artworks available on this device."
                : error}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void retry(submittedQuery, selectedCulture)}
              style={styles.retry}
            >
              <Text
                style={{
                  color: colors.text,
                  fontWeight: "800",
                  fontSize: 14 * scale,
                }}
              >
                Retry
              </Text>
            </Pressable>
          </View>
        )}
        {!ready && !storageError && (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={{ color: colors.muted, fontSize: 15 * scale }}>
              Opening your gallery…
            </Text>
          </View>
        )}
        {ready && loading && items.length === 0 && (
          <View style={styles.loading}>
            <ActivityIndicator color={colors.accent} />
            <Text style={{ color: colors.muted, fontSize: 15 * scale }}>
              Loading collection…
            </Text>
          </View>
        )}
        {items.length === 0 && ready && !loading && (
          <View
            style={[
              styles.empty,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              style={{
                color: colors.text,
                fontWeight: "800",
                fontSize: 20 * scale,
              }}
            >
              {error ? "Collection unavailable" : "No matching artworks"}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 15 * scale,
                textAlign: "center",
              }}
            >
              {error
                ? "Connect to the internet and retry. Saved artworks remain available offline."
                : "Try a different search or collection filter."}
            </Text>
          </View>
        )}
        {items.map((artwork) => (
          <ArtworkCard
            key={artwork.id}
            artwork={artwork}
            preferences={preferences}
            saved={favoriteIds.includes(artwork.id)}
            onOpen={() => openArtwork(artwork.id)}
            onToggleSaved={() => void toggleFavorite(artwork)}
          />
        ))}
        {items.length > 0 && items.length < total && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: loading }}
            disabled={loading}
            onPress={() => void loadMore(submittedQuery, selectedCulture)}
            style={[styles.loadMore, { borderColor: colors.border }]}
          >
            {loading ? (
              <ActivityIndicator color={colors.accent} />
            ) : (
              <Text
                style={{
                  color: colors.text,
                  fontWeight: "800",
                  fontSize: 16 * scale,
                }}
              >
                Load more artworks
              </Text>
            )}
          </Pressable>
        )}
      </ScrollView>
      <View
        style={[
          styles.searchPanel,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filters}
        >
          {filters.map((item) => {
            const selected = filter === item;
            return (
              <Pressable
                key={item}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                onPress={() => {
                  setFilter(item);
                  void search(submittedQuery, item === "All works" ? "" : item);
                }}
                style={[
                  styles.filter,
                  {
                    borderColor: colors.border,
                    backgroundColor: selected ? colors.accent : colors.surface,
                  },
                ]}
              >
                <Text
                  style={{
                    color: selected
                      ? preferences.highContrast
                        ? "#000"
                        : "#fff"
                      : colors.text,
                    fontSize: 14 * scale,
                    fontWeight: "700",
                  }}
                >
                  {item}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
        <View style={styles.searchButtons}>
          <TextInput
            accessibilityLabel="Search artworks by artist, title, or keyword"
            accessibilityHint="Search the Cleveland Museum of Art collection"
            value={query}
            onChangeText={setQuery}
            onSubmitEditing={submitSearch}
            returnKeyType="search"
            placeholder="Search artist or artwork"
            placeholderTextColor={
              preferences.highContrast ? "#B8B8B8" : "#64748B"
            }
            style={[
              styles.searchInput,
              {
                backgroundColor: colors.input,
                borderColor: colors.border,
                color: colors.text,
                fontSize: 15 * scale,
              },
            ]}
          />
          <Pressable
            accessibilityRole="button"
            onPress={submitSearch}
            style={[styles.searchButton, { backgroundColor: colors.accent }]}
          >
            <Text
              style={[
                styles.searchLabel,
                {
                  color: preferences.highContrast ? "#000" : "#fff",
                  fontSize: 15 * scale,
                },
              ]}
            >
              Search
            </Text>
          </Pressable>
          {!!submittedQuery && (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              onPress={() => {
                setQuery("");
                setSubmittedQuery("");
                void search("", selectedCulture);
              }}
              style={[styles.clearButton, { borderColor: colors.border }]}
            >
              <Text
                style={{
                  color: colors.text,
                  fontWeight: "700",
                  fontSize: 14 * scale,
                }}
              >
                Clear
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: {
    padding: 18,
    paddingBottom: 30,
    flexGrow: 1,
  },
  headingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 6,
  },
  heading: { fontWeight: "900", flexShrink: 1 },
  count: { fontWeight: "700" },
  intro: { marginTop: 6, marginBottom: 15, lineHeight: 22 },
  searchPanel: {
    borderTopWidth: 1.5,
    paddingHorizontal: 14,
    paddingTop: 4,
    paddingBottom: 7,
  },
  searchInput: {
    flex: 1,
    minHeight: 54,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 16,
  },
  searchButtons: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    paddingBottom: 2,
  },
  searchButton: {
    minHeight: 54,
    minWidth: 82,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  searchLabel: { fontWeight: "800" },
  clearButton: {
    minHeight: 54,
    minWidth: 52,
    borderWidth: 1.5,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  filters: { gap: 9, paddingVertical: 9 },
  filter: {
    minHeight: 43,
    borderWidth: 1.5,
    borderRadius: 15,
    paddingHorizontal: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  notice: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderRadius: 14,
    marginBottom: 16,
  },
  retry: { minHeight: 44, justifyContent: "center", paddingHorizontal: 10 },
  error: { marginBottom: 10, fontWeight: "600" },
  loading: {
    minHeight: 150,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  empty: {
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 24,
    marginTop: 10,
  },
  loadMore: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
});
