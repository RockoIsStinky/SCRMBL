import { supabase } from "./supabase";

let authPromise = null;
export function initAuth() {
  if (!authPromise) {
    authPromise = (async () => {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) throw error;
      if (session) return session.user;

      const { data, error: authError } =
        await supabase.auth.signInAnonymously();

      if (authError) throw authError;

      return data.user;
    })().catch((err) => {
      authPromise = null;
      throw err;
    });
  }

  return authPromise;
}
// getters
export async function getUsername() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("not authenticated");

  const { data, error } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .maybeSingle();
  if (error) throw error;
  return data?.username ?? null;
}
export async function setUsername(username) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) throw new Error("not authenticated");

  const { error } = await supabase.from("profiles").insert({
    id: user.id,
    username: username.trim(),
  });

  if (error) throw error;
}
