"use client";

import { useEffect, useState } from "react";

type Entry = { kind: "page" | "click" | "fetch"; label: string; ms: number; bytes: number | null; status?: number };

function resourceBytes(url: string): number | null {
  const entry = performance.getEntriesByName(url, "resource").at(-1) as PerformanceResourceTiming | undefined;
  return entry?.transferSize || entry?.encodedBodySize || null;
}

export function PerformanceFooter() {
  const [enabled, setEnabled] = useState(false);
  const [entry, setEntry] = useState<Entry | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("perf") === "1") {
      localStorage.setItem("guestroll:perf-debug", "1");
    }
    setEnabled(localStorage.getItem("guestroll:perf-debug") === "1");
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const originalFetch = window.fetch;
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("button,a,[role=button]") : null;
      if (!target) return;
      const started = performance.now();
      requestAnimationFrame(() => {
        setEntry({ kind: "click", label: target.textContent?.trim().slice(0, 40) || target.tagName.toLowerCase(), ms: performance.now() - started, bytes: null });
      });
    };
    window.addEventListener("click", onClick, true);
    window.fetch = async (...args) => {
      const started = performance.now();
      const response = await originalFetch(...args);
      const request = args[0] instanceof Request ? args[0].url : String(args[0]);
      const bytes = Number(response.headers.get("content-length")) || resourceBytes(new URL(request, window.location.href).href);
      setEntry({ kind: "fetch", label: new URL(request, window.location.href).pathname, ms: performance.now() - started, bytes: bytes || null, status: response.status });
      return response;
    };
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (navigation) {
      setEntry({ kind: "page", label: window.location.pathname, ms: navigation.loadEventEnd - navigation.startTime, bytes: navigation.transferSize || navigation.encodedBodySize || null });
    }
    return () => {
      window.removeEventListener("click", onClick, true);
      window.fetch = originalFetch;
    };
  }, [enabled]);

  if (!enabled || !entry) return null;
  return (
    <aside className="fixed inset-x-0 bottom-0 z-[60] border-t border-yellow-300 bg-yellow-50 px-3 py-1 text-[11px] text-yellow-950 shadow-lg dark:border-yellow-700 dark:bg-yellow-950 dark:text-yellow-100">
      <div className="mx-auto flex max-w-5xl flex-wrap gap-x-4 gap-y-1">
        <strong>Perf</strong>
        <span>{entry.kind}: {entry.label}</span>
        <span>{Math.round(entry.ms)} ms</span>
        <span>{entry.bytes === null ? "bytes: n/a" : `bytes: ${entry.bytes.toLocaleString()}`}</span>
        {entry.status !== undefined && <span>HTTP {entry.status}</span>}
      </div>
    </aside>
  );
}
