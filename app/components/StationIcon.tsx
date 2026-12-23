"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { getStationIconCandidates } from "../lib/favicon";

interface StationIconProps {
  name: string;
  contact: string;
  icon?: string;
  size: number;
  className: string;
  loading?: "lazy" | "eager";
}

function getMonogram(name: string): string {
  const words = name
    .trim()
    .split(/\s+/)
    .filter((word) => /[A-Za-z0-9]/.test(word));

  if (words.length === 0) {
    return "ER";
  }

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function StationIconInner({
  name,
  contact,
  icon,
  size,
  className,
  loading = "lazy",
}: StationIconProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const candidates = useMemo(
    () => getStationIconCandidates(icon, contact),
    [icon, contact],
  );
  const [index, setIndex] = useState(0);
  const [failed, setFailed] = useState(false);

  const src = candidates[index];

  useEffect(() => {
    if (failed || !src) {
      return;
    }

    let cancelled = false;
    const frameId = window.requestAnimationFrame(() => {
      if (cancelled) {
        return;
      }

      const img = imgRef.current;
      // If the resource failed before hydration, onError may not fire.
      if (img && img.complete && img.naturalWidth === 0) {
        if (index < candidates.length - 1) {
          setIndex((prev) => prev + 1);
        } else {
          setFailed(true);
        }
      }
    });

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frameId);
    };
  }, [index, candidates.length, failed, src]);

  if (failed || !src) {
    return (
      <span
        aria-hidden="true"
        className={`inline-flex shrink-0 select-none items-center justify-center bg-linear-to-br from-primary/90 via-surface to-danger/90 text-[10px] font-bold tracking-tight text-white ${className}`}
      >
        {getMonogram(name)}
      </span>
    );
  }

  return (
    // External station logos come from arbitrary third-party domains.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={imgRef}
      src={src}
      alt=""
      width={size}
      height={size}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      className={`shrink-0 object-contain ${className}`}
      onError={() => {
        if (index < candidates.length - 1) {
          setIndex((prev) => prev + 1);
          return;
        }

        setFailed(true);
      }}
    />
  );
}

export default function StationIcon(props: StationIconProps) {
  return <StationIconInner key={`${props.icon ?? ""}|${props.contact}`} {...props} />;
}
