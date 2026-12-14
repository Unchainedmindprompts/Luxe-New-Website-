"use client";

import { useEffect } from "react";

/**
 * Zero-DOM, zero-human-bundle W3C WebMCP (`navigator.modelContext`) bridge.
 *
 * Regular mobile and desktop browsers exit immediately on the `'modelContext' in navigator`
 * guard without downloading `@/lib/agent-handoff`. WebMCP-capable browser agents
 * (e.g. Chrome 146+ Model Context API) dynamically load and register Luxe's tools.
 */
export function WebMcpBridge() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("modelContext" in navigator)) {
      return;
    }

    let cancelled = false;
    let dispose: (() => void) | undefined;

    import("@/lib/agent-handoff")
      .then(({ registerLuxeWebMcpTools }) => {
        if (cancelled) return;
        const mc = (navigator as Navigator & { modelContext?: unknown })
          .modelContext;
        dispose = registerLuxeWebMcpTools(mc);
      })
      .catch(() => {
        // Never disrupt user sessions if experimental browser API changes
      });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, []);

  return null;
}
