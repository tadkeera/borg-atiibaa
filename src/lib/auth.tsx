import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session as SbSession, User } from "@supabase/supabase-js";

export type Role = "admin" | "receptionist";

interface AuthCtx {
  user: User | null;
  session: SbSession | null;
  role: Role | null;
  loading: boolean;
  isAdmin: boolean;
  isReceptionist: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

async function fetchRole(userId: string): Promise<Role | null> {
  const { data } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .order("role", { ascending: true }); // admin sorts before receptionist
  if (!data || data.length === 0) return null;
  if (data.some(r => r.role === "admin")) return "admin";
  return (data[0].role as Role) ?? null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<SbSession | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let subscription: { unsubscribe: () => void } | undefined;
    try {
      // Set up listener BEFORE getting session
      const res = supabase.auth.onAuthStateChange((_e, s) => {
        setSession(s);
        setUser(s?.user ?? null);
        if (s?.user) {
          setTimeout(() => { fetchRole(s.user.id).then(setRole).catch(() => setRole(null)); }, 0);
        } else {
          setRole(null);
        }
      });
      subscription = res.data.subscription;

      supabase.auth.getSession()
        .then(({ data: { session: s } }) => {
          setSession(s);
          setUser(s?.user ?? null);
          if (s?.user) fetchRole(s.user.id).then(setRole).catch(() => setRole(null)).finally(() => setLoading(false));
          else setLoading(false);
        })
        .catch((e) => { console.warn("[Auth] getSession failed:", e); setLoading(false); });
    } catch (e) {
      console.warn("[Auth] init failed:", e);
      setLoading(false);
    }

    return () => { try { subscription?.unsubscribe(); } catch {} };
  }, []);

  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };
  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { emailRedirectTo: `${window.location.origin}/dashboard` },
    });
    if (error) throw error;
  };
  const signOut = async () => { await supabase.auth.signOut(); };

  return (
    <Ctx.Provider value={{
      user, session, role, loading,
      isAdmin: role === "admin",
      isReceptionist: role === "receptionist",
      signIn, signUp, signOut,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth outside provider");
  return v;
}
