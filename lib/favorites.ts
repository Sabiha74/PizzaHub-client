"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "pizzahub-favorites";
const CHANGE_EVENT = "pizzahub-favorites-changed";

let cachedRaw: string | null = null;
let cachedList: string[] = [];

function parseFavorites(raw: string | null): string[] {
  if (raw === cachedRaw) return cachedList;
  cachedRaw = raw;
  try {
    const parsed = raw ? JSON.parse(raw) : [];
    cachedList = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string") : [];
  } catch {
    cachedList = [];
  }
  return cachedList;
}

function getSnapshot(): string[] {
  if (typeof window === "undefined") return cachedList;
  return parseFavorites(window.localStorage.getItem(STORAGE_KEY));
}

function getServerSnapshot(): string[] {
  return cachedList;
}

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHANGE_EVENT, callback);
  };
}

export function readFavorites(): string[] {
  if (typeof window === "undefined") return [];
  return parseFavorites(window.localStorage.getItem(STORAGE_KEY));
}

export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback((id: string) => {
    const current = readFavorites();
    const next = current.includes(id) ? current.filter((f) => f !== id) : [...current, id];
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable — state update below still notifies listeners
    }
    cachedRaw = null;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const isFavorite = useCallback((id: string) => favorites.includes(id), [favorites]);

  return { favorites, toggle, isFavorite };
}
