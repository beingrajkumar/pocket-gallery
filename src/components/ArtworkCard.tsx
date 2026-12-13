import type { Artwork } from "@/db/schema";
import type { GalleryPreferences } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { Image } from "expo-image";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { ActionButton } from "./ActionButton";

type Props = {
  artwork: Artwork;
  preferences: GalleryPreferences;
  saved: boolean;
  onOpen: () => void;
  onToggleSaved: () => void;
};

export function ArtworkCard({
  artwork,
  preferences,
  saved,
  onOpen,
  onToggleSaved,
}: Props) {
  const colors = getColors(preferences);
  const scale = preferences.textScale;
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`View ${artwork.title}${artwork.creators ? ` by ${artwork.creators}` : ""}`}
        onPress={onOpen}
      >
        {preferences.textOnly ? (
          <View
            style={[styles.textOnlyImage, { backgroundColor: colors.input }]}
          >
            <Text style={{ color: colors.muted, fontSize: 15 * scale }}>
              Image hidden to save data
            </Text>
          </View>
        ) : artwork.imageUrl ? (
          <Image
            source={{ uri: artwork.imageUrl }}
            cachePolicy="disk"
            contentFit="cover"
            transition={180}
            accessibilityLabel={`Web resolution artwork image: ${artwork.title}`}
            style={styles.image}
          />
        ) : (
          <View
            style={[styles.textOnlyImage, { backgroundColor: colors.input }]}
          >
            <Text style={{ color: colors.muted, fontSize: 15 * scale }}>
              Image unavailable
            </Text>
          </View>
        )}
      </Pressable>
      <View style={styles.content}>
        <Text
          style={[
            styles.department,
            { color: colors.muted, fontSize: 13 * scale },
          ]}
        >
          {artwork.department ||
            artwork.objectType ||
            "Cleveland Museum of Art"}
        </Text>
        <Text
          style={[styles.title, { color: colors.text, fontSize: 22 * scale }]}
        >
          {artwork.title}
        </Text>
        <Text
          style={[
            styles.creator,
            { color: colors.muted, fontSize: 16 * scale },
          ]}
        >
          {artwork.creators || "Artist unknown"}
        </Text>
        <Text
          style={[styles.date, { color: colors.muted, fontSize: 15 * scale }]}
        >
          {artwork.creationDate || artwork.culture || "Date not recorded"}
        </Text>
        <View style={styles.actions}>
          <ActionButton
            label="Read details"
            onPress={onOpen}
            preferences={preferences}
            style={styles.detailButton}
          />
          <ActionButton
            label={saved ? "Saved" : "Save"}
            accessibilityLabel={
              saved
                ? "Remove from saved artworks"
                : "Save artwork for offline reading"
            }
            onPress={onToggleSaved}
            preferences={preferences}
            selected={saved}
            icon={saved ? "heart" : "heart-outline"}
            compact
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    borderRadius: 22,
    overflow: "hidden",
    marginBottom: 20,
  },
  image: {
    width: "100%",
    height: 245,
    backgroundColor: "#E2E8F0",
  },
  textOnlyImage: {
    minHeight: 86,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  content: {
    padding: 18,
    gap: 7,
  },
  department: {
    fontWeight: "700",
    textTransform: "uppercase",
  },
  title: {
    fontWeight: "800",
  },
  creator: {
    lineHeight: 24,
  },
  date: {
    marginTop: 1,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 11,
  },
  detailButton: {
    flex: 1,
  },
});
