import type { GalleryPreferences } from "@/hooks/gallery-context";

export function getColors(preferences: GalleryPreferences) {
  if (preferences.highContrast) {
    return {
      background: "#000000",
      surface: "#090909",
      text: "#FFFFFF",
      muted: "#E5E7EB",
      border: "#565656",
      accent: "#FACC15",
      input: "#171717",
    };
  }
  return {
    background: "#F5F7FA",
    surface: "#FFFFFF",
    text: "#111827",
    muted: "#344256",
    border: "#CBD5E1",
    accent: "#111827",
    input: "#F1F5F9",
  };
}
