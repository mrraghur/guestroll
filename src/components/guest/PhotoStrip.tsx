"use client";

/* eslint-disable @next/next/no-img-element -- photos come from an auth-checked route */
import { useEffect, useRef, useState } from "react";
import type { PhotoDto } from "@/lib/photos";
import { cn } from "@/components/ui";
import { mediaUrl } from "./PhotoGrid";

export function PhotoStrip({ photos, onOpen }: { photos: PhotoDto[]; onOpen: (index: number) => void }) {
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setActive((index) => Math.min(index, Math.max(photos.length - 1, 0)));
  }, [photos.length]);

  function move(delta: number) {
    setActive((index) => Math.max(0, Math.min(index + delta, photos.length - 1)));
  }

  return (
    <div
      className="space-y-2"
      tabIndex={0}
      aria-label="Photo strip"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowLeft" ? -1 : 1);
        } else if (event.key === "Enter") {
          event.preventDefault();
          onOpen(active);
        }
      }}
    >
      <div className="relative overflow-hidden rounded-lg bg-sunken">
        {photos[active] && <img src={mediaUrl(photos[active].id, "display")} alt="" className="mx-auto max-h-72 w-full object-contain" />}
      </div>
      <ul ref={strip} role="listbox" aria-label="Photos" className="flex snap-x gap-2 overflow-x-auto px-1 py-1">
        {photos.map((photo, index) => (
          <li key={photo.id} className="shrink-0 snap-start">
            <button
              type="button"
              role="option"
              aria-selected={index === active}
              onClick={() => setActive(index)}
              onDoubleClick={() => onOpen(index)}
              className={cn("block size-16 overflow-hidden rounded-md bg-sunken focus-visible:outline-2 focus-visible:outline-ink", index === active && "ring-2 ring-accent ring-offset-2 ring-offset-canvas")}
            >
              <img src={mediaUrl(photo.id, "thumb")} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      <p className="text-center text-xs text-ink-muted">Use ← → to browse · Enter to open</p>
    </div>
  );
}
