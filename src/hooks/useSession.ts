"use client";

import { useSyncExternalStore, useCallback } from "react";
import { getSessionId, getUsername } from "@/lib/session";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

export function useSession() {
  const sessionId = useSyncExternalStore(
    subscribe,
    useCallback(() => getSessionId(), []),
    () => ""
  );
  const username = useSyncExternalStore(
    subscribe,
    useCallback(() => getUsername(), []),
    () => "Visiteur"
  );

  return { sessionId, username };
}
