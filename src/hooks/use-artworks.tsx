import { getCachedArtworks, saveArtworks } from "@/db/repository";
import type { Artwork } from "@/db/schema";
import { useGallery } from "@/hooks/gallery-context";
import { searchClevelandArtworks } from "@/utils/cleveland-api";
import { useCallback, useEffect, useRef, useState } from "react";

export function useArtworks() {
  const { ready } = useGallery();
  const [items, setItems] = useState<Artwork[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async (query = "", culture = "") => {
    const currentRequest = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const results = await searchClevelandArtworks(query, 0, 24, culture);
      await saveArtworks(results.items);
      if (currentRequest === requestId.current) {
        setItems(results.items);
        setTotal(results.total);
      }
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
              const filtered = cached.filter((item) => {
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
              });
              setItems(filtered);
              setTotal(filtered.length);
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
        await saveArtworks(results.items);
        if (currentRequest === requestId.current) {
          setItems((previous) => [...previous, ...results.items]);
          setTotal(results.total);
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
        if (active && cached.length > 0) {
          setItems(cached);
          setTotal(cached.length);
        }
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
    total,
    loading,
    error,
    search: refresh,
    loadMore,
    retry: refresh,
  };
}
