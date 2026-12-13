import { getCachedArtworks, saveArtworks } from "@/db/repository";
import type { Artwork } from "@/db/schema";
import { useGallery } from "@/hooks/gallery-context";
import { searchClevelandArtworks } from "@/utils/cleveland-api";
import { useCallback, useEffect, useRef, useState } from "react";

export function useArtworks() {
  const { ready } = useGallery();
  const [items, setItems] = useState<Artwork[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async (query = "", culture = "") => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const results = await searchClevelandArtworks(query, 0, 24, culture);
      await saveArtworks(results);
      if (currentRequest === requestId.current) setItems(results);
    } catch (cause) {
      if (currentRequest === requestId.current) {
        setError(
          cause instanceof Error
            ? cause.message
            : "Unable to load the collection.",
        );
        if (query.trim() || culture.trim()) {
          try {
            const cached = await getCachedArtworks();
            const normalizedQuery = query.trim().toLocaleLowerCase();
            const normalizedCulture = culture.trim().toLocaleLowerCase();
            if (currentRequest === requestId.current) {
              setItems(
                cached.filter((item) => {
                  const matchesQuery =
                    !normalizedQuery ||
                    `${item.title} ${item.creators} ${item.department} ${item.culture}`
                      .toLocaleLowerCase()
                      .includes(normalizedQuery);
                  const matchesCulture =
                    !normalizedCulture ||
                    item.culture
                      .toLocaleLowerCase()
                      .includes(normalizedCulture);
                  return matchesQuery && matchesCulture;
                }),
              );
            }
          } catch (cacheCause) {
            if (currentRequest === requestId.current) {
              setError(
                cacheCause instanceof Error
                  ? cacheCause.message
                  : "Unable to read the offline collection.",
              );
            }
          }
        }
      }
    } finally {
      if (currentRequest === requestId.current) setLoading(false);
    }
  }, []);

  const loadMore = useCallback(
    async (query = "", culture = "") => {
      if (loading) return;
      const currentRequest = ++requestId.current;
      setLoading(true);
      setError(null);
      try {
        const results = await searchClevelandArtworks(
          query,
          items.length,
          24,
          culture,
        );
        await saveArtworks(results);
        if (currentRequest === requestId.current) {
          setItems((previous) => [...previous, ...results]);
        }
      } catch (cause) {
        if (currentRequest === requestId.current) {
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to load more artworks.",
          );
        }
      } finally {
        if (currentRequest === requestId.current) setLoading(false);
      }
    },
    [items.length, loading],
  );

  useEffect(() => {
    if (!ready) return;
    let active = true;
    async function load() {
      try {
        const cached = await getCachedArtworks();
        if (active && cached.length > 0) setItems(cached);
      } catch (cause) {
        if (active)
          setError(
            cause instanceof Error
              ? cause.message
              : "Unable to read cached artworks.",
          );
      }
      if (active) await refresh();
    }
    void load();
    return () => {
      active = false;
      requestId.current += 1;
    };
  }, [ready, refresh]);

  return {
    items,
    loading,
    error,
    search: refresh,
    loadMore,
    retry: refresh,
  };
}
