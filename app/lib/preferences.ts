"use client";

import { useSyncExternalStore } from "react";

const VOLUME_KEY = "ethio-radio:volume";
const MUTED_KEY = "ethio-radio:muted";
const FAVORITES_KEY = "ethio-radio:favorites";

const DEFAULT_VOLUME = 0.8;
const DEFAULT_MUTED = false;
const EMPTY_FAVORITES: string[] = [];

const listeners = new Set<() => void>();
let isStorageListenerAttached = false;

let cachedFavoritesRaw: string | null = null;
let cachedFavoritesList: string[] = EMPTY_FAVORITES;

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);

  if (typeof window !== "undefined" && !isStorageListenerAttached) {
    window.addEventListener("storage", (event) => {
      if (
        event.key === null ||
        event.key === VOLUME_KEY ||
        event.key === MUTED_KEY ||
        event.key === FAVORITES_KEY
      ) {
        notifyListeners();
      }
    });
    isStorageListenerAttached = true;
  }

  return () => {
    listeners.delete(listener);
  };
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_VOLUME;
  }
  return Math.min(1, Math.max(0, value));
}

function getVolumeSnapshot(): number {
  try {
    const raw = window.localStorage.getItem(VOLUME_KEY);
    if (raw === null) {
      return DEFAULT_VOLUME;
    }
    return clampVolume(Number(raw));
  } catch {
    return DEFAULT_VOLUME;
  }
}

function getVolumeServerSnapshot(): number {
  return DEFAULT_VOLUME;
}

function getMutedSnapshot(): boolean {
  try {
    return window.localStorage.getItem(MUTED_KEY) === "true";
  } catch {
    return DEFAULT_MUTED;
  }
}

function getMutedServerSnapshot(): boolean {
  return DEFAULT_MUTED;
}

function getFavoritesSnapshot(): string[] {
  try {
    const raw = window.localStorage.getItem(FAVORITES_KEY);
    if (raw === cachedFavoritesRaw) {
      return cachedFavoritesList;
    }

    cachedFavoritesRaw = raw;
    if (!raw) {
      cachedFavoritesList = EMPTY_FAVORITES;
      return cachedFavoritesList;
    }

    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedFavoritesList = parsed.filter(
        (item): item is string => typeof item === "string",
      );
    } else {
      cachedFavoritesList = EMPTY_FAVORITES;
    }

    return cachedFavoritesList;
  } catch {
    cachedFavoritesRaw = null;
    cachedFavoritesList = EMPTY_FAVORITES;
    return cachedFavoritesList;
  }
}

function getFavoritesServerSnapshot(): string[] {
  return EMPTY_FAVORITES;
}

export function useVolumePreference(): number {
  return useSyncExternalStore(
    subscribe,
    getVolumeSnapshot,
    getVolumeServerSnapshot,
  );
}

export function setVolumePreference(volume: number): void {
  const clamped = clampVolume(volume);
  try {
    window.localStorage.setItem(VOLUME_KEY, String(clamped));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
  notifyListeners();
}

export function useMutedPreference(): boolean {
  return useSyncExternalStore(
    subscribe,
    getMutedSnapshot,
    getMutedServerSnapshot,
  );
}

export function setMutedPreference(muted: boolean): void {
  try {
    window.localStorage.setItem(MUTED_KEY, String(muted));
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
  notifyListeners();
}

export function useFavoritesPreference(): string[] {
  return useSyncExternalStore(
    subscribe,
    getFavoritesSnapshot,
    getFavoritesServerSnapshot,
  );
}

export function toggleFavoriteStation(stationId: string): void {
  const current = getFavoritesSnapshot();
  const next = current.includes(stationId)
    ? current.filter((id) => id !== stationId)
    : [...current, stationId];

  const serialized = JSON.stringify(next);
  try {
    window.localStorage.setItem(FAVORITES_KEY, serialized);
    cachedFavoritesRaw = serialized;
    cachedFavoritesList = next;
  } catch {
    // Ignore storage quota or privacy-mode errors.
  }
  notifyListeners();
}
