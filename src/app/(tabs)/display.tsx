import { ScreenHeader } from "@/components/ScreenHeader";
import { clearUnfavoritedArtworks, getCachedArtworks } from "@/db/repository";
import { useGallery, type GalleryPreferences } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

function Choice({
  title,
  subtitle,
  selected,
  preferences,
  onPress,
}: {
  title: string;
  subtitle: string;
  selected: boolean;
  preferences: GalleryPreferences;
  onPress: () => void;
}) {
  const colors = getColors(preferences);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.choice,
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
          fontWeight: "800",
          fontSize: 15 * preferences.textScale,
        }}
      >
        {title}
      </Text>
      <Text
        style={{
          color: selected
            ? preferences.highContrast
              ? "#000"
              : "#fff"
            : colors.muted,
          fontSize: 13 * preferences.textScale,
          marginTop: 3,
        }}
      >
        {subtitle}
      </Text>
    </Pressable>
  );
}

function ToggleRow({
  title,
  description,
  value,
  preferences,
  onToggle,
}: {
  title: string;
  description: string;
  value: boolean;
  preferences: GalleryPreferences;
  onToggle: () => void;
}) {
  const colors = getColors(preferences);
  return (
    <View style={[styles.toggleRow, { borderBottomColor: colors.border }]}>
      <View style={styles.toggleText}>
        <Text
          style={{
            color: colors.text,
            fontSize: 17 * preferences.textScale,
            fontWeight: "800",
          }}
        >
          {title}
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 14 * preferences.textScale,
            lineHeight: 21,
            marginTop: 4,
          }}
        >
          {description}
        </Text>
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={title}
        accessibilityState={{ checked: value }}
        onPress={onToggle}
        style={[
          styles.switch,
          {
            backgroundColor: value ? colors.accent : colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={{
            color: value
              ? preferences.highContrast
                ? "#000"
                : "#fff"
              : colors.text,
            fontSize: 14 * preferences.textScale,
            fontWeight: "900",
          }}
        >
          {value ? "ON" : "OFF"}
        </Text>
      </Pressable>
    </View>
  );
}

export default function DisplayScreen() {
  const { preferences, updatePreference, favoriteIds, ready, error } =
    useGallery();
  const [cachedCount, setCachedCount] = useState(0);
  const [cacheMessage, setCacheMessage] = useState("");
  const colors = getColors(preferences);
  const scale = preferences.textScale;

  useEffect(() => {
    if (!ready) return;
    let active = true;
    getCachedArtworks()
      .then((items) => {
        if (active) setCachedCount(items.length);
      })
      .catch((cause: unknown) => {
        if (active)
          setCacheMessage(
            cause instanceof Error
              ? cause.message
              : "Unable to read cache size.",
          );
      });
    return () => {
      active = false;
    };
  }, [favoriteIds, ready]);

  const clearCache = async () => {
    try {
      await clearUnfavoritedArtworks();
      const items = await getCachedArtworks();
      setCachedCount(items.length);
      setCacheMessage(
        "Temporary cached artworks cleared. Saved favourites were kept.",
      );
    } catch (cause) {
      setCacheMessage(
        cause instanceof Error
          ? cause.message
          : "Unable to clear cached artworks.",
      );
    }
  };

  return (
    <View style={[styles.page, { backgroundColor: colors.background }]}>
      <ScreenHeader preferences={preferences} />
      <ScrollView contentContainerStyle={styles.content}>
        <Text
          style={{
            color: colors.text,
            fontSize: 25 * scale,
            fontWeight: "900",
          }}
        >
          Display & data controls
        </Text>
        <Text
          style={{
            color: colors.muted,
            fontSize: 15 * scale,
            lineHeight: 23,
            marginTop: 7,
            marginBottom: 17,
          }}
        >
          Designed for visual comfort and for browsing on a limited mobile
          connection.
        </Text>
        {error && (
          <Text
            accessibilityRole="alert"
            style={{ color: colors.text, marginBottom: 14 }}
          >
            Local storage: {error}
          </Text>
        )}
        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.panelHeading}>
            <Text
              style={{
                color: colors.text,
                fontSize: 20 * scale,
                fontWeight: "900",
                flex: 1,
              }}
            >
              Vision & readability
            </Text>
            <Text
              style={[
                styles.badge,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            >
              WCAG focus
            </Text>
          </View>
          <Text
            style={{
              color: colors.text,
              fontWeight: "800",
              fontSize: 16 * scale,
              marginTop: 17,
              marginBottom: 10,
            }}
          >
            Text magnification
          </Text>
          <View style={styles.choices}>
            <Choice
              title="Normal"
              subtitle="100%"
              selected={preferences.textScale === 1}
              preferences={preferences}
              onPress={() => void updatePreference("textScale", 1)}
            />
            <Choice
              title="Large"
              subtitle="120%"
              selected={preferences.textScale === 1.2}
              preferences={preferences}
              onPress={() => void updatePreference("textScale", 1.2)}
            />
            <Choice
              title="Extra large"
              subtitle="140%"
              selected={preferences.textScale === 1.4}
              preferences={preferences}
              onPress={() => void updatePreference("textScale", 1.4)}
            />
          </View>
          <ToggleRow
            title="High-contrast black & yellow"
            description="Pure black background with white text and yellow actions to reduce glare and strengthen contrast."
            value={preferences.highContrast}
            preferences={preferences}
            onToggle={() =>
              void updatePreference("highContrast", !preferences.highContrast)
            }
          />
        </View>

        <View
          style={[
            styles.panel,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.panelHeading}>
            <Text
              style={{
                color: colors.text,
                fontSize: 20 * scale,
                fontWeight: "900",
                flex: 1,
              }}
            >
              Mobile data & offline
            </Text>
            <Text
              style={[
                styles.badge,
                {
                  color: colors.text,
                  backgroundColor: colors.input,
                  borderColor: colors.border,
                },
              ]}
            >
              Data saver
            </Text>
          </View>
          <ToggleRow
            title="Data saver"
            description="Prefer compact web-resolution images in artwork details. Turn this off to use print-resolution there by default; collection cards stay compact. Text-only mode defers all images until requested."
            value={preferences.dataSaver}
            preferences={preferences}
            onToggle={() =>
              void updatePreference("dataSaver", !preferences.dataSaver)
            }
          />
          <ToggleRow
            title="Text-only browsing"
            description="Defer artwork thumbnails while browsing. Open an artwork and choose to load its image when you want it."
            value={preferences.textOnly}
            preferences={preferences}
            onToggle={() =>
              void updatePreference("textOnly", !preferences.textOnly)
            }
          />
          <View style={[styles.cacheBox, { backgroundColor: colors.input }]}>
            <Text
              style={{
                color: colors.text,
                fontSize: 14 * scale,
                fontWeight: "700",
              }}
            >
              Artworks stored on this device: {cachedCount}
            </Text>
            <Text
              style={{
                color: colors.muted,
                fontSize: 13 * scale,
                marginTop: 5,
              }}
            >
              Saved favourites are retained for offline reading.
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => void clearCache()}
              style={[styles.clearCache, { borderColor: colors.border }]}
            >
              <Text
                style={{
                  color: colors.text,
                  fontSize: 14 * scale,
                  fontWeight: "800",
                }}
              >
                Clear temporary artwork cache
              </Text>
            </Pressable>
            {!!cacheMessage && (
              <Text
                accessibilityRole="alert"
                style={{
                  color: colors.muted,
                  marginTop: 8,
                  fontSize: 13 * scale,
                }}
              >
                {cacheMessage}
              </Text>
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  content: { padding: 18, paddingBottom: 34 },
  panel: { borderWidth: 1.5, borderRadius: 22, padding: 17, marginBottom: 18 },
  panelHeading: { flexDirection: "row", alignItems: "center", gap: 8 },
  badge: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 6,
    overflow: "hidden",
    fontWeight: "700",
  },
  choices: { flexDirection: "row", gap: 8, marginBottom: 10 },
  choice: {
    flex: 1,
    minHeight: 72,
    borderWidth: 1.5,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderBottomWidth: 1,
    paddingVertical: 16,
  },
  toggleText: { flex: 1 },
  switch: {
    minWidth: 58,
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  cacheBox: { borderRadius: 17, padding: 14, marginTop: 17 },
  clearCache: {
    minHeight: 48,
    borderWidth: 1.5,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 13,
  },
});
