import { createContext, useContext, useEffect, useState, useCallback, useRef, type ReactNode } from "react";
import pb from "./pocketbase";
import type { Player, Role } from "./types";

interface AuthContextValue {
  user: Player | null;
  loading: boolean;
  /** True while the admin-status check is in-flight — treat like loading */
  enriching: boolean;
  signup: (email: string, password: string, role: Role) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function fetchAdminStatus(): Promise<boolean> {
  if (!pb.authStore.isValid) return false;
  try {
    const res = await pb.send<{ isAdmin: boolean }>("/api/admin/check", {
      method: "GET",
      requestKey: null,
    });
    return res.isAdmin ?? false;
  } catch {
    return false;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<Player | null>(
    (pb.authStore.record as unknown as Player) ?? null
  );
  const [loading, setLoading] = useState(true);
  const [enriching, setEnriching] = useState(false);
  // Prevent stale admin checks from overwriting a later result
  const enrichSeqRef = useRef(0);

  /** Resolve the current auth record, fetch admin status, update state. */
  const syncUser = useCallback(async () => {
    const record = pb.authStore.record as unknown as Player | null;
    if (!record) {
      setUser(null);
      return;
    }
    const seq = ++enrichSeqRef.current;
    setEnriching(true);
    try {
      const isAdmin = await fetchAdminStatus();
      if (seq === enrichSeqRef.current) {
        setUser({ ...record, isAdmin });
      }
    } finally {
      if (seq === enrichSeqRef.current) {
        setEnriching(false);
      }
    }
  }, []);

  useEffect(() => {
    // onChange fires whenever the auth store changes (login, logout, refresh)
    const unsub = pb.authStore.onChange(() => {
      const record = pb.authStore.record as unknown as Player | null;
      if (!record) {
        setUser(null);
        setEnriching(false);
        return;
      }
      // Show the raw record immediately so UI isn't null, then enrich
      setUser(record);
      syncUser();
    });

    // On mount: refresh existing session and enrich
    (async () => {
      try {
        if (pb.authStore.isValid) {
          await pb.collection("users").authRefresh({ requestKey: null });
          await syncUser();
        }
      } catch {
        pb.authStore.clear();
      } finally {
        setLoading(false);
      }
    })();

    return () => unsub();
  }, [syncUser]);

  const signup = async (email: string, password: string, role: Role) => {
    await pb.collection("users").create({ email, password, passwordConfirm: password, role });
    await pb.collection("users").authWithPassword(email, password);
    // syncUser is triggered by onChange above
  };

  const login = async (email: string, password: string) => {
    await pb.collection("users").authWithPassword(email, password);
    // syncUser is triggered by onChange above
  };

  const logout = () => {
    pb.authStore.clear();
    setUser(null);
    setEnriching(false);
  };

  const refresh = async () => {
    await pb.collection("users").authRefresh({ requestKey: null });
    await syncUser();
  };

  return (
    <AuthContext.Provider value={{ user, loading, enriching, signup, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
