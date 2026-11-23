import { useCallback, useEffect, useState } from 'react';
import type { TourYear } from '../data/types';

function getStorageKey(year: TourYear): string {
  return `tdf${year}-watchlist`;
}

function readWatchlist(year: TourYear): Set<number> {
  try {
    const raw = localStorage.getItem(getStorageKey(year));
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

export function useWatchlist(year: TourYear) {
  const [state, setState] = useState<{ year: TourYear; items: Set<number> }>(() => ({
    year,
    items: readWatchlist(year),
  }));

  useEffect(() => {
    if (state.year !== year) {
      setState({ year, items: readWatchlist(year) });
    }
  }, [year, state.year]);

  useEffect(() => {
    if (state.year !== year) return;
    try {
      localStorage.setItem(
        getStorageKey(state.year),
        JSON.stringify([...state.items].sort((a, b) => a - b)),
      );
    } catch {
      // Ignore storage quota or private browsing errors
    }
  }, [state, year]);

  const watchlist = state.year === year ? state.items : readWatchlist(year);

  const toggleWatch = useCallback(
    (stageNumber: number) => {
      setState((prev) => {
        const base = prev.year === year ? prev.items : readWatchlist(year);
        const next = new Set(base);
        if (next.has(stageNumber)) {
          next.delete(stageNumber);
        } else {
          next.add(stageNumber);
        }
        return { year, items: next };
      });
    },
    [year],
  );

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
