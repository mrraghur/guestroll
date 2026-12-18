"use client";

/* eslint-disable @next/next/no-img-element -- photos come from an auth-checked route */
import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/I18nProvider";
import type { PhotoDto } from "@/lib/photos";
import { cn } from "@/components/ui";
import { mediaUrl } from "./PhotoGrid";

export function PhotoStrip({ photos, onOpen }: { photos: PhotoDto[]; onOpen: (index: number) => void }) {
  const t = useT();
  const [active, setActive] = useState(0);
  const strip = useRef<HTMLUListElement>(null);
  // Album APIs are newest-first; a chronological strip reads naturally left-to-right.
  const ordered = [...photos].reverse();
  const activePhoto = ordered[active];
  const activeDate = activePhoto?.takenAt ? new Date(activePhoto.takenAt) : activePhoto ? new Date(activePhoto.createdAt) : null;
  const dateLabel = activePhoto?.takenAt ? "Taken" : "Uploaded";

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
          onOpen(photos.length - 1 - active);
        }
      }}
    >
      <div className="relative overflow-hidden rounded-lg bg-sunken">
        {activePhoto && <img src={mediaUrl(activePhoto.id, "display")} alt="" className="mx-auto max-h-72 w-full object-contain" />}
      </div>
      <ul ref={strip} role="listbox" aria-label="Photos" className="flex snap-x gap-2 overflow-x-auto px-1 py-1">
        {ordered.map((photo, index) => (
          <li key={photo.id} className="shrink-0 snap-start">
            <button
              type="button"
              role="option"
              aria-selected={index === active}
              onClick={() => setActive(index)}
              onDoubleClick={() => onOpen(photos.length - 1 - index)}
              className={cn("block size-20 overflow-hidden rounded-md bg-sunken focus-visible:outline-2 focus-visible:outline-ink sm:size-24", index === active && "ring-2 ring-accent ring-offset-2 ring-offset-canvas")}
            >
              <img src={mediaUrl(photo.id, "thumb")} alt="" className="size-full object-cover" loading="lazy" />
            </button>
          </li>
        ))}
      </ul>
      {activePhoto && activeDate && !Number.isNaN(activeDate.getTime()) && (
        <p className="text-center text-sm text-ink-muted">
          {activePhoto.guestName ?? t("admin.anonymous")} · {dateLabel}: {activeDate.toLocaleDateString()},<br />
          {activeDate.toLocaleTimeString()}
        </p>
      )}
      <p className="text-center text-xs text-ink-muted">Use ← → to browse · Enter to open</p>
    </div>
  );
}
