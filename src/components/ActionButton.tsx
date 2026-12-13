import { Ionicons } from "@react-native-vector-icons/ionicons";
import type { GalleryPreferences } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import type { ComponentProps } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

type Props = {
  label: string;
  onPress: () => void;
  preferences: GalleryPreferences;
  selected?: boolean;
  disabled?: boolean;
  compact?: boolean;
  accessibilityLabel?: string;
  icon?: ComponentProps<typeof Ionicons>["name"];
  style?: StyleProp<ViewStyle>;
};

export function ActionButton({
  label,
  onPress,
  preferences,
  selected = false,
  disabled = false,
  compact = false,
  accessibilityLabel,
  icon,
  style,
}: Props) {
  const colors = getColors(preferences);
  const filled = selected || (!preferences.highContrast && !compact);
  const backgroundColor = filled ? colors.accent : colors.surface;
  const foregroundColor = filled
    ? preferences.highContrast
      ? "#000000"
      : "#FFFFFF"
    : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && styles.compact,
        {
          backgroundColor,
          borderColor: colors.border,
          opacity: pressed ? 0.78 : disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <View style={styles.labelContent}>
        {icon ? (
          <Ionicons
            name={icon}
            color={foregroundColor}
            size={Math.round((compact ? 18 : 20) * preferences.textScale)}
          />
        ) : null}
        <Text
          style={[
            styles.label,
            {
              color: foregroundColor,
              fontSize: Math.round(
                (compact ? 15 : 17) * preferences.textScale,
              ),
            },
          ]}
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    minWidth: 48,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  compact: {
    minHeight: 44,
    borderRadius: 15,
    paddingHorizontal: 14,
  },
  labelContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  label: {
    fontWeight: "700",
    textAlign: "center",
  },
});
