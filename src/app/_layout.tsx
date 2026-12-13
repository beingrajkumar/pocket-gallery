import { GalleryProvider, useGallery } from "@/hooks/gallery-context";
import { getColors } from "@/utils/theme";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <GalleryProvider>
      <AppStack />
    </GalleryProvider>
  );
}

function AppStack() {
  const { preferences } = useGallery();
  const colors = getColors(preferences);
  return (
    <>
      <StatusBar style={preferences.highContrast ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="artwork/[id]" />
      </Stack>
    </>
  );
}
