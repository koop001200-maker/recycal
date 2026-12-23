import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { device } from "./store";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
let c: SupabaseClient | null = null;
export const db = () => (url && key ? (c ??= createBrowserClient(url, key)) : null);
export const userId = async () => (await db()?.auth.getSession())?.data.session?.user.id ?? null;

/** أفكار الذكاء الاصطناعي، أو أي فكرة بدون Supabase، تُحفظ على الجهاز فقط */
const local = (slug: string) => !db() || slug.startsWith("ai-");
const list = (k: string) => device.get<string[]>(k) ?? [];
const setLocal = (k: string, slug: string, on: boolean) => device.set(k, on ? [...new Set([slug, ...list(k)])] : list(k).filter((s) => s !== slug));
async function ideaId(slug: string) {
  const { data, error } = await db()!.from("ideas").select("id").eq("slug", slug).single();
  if (error) throw error;
  return data.id as string;
}
export class NeedLogin extends Error {}

export async function isSaved(slug: string) {
  if (local(slug)) return list("saved").includes(slug);
  if (!(await userId())) return false;
  const { data } = await db()!.from("saved_ideas").select("idea_id, ideas!inner(slug)").eq("ideas.slug", slug).maybeSingle();
  return !!data;
}
export async function setSaved(slug: string, on: boolean) {
  if (local(slug)) { setLocal("saved", slug, on); return; }
  if (!(await userId())) throw new NeedLogin();
  const id = await ideaId(slug), t = db()!.from("saved_ideas");
  const { error } = on ? await t.upsert({ idea_id: id }, { onConflict: "user_id,idea_id", ignoreDuplicates: true }) : await t.delete().eq("idea_id", id);
  if (error) throw error;
}
export async function savedSlugs(): Promise<string[]> {
  const ai = list("saved").filter(local);
  if (!db() || !(await userId())) return ai;
  const { data, error } = await db()!.from("saved_ideas").select("ideas!inner(slug)").order("created_at", { ascending: false });
  if (error) throw error;
  return [...(data as unknown as { ideas: { slug: string } }[]).map((r) => r.ideas.slug), ...ai];
}

export const doneLocal = (slug: string) => list("done").includes(slug);
/** "سويتها" تُسجَّل على الجهاز دائمًا، وفي الحساب إذا كان مسجلًا */
export async function markDone(slug: string) {
  setLocal("done", slug, true);
  if (local(slug) || !(await userId())) return;
  const { error } = await db()!.from("completions").upsert({ idea_id: await ideaId(slug) }, { onConflict: "user_id,idea_id", ignoreDuplicates: true });
  if (error) throw error;
}
export const canUpload = (slug: string) => !local(slug);
export async function uploadResult(slug: string, blob: Blob): Promise<string> {
  const uid = await userId();
  if (!uid) throw new NeedLogin();
  const path = `${uid}/${slug}.jpg`, s = db()!.storage.from("results");
  const up = await s.upload(path, blob, { upsert: true, contentType: "image/jpeg" });
  if (up.error) throw up.error;
  const { error } = await db()!.from("completions").upsert({ idea_id: await ideaId(slug), photo_path: path }, { onConflict: "user_id,idea_id" });
  if (error) throw error;
  setLocal("done", slug, true);
  return photoUrl(path);
}
async function photoUrl(path: string) {
  const { data, error } = await db()!.storage.from("results").createSignedUrl(path, 3600);
  if (error) throw error;
  return data.signedUrl;
}
export async function myResult(slug: string): Promise<string | null> {
  if (local(slug) || !(await userId())) return null;
  const { data } = await db()!.from("completions").select("photo_path, ideas!inner(slug)").eq("ideas.slug", slug).maybeSingle();
  return data?.photo_path ? photoUrl(data.photo_path) : null;
}
/** يحذف الحساب والصور والمحفوظات من الخادم، ثم يطلع من الجلسة */
export async function deleteAccount() {
  if (!(await fetch("/api/account", { method: "DELETE" })).ok) throw new Error("delete");
  await db()?.auth.signOut({ scope: "local" });
}
export async function deleteResult(slug: string) {
  const uid = await userId();
  if (!uid) throw new NeedLogin();
  const { error } = await db()!.storage.from("results").remove([`${uid}/${slug}.jpg`]);
  if (error) throw error;
  const row = await db()!.from("completions").update({ photo_path: null }).eq("idea_id", await ideaId(slug));
  if (row.error) throw row.error;
}
