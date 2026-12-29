import { createContext, useContext, useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

/**
 * Authentication state (Supabase Auth, Phase 7).
 * When Supabase is not connected yet this stays in a signed-out
 * "local mode" and the auth actions explain what is missing.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;

    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const friendlyError = (message) => {
    if (/invalid login credentials/i.test(message)) return "Email atau kata sandi salah.";
    if (/already registered|already exists/i.test(message)) return "Email ini sudah memiliki akun. Silakan masuk.";
    if (/password should be/i.test(message)) return "Kata sandi minimal 6 karakter.";
    if (/email.*confirm/i.test(message)) return "Silakan periksa email Anda untuk konfirmasi pendaftaran.";
    return message;
  };

  const signUp = async (email, password, displayName) => {
    if (!isSupabaseConfigured) throw new Error("not-configured");
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/masuk`,
        data: displayName ? { display_name: displayName } : undefined,
      },
    });
    if (error) throw new Error(friendlyError(error.message));
    return data;
  };

  const signIn = async (email, password) => {
    if (!isSupabaseConfigured) throw new Error("not-configured");
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(friendlyError(error.message));
    return data;
  };

  const signOut = async () => {
    if (!isSupabaseConfigured) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isConfigured: isSupabaseConfigured, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth harus dipakai di dalam <AuthProvider>");
  return context;
}
