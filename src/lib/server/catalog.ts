import "server-only";
import { unstable_cache } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { IDEAS, ITEMS } from "@/data/library";
import { rank } from "@/lib/filters";
import { guard } from "@/lib/safety";
import type { Idea, Item } from "@/lib/types";
import { publicDb, supabaseReady } from "./supabase";

export interface Catalog { items: Item[]; ideas: Idea[]; from: "db" | "library" }

/* eslint-disable @typescript-eslint/no-explicit-any */
export const IDEA_COLS = "*, steps(position, text, measure, sharp, scene), idea_tools(tool_id), sources(url, platform, author, note)";
export function ideaFromRow(r: any): Idea {
  return {
    slug: r.slug, item: r.item_slug, material: r.material, title: r.title, benefit: r.benefit, minutes: r.minutes, difficulty: r.difficulty,
    extras: r.extras, tags: r.tags, storage: r.storage, status: r.status, origin: r.origin, notes: r.notes,
    search: { ar: r.search_ar, en: r.search_en }, result: r.result, tools: r.idea_tools.map((t: any) => t.tool_id), source: r.sources[0] ?? null,
    steps: [...r.steps].sort((a: any, b: any) => a.position - b.position).map((s: any) => ({ text: s.text, scene: s.scene, ...(s.measure ? { measure: s.measure } : {}), ...(s.sharp ? { sharp: true } : {}) })),
  };
}
export async function loadFrom(db: SupabaseClient): Promise<Catalog> {
  const [items, ideas] = await Promise.all([db.from("items").select("*").order("position"), db.from("ideas").select(IDEA_COLS)]);
  if (items.error || ideas.error) throw new Error((items.error ?? ideas.error)!.message);
  if (!items.data.length) throw new Error("empty catalog (run seed.sql)");
  return { items: items.data as Item[], ideas: ideas.data.map(ideaFromRow), from: "db" };
}

const cached = unstable_cache(() => loadFrom(publicDb()), ["catalog-v1"], { tags: ["catalog"], revalidate: 60 });
let lastGood: Catalog | null = null, retryAt = 0;

/** قاعدة البيانات أولًا، ثم آخر نسخة ناجحة، ثم المكتبة المدمجة في الكود */
export async function getCatalog(): Promise<Catalog> {
  let c: Catalog = lastGood ?? { items: ITEMS, ideas: IDEAS, from: "library" };
  if (supabaseReady && Date.now() > retryAt) {
    try { c = lastGood = await cached(); }
    catch (e) { retryAt = Date.now() + 30_000; console.error("catalog: falling back to library:", (e as Error).message); }
  }
  const showDrafts = process.env.SHOW_DRAFTS !== "false";
  return { ...c, ideas: c.ideas.filter((i) => showDrafts || i.status !== "draft") };
}
export async function getItem(slug: string) {
  const c = await getCatalog(), item = c.items.find((i) => i.slug === slug);
  return item ? { item, ideas: guard(c.ideas.filter((i) => i.item === slug), { itemText: item.name }).sort(rank) } : null;
}
export async function getIdea(slug: string) {
  const c = await getCatalog(), idea = guard(c.ideas.filter((i) => i.slug === slug))[0], item = idea && c.items.find((i) => i.slug === idea.item);
  return idea && item && guard([idea], { itemText: item.name }).length ? { idea, item } : null;
}
