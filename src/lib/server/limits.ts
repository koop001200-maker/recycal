import "server-only";
import { createHmac, randomBytes, randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { currentUserId, serviceDb } from "./supabase";

const SECRET = process.env.VISITOR_SECRET || randomBytes(32).toString("hex");
const hash = (s: string) => createHmac("sha256", SECRET).update(s).digest("hex").slice(0, 32);
const num = (v: string | undefined, d: number) => (v && Number.isFinite(+v) && +v >= 0 ? +v : d);
const day = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Riyadh" }).format(new Date());

/* بديل في الذاكرة إذا Supabase غير مربوط: لكل نسخة خادم على حدة */
let memDay = "", mem = new Map<string, number>();
function memConsume(keys: string[], limits: number[]) {
  if (memDay !== day()) { memDay = day(); mem = new Map(); }
  if (keys.some((k, i) => (mem.get(k) ?? 0) >= limits[i])) return false;
  keys.forEach((k) => mem.set(k, (mem.get(k) ?? 0) + 1));
  return true;
}
async function consume(keys: string[], limits: number[]): Promise<boolean> {
  const db = serviceDb();
  if (db) {
    const { data, error } = await db.rpc("consume_ai_quota", { p_keys: keys, p_limits: limits });
    if (!error) return data === true;
    console.error("quota:", error.message);
  }
  return memConsume(keys, limits);
}

async function who() {
  const uid = await currentUserId();
  const jar = await cookies();
  let v = jar.get("vid")?.value;
  if (!v || !/^[0-9a-f-]{36}$/.test(v)) { v = randomUUID(); jar.set("vid", v, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", maxAge: 31536000, path: "/" }); }
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  return { user: uid ? `u:${uid}` : `v:${hash(v)}`, ip: `ip:${hash(ip)}` };
}
export async function consumeAi() {
  const w = await who();
  return consume([w.user, w.ip, "all"], [num(process.env.AI_DAILY_LIMIT_PER_USER, 10), num(process.env.AI_DAILY_LIMIT_PER_IP, 60), num(process.env.AI_DAILY_LIMIT_TOTAL, 500)]);
}
export async function consumeReport() {
  const w = await who();
  return consume([`r-${w.user}`, `r-${w.ip}`], [5, 30]);
}

/* ───── تخزين النتائج المتكررة ───── */
const store = new Map<string, { v: unknown; exp: number }>();
export async function cacheGet<T>(key: string): Promise<T | null> {
  const m = store.get(key);
  if (m && m.exp > Date.now()) return m.v as T;
  const db = serviceDb();
  if (!db) return null;
  try {
    const { data } = await db.from("ai_cache").select("value").eq("key", key).gt("expires_at", new Date().toISOString()).maybeSingle();
    return (data?.value as T) ?? null;
  } catch { return null; }
}
export async function cacheSet(key: string, v: unknown, days = 30) {
  const exp = Date.now() + days * 864e5;
  if (store.size > 500) store.delete(store.keys().next().value!);
  store.set(key, { v, exp });
  try { await serviceDb()?.from("ai_cache").upsert({ key, value: v, expires_at: new Date(exp).toISOString() }); } catch { /* التخزين تحسين فقط */ }
}
