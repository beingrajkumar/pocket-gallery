import type { GalleryPreferences } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function ScreenHeader({
  preferences,
}: {
  preferences: GalleryPreferences;
}) {
  const colors = getColors(preferences);
  return (
    <View
      style={[
        styles.header,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text
        style={[
          styles.brand,
          { color: colors.text, fontSize: 24 * preferences.textScale },
        ]}
      >
        Pocket Gallery
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Display settings, text size ${Math.round(preferences.textScale * 100)} percent`}
        onPress={() => router.push("/display")}
        style={[styles.scaleButton, { borderColor: colors.border }]}
      >
        <Text
          style={{
            color: colors.text,
            fontWeight: "700",
            fontSize: 15 * preferences.textScale,
          }}
        >
          Aa {Math.round(preferences.textScale * 100)}%
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    borderBottomWidth: 1.5,
  },
  brand: {
    fontWeight: "900",
  },
  scaleButton: {
    minHeight: 46,
    minWidth: 90,
    paddingHorizontal: 12,
    borderWidth: 1.5,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
