import { ActionButton } from "@/components/ActionButton";
import { getArtwork, saveArtworks } from "@/db/repository";
import type { Artwork } from "@/db/schema";
import { useGallery } from "@/hooks/gallery-context";
import { fetchClevelandArtwork } from "@/utils/cleveland-api";
import { getColors } from "@/utils/theme";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

export default function ArtworkDetailScreen() {
  const { id: rawId } = useLocalSearchParams<{ id: string }>();
  const id = Number(rawId);
  const {
    preferences,
    favoriteIds,
    toggleFavorite,
    ready,
    error: storageError,
  } = useGallery();
  const [artwork, setArtwork] = useState<Artwork | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [imageRequested, setImageRequested] = useState(false);
  const [resolution, setResolution] = useState<"default" | "web" | "high">(
    "default",
  );
  const [fullScreen, setFullScreen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const colors = getColors(preferences);
  const scale = preferences.textScale;
  const saved = favoriteIds.includes(id);

  const retrieveArtwork = useCallback(async () => {
    if (!Number.isInteger(id) || id < 1)
      throw new Error("This artwork link is not valid.");
    const cached = await getArtwork(id);
    if (cached) return cached;
    const remote = await fetchClevelandArtwork(id);
    await saveArtworks([remote]);
    return remote;
  }, [id]);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    retrieveArtwork()
      .then((result) => {
        if (active) {
          setArtwork(result);
          setError(null);
        }
      })
      .catch((cause: unknown) => {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load this artwork.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [ready, reloadKey, retrieveArtwork]);

  const shouldShowImage = ready && (!preferences.textOnly || imageRequested);
  const useHighRes =
    resolution === "high" ||
    (resolution === "default" && !preferences.dataSaver);
  const activeImage = artwork
    ? useHighRes
      ? artwork.highResUrl || artwork.imageUrl
      : artwork.imageUrl
    : "";
  const metadata = artwork
    ? [
        ["Creation date", artwork.creationDate],
        ["Culture", artwork.culture],
        ["Department", artwork.department],
        ["Type", artwork.objectType],
        ["Technique & medium", artwork.medium || artwork.technique],
        ["Measurements", artwork.measurements],
        ["Credit line", artwork.creditLine],
      ].filter(([, value]) => Boolean(value))
    : [];

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topBar}>
          <ActionButton
            label="← Back"
            accessibilityLabel="Go back to the artwork list"
            onPress={() => router.back()}
            preferences={preferences}
            compact
          />
          <Text
            numberOfLines={1}
            style={{
              color: colors.muted,
              fontWeight: "700",
              fontSize: 13 * scale,
              flex: 1,
              textAlign: "center",
            }}
          >
            Cleveland Museum of Art
          </Text>
          <ActionButton
            label={saved ? "♥ Saved" : "♡ Save"}
            accessibilityLabel={
              saved
                ? "Remove from saved artworks"
                : "Save artwork for offline reading"
            }
            onPress={() => artwork && void toggleFavorite(artwork)}
            preferences={preferences}
            compact
            selected={saved}
            disabled={!artwork}
          />
        </View>
        {storageError && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.text, marginVertical: 8 }}
          >
            Local storage: {storageError}
          </Text>
        )}
        {loading && !artwork && (
          <View style={styles.state}>
            <ActivityIndicator color={colors.accent} />
            <Text style={{ color: colors.muted, fontSize: 16 * scale }}>
              Loading artwork…
            </Text>
          </View>
        )}
        {error && !artwork && (
          <View
            style={[
              styles.state,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text
              accessibilityRole="alert"
              style={{
                color: colors.text,
                fontSize: 16 * scale,
                textAlign: "center",
              }}
            >
              {error}
            </Text>
            <ActionButton
              label="Try again"
              onPress={() => {
                setLoading(true);
                setError(null);
                setReloadKey((value) => value + 1);
              }}
              preferences={preferences}
            />
          </View>
        )}
        {artwork && (
          <>
            <View
              style={[
                styles.imagePanel,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              {shouldShowImage && activeImage ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Open image of ${artwork.title} full screen`}
                  onPress={() => setFullScreen(true)}
                >
                  <Image
                    source={{ uri: activeImage }}
                    cachePolicy="disk"
                    contentFit="contain"
                    transition={180}
                    accessibilityLabel={`Artwork image: ${artwork.title}`}
                    style={styles.image}
                  />
                </Pressable>
              ) : (
                <View
                  style={[
                    styles.imagePlaceholder,
                    { backgroundColor: colors.input },
                  ]}
                >
                  <Text
                    style={{
                      color: colors.muted,
                      fontSize: 15 * scale,
                      textAlign: "center",
                    }}
                  >
                    {artwork.imageUrl
                      ? "Image not loaded. Choose below when you are ready."
                      : "No image is available for this artwork."}
                  </Text>
                </View>
              )}
              <View style={styles.imageActions}>
                {artwork.imageUrl && !shouldShowImage && (
                  <ActionButton
                    label="Load web image"
                    onPress={() => setImageRequested(true)}
                    preferences={preferences}
                    compact
                  />
                )}
                {artwork.imageUrl && (
                  <ActionButton
                    label={
                      useHighRes
                        ? "Use web resolution"
                        : "Load high-resolution image"
                    }
                    onPress={() => {
                      setImageRequested(true);
                      setResolution(useHighRes ? "web" : "high");
                    }}
                    preferences={preferences}
                    compact
                    disabled={
                      !artwork.highResUrl ||
                      artwork.highResUrl === artwork.imageUrl
                    }
                  />
                )}
                {shouldShowImage && artwork.imageUrl && (
                  <ActionButton
                    label="View full screen"
                    onPress={() => setFullScreen(true)}
                    preferences={preferences}
                    compact
                  />
                )}
              </View>
              <Text
                style={[
                  styles.imageNote,
                  { color: colors.muted, fontSize: 13 * scale },
                ]}
              >
                {useHighRes
                  ? "Print resolution may use several megabytes of mobile data."
                  : "Web resolution · cached when available"}
              </Text>
            </View>
            <Text
              style={[
                styles.type,
                {
                  color: colors.muted,
                  backgroundColor: colors.input,
                  fontSize: 13 * scale,
                },
              ]}
            >
              {artwork.objectType || "Artwork"}
            </Text>
            <Text
              style={{
                color: colors.text,
                fontSize: 29 * scale,
                fontWeight: "900",
                marginTop: 10,
              }}
            >
              {artwork.title}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 18 * scale,
                lineHeight: 27,
                marginTop: 8,
              }}
            >
              {artwork.creators || "Artist unknown"}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 16 * scale,
                marginTop: 8,
                marginBottom: 18,
              }}
            >
              {[artwork.creationDate, artwork.culture]
                .filter(Boolean)
                .join(" · ") || "Date and culture not recorded"}
            </Text>
            {!!artwork.description && (
              <View
                style={[
                  styles.description,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={{
                    color: colors.text,
                    fontWeight: "900",
                    fontSize: 16 * scale,
                  }}
                >
                  ABOUT THIS WORK
                </Text>
                <Text
                  style={{
                    color: colors.text,
                    fontSize: 16 * scale,
                    lineHeight: 25,
                    marginTop: 9,
                  }}
                >
                  {artwork.description}
                </Text>
              </View>
            )}
            {metadata.length > 0 && (
              <View
                style={[
                  styles.metadata,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                {metadata.map(([label, value]) => (
                  <View
                    key={label}
                    style={[
                      styles.metadataRow,
                      { borderBottomColor: colors.border },
                    ]}
                  >
                    <Text
                      style={{
                        color: colors.muted,
                        fontSize: 13 * scale,
                        fontWeight: "800",
                        textTransform: "uppercase",
                      }}
                    >
                      {label}
                    </Text>
                    <Text
                      style={{
                        color: colors.text,
                        fontSize: 16 * scale,
                        lineHeight: 23,
                        marginTop: 5,
                      }}
                    >
                      {value}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            <Text
              style={{
                color: colors.muted,
                fontSize: 13 * scale,
                lineHeight: 19,
                marginVertical: 15,
              }}
            >
              Artwork details from the Cleveland Museum of Art Open Access
              collection. Refer to the credit line above for rights information.
            </Text>
          </>
        )}
      </ScrollView>
      <Modal
        visible={fullScreen}
        animationType="fade"
        onRequestClose={() => setFullScreen(false)}
      >
        <View style={[styles.fullscreen, { backgroundColor: "#000" }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Close full-screen artwork image"
            onPress={() => setFullScreen(false)}
            style={styles.close}
          >
            <Text style={{ color: "#fff", fontSize: 18, fontWeight: "800" }}>
              Close
            </Text>
          </Pressable>
          {!!activeImage && (
            <Image
              source={{ uri: activeImage }}
              contentFit="contain"
              cachePolicy="disk"
              style={styles.fullImage}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 18, paddingBottom: 36 },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 7,
    marginBottom: 18,
  },
  imagePanel: {
    borderWidth: 1.5,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 20,
  },
  image: { width: "100%", height: 360, backgroundColor: "#E2E8F0" },
  imagePlaceholder: {
    minHeight: 220,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  imageActions: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: 13 },
  imageNote: { paddingHorizontal: 14, paddingBottom: 13 },
  type: {
    alignSelf: "flex-start",
    overflow: "hidden",
    borderRadius: 10,
    paddingHorizontal: 11,
    paddingVertical: 7,
  },
  description: {
    borderWidth: 1.5,
    borderRadius: 20,
    padding: 18,
    marginVertical: 10,
  },
  metadata: {
    borderWidth: 1.5,
    borderRadius: 20,
    overflow: "hidden",
    marginTop: 8,
  },
  metadataRow: {
    paddingHorizontal: 17,
    paddingVertical: 15,
    borderBottomWidth: 1,
  },
  state: {
    minHeight: 180,
    alignItems: "center",
    justifyContent: "center",
    gap: 15,
    padding: 22,
    borderWidth: 1,
    borderRadius: 18,
  },
  fullscreen: { flex: 1, justifyContent: "center", alignItems: "center" },
  fullImage: { width: "100%", height: "82%" },
  close: {
    position: "absolute",
    top: 56,
    right: 20,
    zIndex: 2,
    minHeight: 48,
    minWidth: 76,
    alignItems: "center",
    justifyContent: "center",
  },
});
