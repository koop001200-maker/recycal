import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL, ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
export const supabaseReady = Boolean(URL_ && ANON);

/** قراءة عامة بصلاحية الزائر، مع مهلة قصيرة حتى لا يتعطل التصفح */
export const publicDb = () =>
  createClient(URL_!, ANON!, {
    auth: { persistSession: false },
    global: { fetch: (u, o) => fetch(u, { ...o, cache: "no-store", signal: AbortSignal.timeout(3000) }) },
  });

/** صلاحيات كاملة: للحد اليومي والتخزين المؤقت والبلاغات فقط */
export const serviceDb = () => {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return URL_ && key
    ? createClient(URL_, key, { auth: { persistSession: false }, global: { fetch: (u, o) => fetch(u, { ...o, cache: "no-store", signal: AbortSignal.timeout(3000) }) } })
    : null;
};

/** بصلاحيات المستخدم المسجل */
export async function sessionDb() {
  const jar = await cookies();
  return createServerClient(URL_!, ANON!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (all) => { try { all.forEach(({ name, value, options }) => jar.set(name, value, options)); } catch { /* داخل Server Component: proxy.ts يتولى التجديد */ } },
    },
  });
}

export async function currentUserId(): Promise<string | null> {
  if (!supabaseReady) return null;
  const jar = await cookies();
  if (!jar.getAll().some((c) => c.name.startsWith("sb-"))) return null;
  try { return (await (await sessionDb()).auth.getUser()).data.user?.id ?? null; } catch { return null; }
}

export async function adminDb() {
  if (!supabaseReady) return null;
  const db = await sessionDb();
  const { data } = await db.auth.getUser();
  if (!data.user) return null;
  const { data: ok } = await db.rpc("is_admin");
  return ok === true ? db : null;
}
