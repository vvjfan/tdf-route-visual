import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'tdf2026-watchlist';

function readInitialWatchlist(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(
        parsed.filter((n): n is number => typeof n === 'number' && n >= 1 && n <= 21),
      );
    }
    return new Set();
  } catch {
    return new Set();
  }
}

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<Set<number>>(readInitialWatchlist);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...watchlist].sort((a, b) => a - b)));
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [watchlist]);

  const toggleWatch = useCallback((stageNumber: number) => {
    setWatchlist((prev) => {
      const next = new Set(prev);
      if (next.has(stageNumber)) {
        next.delete(stageNumber);
      } else {
        next.add(stageNumber);
      }
      return next;
    });
  }, []);

  const isWatched = useCallback(
    (stageNumber: number) => watchlist.has(stageNumber),
    [watchlist],
  );

  return {
    watchlist,
    toggleWatch,
    isWatched,
    count: watchlist.size,
  };
}
