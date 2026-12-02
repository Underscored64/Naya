import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";

// Reactive auth state for the whole app: the current user + session, refreshed on
// every Supabase auth event (login, logout, token refresh). Components read this
// via useAuth(); they never touch the auth client themselves.
interface AuthValue {
  user: User | null;
  session: Session | null;
  // True until the session is restored, so guarded routes do not bounce a
  // logged-in user to /login before the session loads.
  loading: boolean;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChange is the single source of truth for the session. On
    // subscription it emits INITIAL_SESSION with the restored session (or null),
    // then SIGNED_IN / SIGNED_OUT / TOKEN_REFRESHED / USER_UPDATED as the account
    // changes. Routing every write through this one subscription keeps state
    // consistent:
    //   - SIGNED_IN updates the user, SIGNED_OUT clears it, and session/user
    //     changes are reflected immediately;
    //   - no separate getSession() read can clobber a fresh event with a stale
    //     mount-time snapshot (the race the previous version had);
    //   - the subscription is the only thing torn down on unmount, so cleanup is
    //     complete and a post-unmount setState can never happen.
    let active = true;
    const { data: sub } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return;
      setSession(next);
      setUser(next?.user ?? null);
      // The first event always reports the restored (or empty) session, so once
      // it has been processed the session state is known and guarded routes may
      // render.
      if (event === "INITIAL_SESSION") setLoading(false);
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthValue>(
    () => ({ user, session, loading }),
    [user, session, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
