"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import { Button } from "@/components/ui";

export function ExifPanel({ photoId, onClose }: { photoId: string; onClose: () => void }) {
  const [data, setData] = useState<Record<string, unknown> | null | undefined>(undefined);
  useEffect(() => { void api<{ exif: Record<string, unknown> | null }>(`/api/admin/photos/${photoId}/exif`).then((result) => setData(result.exif)).catch(() => setData(null)); }, [photoId]);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-label="EXIF data">
      <div className="max-h-[85vh] w-full max-w-lg overflow-auto rounded-xl bg-surface p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">EXIF data</h2>
          <Button variant="ghost" size="sm" onClick={onClose} aria-label="Close"><X className="size-4" /></Button>
        </div>
        {data === undefined ? <p className="text-sm text-ink-muted">Loading…</p> : data === null ? <p className="text-sm text-ink-muted">No EXIF data was found.</p> : (
          <dl className="grid grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-4 gap-y-2 text-sm">
            {Object.entries(data).map(([key, value]) => <div className="contents" key={key}><dt className="font-medium text-ink-muted">{key}</dt><dd className="break-words text-ink">{typeof value === "object" ? JSON.stringify(value) : String(value)}</dd></div>)}
          </dl>
        )}
      </div>
    </div>
  );
}
