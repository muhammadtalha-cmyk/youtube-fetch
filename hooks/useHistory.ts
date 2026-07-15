"use client";
import { useCallback, useEffect, useState } from "react";
import type { HistoryEntry } from "@/types";

const KEY = "reelfetch:history";
const MAX_ENTRIES = 100;

// localStorage is an external boundary: data written by an older/buggy
// version of this app (or edited by hand) can't be trusted to match
// HistoryEntry. Validate every field the app actually relies on being a
// string before letting an entry into state.
function isValidEntry(value: unknown): value is HistoryEntry {
  if (!value || typeof value !== "object") return false;
  const h = value as Record<string, unknown>;
  return (
    typeof h.id === "string" &&
    typeof h.title === "string" &&
    typeof h.format === "string" &&
    typeof h.status === "string" &&
    typeof h.createdAt === "number"
  );
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  const persist = useCallback((next: HistoryEntry[]) => {
    setHistory(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next.slice(0, MAX_ENTRIES)));
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const valid = Array.isArray(parsed) ? parsed.filter(isValidEntry) : [];
        // Re-persisting here rewrites localStorage with the cleaned list,
        // so any corrupted legacy rows are dropped for good instead of
        // reloading (and re-crashing the app) on every future visit.
        persist(valid);
      }
    } catch {
      /* ignore */
    }
    setLoaded(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addEntry = useCallback(
    (entry: HistoryEntry) => {
      persist([entry, ...history]);
      return entry;
    },
    [history, persist]
  );

  const updateEntry = useCallback(
    (id: string, patch: Partial<HistoryEntry>) => {
      // A patch should only change the fields it provides real values for.
      // Without this, an explicit `key: undefined` in the patch would
      // overwrite (erase) a valid existing value, since object spread
      // copies own-enumerable keys regardless of whether their value is
      // undefined.
      const cleanPatch = Object.fromEntries(
        Object.entries(patch).filter(([, value]) => value !== undefined)
      ) as Partial<HistoryEntry>;
      persist(history.map((h) => (h.id === id ? { ...h, ...cleanPatch } : h)));
    },
    [history, persist]
  );

  const removeEntry = useCallback(
    (id: string) => {
      persist(history.filter((h) => h.id !== id));
    },
    [history, persist]
  );

  const clear = useCallback(() => persist([]), [persist]);

  return { history, addEntry, updateEntry, removeEntry, clear, loaded };
}
