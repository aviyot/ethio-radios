"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import StationIcon from "./StationIcon";
import {
  toggleFavoriteStation,
  useFavoritesPreference,
} from "../lib/preferences";
import type { Radio } from "../types";

interface RadioGridProps {
  radios: Radio[];
}

type FilterMode = "all" | "favorites";

export default function RadioGrid({ radios }: RadioGridProps) {
  const pathname = usePathname();
  const favorites = useFavoritesPreference();
  const [query, setQuery] = useState("");
  const [filterMode, setFilterMode] = useState<FilterMode>("all");

  const favoriteSet = useMemo(() => new Set(favorites), [favorites]);

  const favoriteCount = useMemo(
    () => radios.filter((radio) => favoriteSet.has(radio.id)).length,
    [radios, favoriteSet],
  );

  const filteredRadios = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return radios.filter((radio) => {
      if (filterMode === "favorites" && !favoriteSet.has(radio.id)) {
        return false;
      }

      if (normalizedQuery && !radio.name.toLowerCase().includes(normalizedQuery)) {
        return false;
      }

      return true;
    });
  }, [radios, query, filterMode, favoriteSet]);

  const resetFilters = () => {
    setQuery("");
    setFilterMode("all");
  };

  return (
    <section className="w-full max-w-5xl" aria-label="Radio stations">
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterMode("all")}
            aria-pressed={filterMode === "all"}
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              filterMode === "all"
                ? "border-accent/70 bg-accent/15 text-accent"
                : "border-white/15 bg-white/5 text-white/75 hover:border-white/30 hover:text-white"
            }`}
          >
            All ({radios.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode("favorites")}
            aria-pressed={filterMode === "favorites"}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold uppercase tracking-wide transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              filterMode === "favorites"
                ? "border-accent/70 bg-accent/15 text-accent"
                : "border-white/15 bg-white/5 text-white/75 hover:border-white/30 hover:text-white"
            }`}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill={filterMode === "favorites" ? "currentColor" : "none"}
              stroke="currentColor"
              strokeWidth="2"
              className="h-3.5 w-3.5"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
            Favorites ({favoriteCount})
          </button>
        </div>

        <div className="relative w-full sm:max-w-xs">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/45"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search stations..."
            aria-label="Search radio stations"
            className="w-full rounded-full border border-white/15 bg-surface/80 py-2 pl-10 pr-9 text-sm text-white placeholder:text-white/45 transition focus:border-accent/60 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/55 transition hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                className="h-3.5 w-3.5"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {filteredRadios.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-surface/70 px-6 py-10 text-center">
          <p className="text-sm text-white/75">
            {filterMode === "favorites" && favoriteCount === 0
              ? "No favorite stations yet. Tap the star on any station to save it here."
              : "No stations match your search."}
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-full border border-accent/70 bg-accent/10 px-5 py-1.5 text-xs font-semibold uppercase tracking-wide text-accent transition hover:bg-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul className="grid auto-rows-fr grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredRadios.map((radio) => {
            const href = `/${radio.id}`;
            const isActive = pathname === href;
            const isFavorite = favoriteSet.has(radio.id);

            return (
              <li key={radio.id} className="relative min-w-0">
                <Link
                  href={href}
                  aria-current={isActive ? "page" : undefined}
                  className={`block h-full min-w-0 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isActive
                      ? "radio-card radio-card-active p-px"
                      : "border border-white/10 bg-surface/75 hover:border-white/25 hover:bg-surface"
                  }`}
                >
                  <span
                    className={`flex h-full min-w-0 items-center gap-3 rounded-2xl py-3.5 pl-3.5 pr-11 text-left ${
                      isActive ? "bg-surface/95" : ""
                    }`}
                  >
                    <StationIcon
                      name={radio.name}
                      contact={radio.contact}
                      icon={radio.icon}
                      size={28}
                      loading="lazy"
                      className="h-7 w-7 rounded-md bg-white/95 p-0.5"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-sm font-medium leading-snug text-white">
                        {radio.name}
                      </span>
                      {isActive && (
                        <span className="mt-1 inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-emerald-300">
                          <span
                            aria-hidden="true"
                            className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"
                          />
                          Playing
                        </span>
                      )}
                    </span>
                  </span>
                </Link>

                <button
                  type="button"
                  onClick={() => toggleFavoriteStation(radio.id)}
                  aria-label={
                    isFavorite
                      ? `Remove ${radio.name} from favorites`
                      : `Add ${radio.name} to favorites`
                  }
                  aria-pressed={isFavorite}
                  className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                    isFavorite
                      ? "text-accent hover:bg-accent/15"
                      : "text-white/40 hover:bg-white/10 hover:text-white/85"
                  }`}
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill={isFavorite ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
