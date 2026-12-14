"use client";

import { useEffect } from "react";

/**
 * Next's basePath updates router links and static assets, but native fetch()
 * calls and raw API anchors do not go through the Next router. Guestroll has
 * both kinds, so keep those requests inside the mounted /eventpics route.
 */
export function PathPrefix() {
  useEffect(() => {
    const prefix = process.env.NEXT_PUBLIC_BASE_PATH || "";
    if (!prefix) return;

    const originalFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (typeof input === "string" && input.startsWith("/") && !input.startsWith(prefix + "/")) {
        input = prefix + input;
      } else if (input instanceof Request && input.url.startsWith(window.location.origin + "/")) {
        const url = new URL(input.url);
        if (!url.pathname.startsWith(prefix + "/")) {
          url.pathname = prefix + url.pathname;
          input = new Request(url, input);
        }
      }
      return originalFetch(input, init);
    };

    document.querySelectorAll<HTMLAnchorElement>('a[href^="/api/"]').forEach((anchor) => {
      const href = anchor.getAttribute("href");
      if (href && !href.startsWith(prefix + "/")) anchor.setAttribute("href", prefix + href);
    });

    return () => {
      window.fetch = originalFetch;
    };
  }, []);

  return null;
}
