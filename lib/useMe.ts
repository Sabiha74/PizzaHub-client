"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { apiFetch, clearJwtToken, type SessionUser } from "@/lib/api";

async function fetchMe(): Promise<SessionUser> {
  const data = await apiFetch<{ user: SessionUser }>("/api/me");
  return data.user;
}

/**
 * Returns the trusted, DB-fresh user (GET /api/me) once the Better Auth
 * session is known. `isPending` covers the session-restore window so private
 * pages never flash a redirect to Sign In on reload.
 */
export function useMe() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const sessionUserId = session?.user?.id;
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadedForId, setLoadedForId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionPending || !sessionUserId) return;
    let cancelled = false;
    apiFetch<{ user: SessionUser }>("/api/me")
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
          setError(null);
          setLoadedForId(sessionUserId);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setUser(null);
          setError(err instanceof Error ? err.message : "Could not load your profile");
          setLoadedForId(sessionUserId);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [sessionUserId, sessionPending]);

  const refresh = useCallback(async () => {
    try {
      const fresh = await fetchMe();
      setUser(fresh);
      setError(null);
      setLoadedForId(fresh.id);
    } catch (err) {
      setUser(null);
      setError(err instanceof Error ? err.message : "Could not load your profile");
    }
  }, []);

  const signOut = useCallback(async () => {
    clearJwtToken();
    await authClient.signOut();
    setUser(null);
    setLoadedForId(null);
  }, []);

  return {
    user,
    isPending: sessionPending || (Boolean(sessionUserId) && loadedForId !== sessionUserId),
    isAuthenticated: Boolean(session?.user),
    error,
    refresh,
    signOut,
  };
}

export function roleDashboardPath(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "vendor") return "/dashboard/vendor";
  return "/dashboard/customer";
}
