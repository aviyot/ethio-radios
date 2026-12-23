"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Popover, PopoverButton, PopoverPanel } from "@headlessui/react";

import StationIcon from "./StationIcon";
import {
  setMutedPreference,
  setVolumePreference,
  toggleFavoriteStation,
  useFavoritesPreference,
  useMutedPreference,
  useVolumePreference,
} from "../lib/preferences";

type PlayerStatus = "idle" | "loading" | "playing" | "paused" | "error";

interface StationNav {
  id: string;
  name: string;
}

interface AudioPlayerProps {
  id: string;
  name: string;
  src: string;
  contact: string;
  icon?: string;
  prevStation: StationNav;
  nextStation: StationNav;
}

const STATUS_META: Record<
  PlayerStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  idle: {
    label: "Ready to Play",
    dotClass: "bg-white/45",
    textClass: "text-white/70",
  },
  loading: {
    label: "Connecting...",
    dotClass: "bg-accent animate-pulse",
    textClass: "text-accent",
  },
  playing: {
    label: "Live",
    dotClass: "bg-emerald-400 animate-pulse",
    textClass: "text-emerald-300",
  },
  paused: {
    label: "Paused",
    dotClass: "bg-white/45",
    textClass: "text-white/70",
  },
  error: {
    label: "Stream Unavailable",
    dotClass: "bg-red-400",
    textClass: "text-red-300",
  },
};

function PlayPauseContent({ status }: { status: PlayerStatus }) {
  if (status === "loading") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-9 w-9 animate-spin"
      >
        <circle
          cx="12"
          cy="12"
          r="9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeOpacity="0.28"
        />
        <path
          d="M21 12a9 9 0 0 0-9-9"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (status === "playing") {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="currentColor"
        className="h-9 w-9"
      >
        <path d="M6 5h4v14H6z" />
        <path d="M14 5h4v14h-4z" />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-9 w-9 translate-x-0.5"
    >
      <path d="M7 4.5v15l12-7.5z" />
    </svg>
  );
}

function VolumeIcon({
  volume,
  isMuted,
}: {
  volume: number;
  isMuted: boolean;
}) {
  const effectiveVolume = isMuted ? 0 : volume;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {effectiveVolume === 0 ? (
        <>
          <path d="m16 9 5 6" />
          <path d="m21 9-5 6" />
        </>
      ) : effectiveVolume < 0.5 ? (
        <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 5.5a9 9 0 0 1 0 13" />
        </>
      )}
    </svg>
  );
}

export default function AudioPlayer({
  id,
  name,
  src,
  contact,
  icon,
  prevStation,
  nextStation,
}: AudioPlayerProps) {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const manualStopRef = useRef(false);

  const [status, setStatus] = useState<PlayerStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const volume = useVolumePreference();
  const isMuted = useMutedPreference();
  const favorites = useFavoritesPreference();
  const isFavorite = favorites.includes(id);

  const displayVolumePercent = isMuted ? 0 : Math.round(volume * 100);
  const statusMeta = STATUS_META[status];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    audio.volume = volume;
    audio.muted = isMuted || volume === 0;
  }, [volume, isMuted]);

  const startLivePlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    manualStopRef.current = false;
    setErrorMessage(null);
    setStatus("loading");

    // Reattach and reload so resuming a live stream jumps to the live edge.
    audio.src = src;
    audio.load();

    try {
      await audio.play();
    } catch (err: unknown) {
      if (manualStopRef.current) {
        return;
      }

      const errorName = err instanceof Error ? err.name : "";
      if (errorName === "NotAllowedError" || errorName === "AbortError") {
        setStatus("idle");
        return;
      }

      setStatus("error");
      setErrorMessage("Unable to connect to this station right now.");
    }
  }, [src]);

  const stopLivePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    manualStopRef.current = true;
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
    setErrorMessage(null);
    setStatus("paused");
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    const handleLoadStart = () => {
      if (!manualStopRef.current && audio.getAttribute("src")) {
        setStatus("loading");
      }
    };

    const handleWaiting = () => {
      if (!manualStopRef.current && audio.getAttribute("src")) {
        setStatus("loading");
      }
    };

    const handleStalled = () => {
      if (!manualStopRef.current && !audio.paused && audio.getAttribute("src")) {
        setStatus("loading");
      }
    };

    const handlePlaying = () => {
      if (!manualStopRef.current) {
        setErrorMessage(null);
        setStatus("playing");
      }
    };

    const handlePause = () => {
      if (manualStopRef.current) {
        return;
      }

      setStatus((prev) => (prev === "error" || prev === "idle" ? prev : "paused"));
    };

    const handleEnded = () => {
      if (manualStopRef.current) {
        return;
      }

      setStatus((prev) => (prev === "error" ? prev : "paused"));
    };

    const handleError = () => {
      if (manualStopRef.current || !audio.getAttribute("src")) {
        return;
      }

      setStatus("error");
      setErrorMessage("Unable to connect to this station right now.");
    };

    audio.addEventListener("loadstart", handleLoadStart);
    audio.addEventListener("waiting", handleWaiting);
    audio.addEventListener("stalled", handleStalled);
    audio.addEventListener("playing", handlePlaying);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("loadstart", handleLoadStart);
      audio.removeEventListener("waiting", handleWaiting);
      audio.removeEventListener("stalled", handleStalled);
      audio.removeEventListener("playing", handlePlaying);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    let cancelled = false;
    manualStopRef.current = false;
    audio.src = src;
    audio.load();

    audio.play().catch((err: unknown) => {
      if (cancelled || manualStopRef.current) {
        return;
      }

      const errorName = err instanceof Error ? err.name : "";
      if (errorName === "NotAllowedError" || errorName === "AbortError") {
        setStatus("idle");
        return;
      }

      setStatus("error");
      setErrorMessage("Unable to connect to this station right now.");
    });

    return () => {
      cancelled = true;
      manualStopRef.current = true;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
    };
  }, [src]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    const session = navigator.mediaSession;

    if (typeof MediaMetadata !== "undefined") {
      session.metadata = new MediaMetadata({
        title: name,
        artist: "Ethiopia Radios",
        artwork: [
          { src: "/pwa-icon/192", sizes: "192x192", type: "image/png" },
          { src: "/pwa-icon/512", sizes: "512x512", type: "image/png" },
        ],
      });
    }

    const safeSetHandler = (
      action: MediaSessionAction,
      handler: MediaSessionActionHandler | null,
    ) => {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // Ignore unsupported actions in older browsers.
      }
    };

    safeSetHandler("play", () => {
      void startLivePlayback();
    });
    safeSetHandler("pause", () => {
      stopLivePlayback();
    });
    safeSetHandler("previoustrack", () => {
      router.push(`/${prevStation.id}`);
    });
    safeSetHandler("nexttrack", () => {
      router.push(`/${nextStation.id}`);
    });

    return () => {
      safeSetHandler("play", null);
      safeSetHandler("pause", null);
      safeSetHandler("previoustrack", null);
      safeSetHandler("nexttrack", null);
    };
  }, [
    name,
    prevStation.id,
    nextStation.id,
    router,
    startLivePlayback,
    stopLivePlayback,
  ]);

  useEffect(() => {
    if (typeof navigator === "undefined" || !("mediaSession" in navigator)) {
      return;
    }

    navigator.mediaSession.playbackState =
      status === "playing"
        ? "playing"
        : status === "paused"
          ? "paused"
          : "none";
  }, [status]);

  const togglePlay = () => {
    if (status === "playing" || status === "loading") {
      stopLivePlayback();
      return;
    }

    void startLivePlayback();
  };

  const handleVolumeChange = (nextVolume: number) => {
    setVolumePreference(nextVolume);
    if (nextVolume > 0 && isMuted) {
      setMutedPreference(false);
    }
  };

  const handleMuteToggle = () => {
    setMutedPreference(!isMuted);
  };

  const playButtonLabel =
    status === "playing"
      ? `Pause ${name}`
      : status === "loading"
        ? `Stop connecting to ${name}`
        : `Play ${name}`;

  return (
    <section
      key={id}
      className="player-enter w-full max-w-2xl rounded-3xl border border-white/15 bg-surface/85 p-5 shadow-2xl shadow-black/45 backdrop-blur-md sm:p-8"
    >
      <audio ref={audioRef} preload="none" />

      <div className="flex flex-col items-center gap-6">
        <div className="w-full text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1">
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${statusMeta.dotClass}`}
            />
            <span
              role="status"
              aria-live="polite"
              className={`text-[11px] font-medium uppercase tracking-widest ${statusMeta.textClass}`}
            >
              {statusMeta.label}
            </span>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <StationIcon
              name={name}
              contact={contact}
              icon={icon}
              size={44}
              loading="eager"
              className="h-11 w-11 rounded-lg bg-white/95 p-1 shadow-md shadow-black/25"
            />
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              {name}
            </h2>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavoriteStation(id)}
                aria-label={
                  isFavorite
                    ? `Remove ${name} from favorites`
                    : `Add ${name} to favorites`
                }
                aria-pressed={isFavorite}
                className={`rounded-full border p-2 transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                  isFavorite
                    ? "border-accent/70 bg-accent/15 text-accent"
                    : "border-white/15 bg-white/5 text-white/75 hover:border-white/30 hover:text-white"
                }`}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill={isFavorite ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>

              <Popover className="relative">
                <PopoverButton
                  aria-label="Station information"
                  className="rounded-full border border-white/15 bg-white/5 p-2 text-white/80 transition hover:-translate-y-0.5 hover:border-accent/60 hover:bg-accent/10 hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-5 w-5"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 11v5" />
                    <path d="M12 8h.01" />
                  </svg>
                </PopoverButton>

                <PopoverPanel
                  anchor={{ to: "bottom end", gap: 12, padding: 16 }}
                  className="z-40 w-72 max-w-[calc(100vw-2rem)] rounded-2xl border border-white/20 bg-surface/95 p-4 text-left shadow-2xl shadow-black/60 backdrop-blur-md focus:outline-none"
                >
                  <h3 className="text-sm font-semibold text-white">
                    Station information
                  </h3>
                  <p className="mt-3 text-xs uppercase tracking-wide text-white/50">
                    Station
                  </p>
                  <p className="mt-1 text-sm text-white">{name}</p>
                  <p className="mt-3 text-xs uppercase tracking-wide text-white/50">
                    Website
                  </p>
                  <a
                    href={contact}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex max-w-full items-center gap-1.5 break-all text-sm text-accent underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="truncate">{contact}</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-3.5 w-3.5 shrink-0"
                    >
                      <path d="M14 4h6v6" />
                      <path d="M10 14 20 4" />
                      <path d="M20 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h5" />
                    </svg>
                  </a>
                </PopoverPanel>
              </Popover>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 sm:gap-8">
          <Link
            href={`/${prevStation.id}`}
            aria-label={`Previous station: ${prevStation.name}`}
            title={`Previous: ${prevStation.name}`}
            className="rounded-full border border-white/15 bg-white/5 p-3 text-white/85 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path d="M6 5h2.5v14H6zM18 5.5v13L9.5 12z" />
            </svg>
          </Link>

          <button
            type="button"
            onClick={togglePlay}
            aria-label={playButtonLabel}
            className={`player-core ${status === "playing" ? "is-playing" : ""}`}
          >
            <PlayPauseContent status={status} />
          </button>

          <Link
            href={`/${nextStation.id}`}
            aria-label={`Next station: ${nextStation.name}`}
            title={`Next: ${nextStation.name}`}
            className="rounded-full border border-white/15 bg-white/5 p-3 text-white/85 transition hover:-translate-y-0.5 hover:border-white/30 hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="h-5 w-5"
            >
              <path d="M15.5 5H18v14h-2.5zM6 5.5l8.5 6.5L6 18.5z" />
            </svg>
          </Link>
        </div>

        {status === "error" && errorMessage && (
          <div
            role="alert"
            className="flex w-full max-w-md flex-col items-center justify-between gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-center sm:flex-row sm:text-left"
          >
            <p className="text-sm text-red-100">{errorMessage}</p>
            <button
              type="button"
              onClick={() => {
                void startLivePlayback();
              }}
              className="shrink-0 rounded-full border border-red-300/60 bg-red-500/20 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-white transition hover:bg-red-500/30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Try Again
            </button>
          </div>
        )}

        <div className="w-full max-w-sm">
          <div className="mb-2 flex items-center justify-between">
            <label
              htmlFor="volume"
              className="text-xs uppercase tracking-widest text-white/60"
            >
              Volume
            </label>
            <span className="text-xs font-medium tabular-nums text-white/75">
              {displayVolumePercent}%
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleMuteToggle}
              aria-label={isMuted ? "Unmute" : "Mute"}
              aria-pressed={isMuted}
              className="shrink-0 rounded-full border border-white/15 bg-white/5 p-2 text-white/90 transition hover:-translate-y-0.5 hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <VolumeIcon volume={volume} isMuted={isMuted} />
            </button>
            <input
              id="volume"
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={volume}
              aria-valuetext={`${displayVolumePercent}%${isMuted ? ", muted" : ""}`}
              onChange={(event) =>
                handleVolumeChange(Number(event.target.value))
              }
              className="volume-slider min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
