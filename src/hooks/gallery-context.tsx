import { initializeDatabase } from "@/db/client";
import {
  getFavoriteIds,
  getPreference,
  toggleFavorite as persistFavorite,
  setPreference,
} from "@/db/repository";
import type { Artwork } from "@/db/schema";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from "react";

export type GalleryPreferences = {
  textScale: 1 | 1.2 | 1.4;
  highContrast: boolean;
  dataSaver: boolean;
  textOnly: boolean;
};

type GalleryContextValue = {
  ready: boolean;
  error: string | null;
  preferences: GalleryPreferences;
  favoriteIds: number[];
  updatePreference: <K extends keyof GalleryPreferences>(
    key: K,
    value: GalleryPreferences[K],
  ) => Promise<void>;
  toggleFavorite: (artwork: Artwork) => Promise<boolean | undefined>;
};

const defaultPreferences: GalleryPreferences = {
  textScale: 1,
  highContrast: false,
  dataSaver: true,
  textOnly: false,
};

const GalleryContext = createContext<GalleryContextValue | null>(null);

export function GalleryProvider({ children }: PropsWithChildren) {
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [favoriteIds, setFavoriteIds] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        await initializeDatabase();
        const [storedPreferences, ids] = await Promise.all([
          getPreference("display", defaultPreferences),
          getFavoriteIds(),
        ]);
        if (active) {
          setPreferences({ ...defaultPreferences, ...storedPreferences });
          setFavoriteIds(ids);
          setReady(true);
        }
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to open local gallery storage.",
          );
      }
    }
    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  const updatePreference = useCallback(
    async <K extends keyof GalleryPreferences>(
      key: K,
      value: GalleryPreferences[K],
    ) => {
      const next = { ...preferences, [key]: value };
      try {
        await setPreference("display", next);
        setPreferences(next);
        setError(null);
      } catch (cause) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to save display preference.",
        );
      }
    },
    [preferences],
  );

  const toggleFavorite = useCallback(async (artwork: Artwork) => {
    try {
      const saved = await persistFavorite(artwork);
      setFavoriteIds((previous) => {
        if (saved) {
          return previous.includes(artwork.id)
            ? previous
            : [...previous, artwork.id];
        }
        return previous.filter((id) => id !== artwork.id);
      });
      setError(null);
      return saved;
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to update saved artworks.",
      );
      return undefined;
    }
  }, []);

  const value = useMemo(
    () => ({
      ready,
      error,
      preferences,
      favoriteIds,
      updatePreference,
      toggleFavorite,
    }),
    [ready, error, preferences, favoriteIds, updatePreference, toggleFavorite],
  );

  return (
    <GalleryContext.Provider value={value}>{children}</GalleryContext.Provider>
  );
}

export function useGallery() {
  const context = useContext(GalleryContext);
  if (!context)
    throw new Error("useGallery must be used inside GalleryProvider.");
  return context;
}
