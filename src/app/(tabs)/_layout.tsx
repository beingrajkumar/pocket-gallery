import { useGallery } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { Ionicons } from "@react-native-vector-icons/ionicons";
import { Tabs } from "expo-router";
import { useSyncExternalStore } from "react";

const subscribeToClient = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

export default function TabLayout() {
  const iconsReady = useSyncExternalStore(
    subscribeToClient,
    getClientSnapshot,
    getServerSnapshot,
  );
  const { preferences, favoriteIds } = useGallery();
  const colors = getColors(preferences);
  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1.5,
          minHeight: 68,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontWeight: "700",
          fontSize: Math.round(12 * preferences.textScale),
        },
        tabBarIcon: ({ color, focused }) => {
          if (!iconsReady) return null;
          const iconName =
            route.name === "index"
              ? focused
                ? "search"
                : "search-outline"
              : route.name === "saved"
                ? focused
                  ? "heart"
                  : "heart-outline"
                : focused
                  ? "options"
                  : "options-outline";
          return <Ionicons name={iconName} color={color} size={24} />;
        },
      })}
    >
      <Tabs.Screen name="index" options={{ title: "Explore" }} />
      <Tabs.Screen
        name="saved"
        options={{
          title: favoriteIds.length ? `Saved (${favoriteIds.length})` : "Saved",
        }}
      />
      <Tabs.Screen name="display" options={{ title: "Display" }} />
    </Tabs>
  );
}
