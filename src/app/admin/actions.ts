"use server";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ACTIONS, SHAPES, genericScene } from "@/lib/generic-scene";
import { VIOLATION_TEXT, violations } from "@/lib/safety";
import { strip } from "@/lib/scene";
import { parseSourceUrl } from "@/lib/sources";
import { MATERIALS, STATUSES, TAGS, TOOL_IDS } from "@/lib/types";
import { ideaFromRow, IDEA_COLS } from "@/lib/server/catalog";
import { adminDb } from "@/lib/server/supabase";

export async function setStatus(slug: string, status: string): Promise<{ error?: string }> {
  const db = await adminDb(), s = z.enum(STATUSES).safeParse(status);
  if (!db) return { error: "ما عندك صلاحية." };
  if (!s.success) return { error: "حالة غير معروفة." };
  if (s.data === "tested" || s.data === "published") {
    const { data } = await db.from("ideas").select(`${IDEA_COLS}, items(name)`).eq("slug", slug).single();
    if (!data) return { error: "الفكرة مو موجودة." };
    const v = violations(ideaFromRow(data), (data as unknown as { items: { name: string } }).items.name);
    if (v.length) return { error: v.map((x) => VIOLATION_TEXT[x]).join(" ") };
  }
  const { data, error } = await db.from("ideas").update({ status: s.data }).eq("slug", slug).select("slug");
  if (error || !data.length) return { error: "ما انحفظ التغيير." };
  updateTag("catalog");
  return {};
}
export async function resolveReport(id: string): Promise<void> {
  const db = await adminDb();
  if (db && z.uuid().safeParse(id).success) await db.from("reports").update({ resolved: true }).eq("id", id);
}

const Form = z.object({
  item: z.string().min(1), material: z.enum(MATERIALS), shape: z.enum(SHAPES),
  title: z.string().trim().min(2, "اكتب اسم الفكرة").max(80), benefit: z.string().trim().min(5, "اكتب الفائدة").max(300),
  minutes: z.number().int().min(1).max(600), difficulty: z.enum(["easy", "medium", "hard"]),
  tools: z.array(z.enum(TOOL_IDS)), tags: z.array(z.enum(TAGS)), extras: z.array(z.string().trim().min(1).max(60)).max(15), storage: z.boolean(),
  searchAr: z.string().trim().max(120), searchEn: z.string().trim().max(120),
  sourceUrl: z.string().trim().max(500), sourceAuthor: z.string().trim().max(80), sourceNote: z.string().trim().max(500),
  steps: z.array(z.object({ text: z.string().trim().min(3, "فيه خطوة فاضية").max(400), measure: z.string().trim().max(60), action: z.enum(ACTIONS), sharp: z.boolean() })).min(2, "اكتب خطوتين على الأقل").max(12),
});
export type IdeaForm = z.infer<typeof Form>;

export async function createIdea(input: IdeaForm): Promise<{ error: string }> {
  const db = await adminDb();
  if (!db) return { error: "ما عندك صلاحية." };
  const p = Form.safeParse(input);
  if (!p.success) return { error: p.error.issues[0].message };
  const f = p.data;
  const { data: item } = await db.from("items").select("name").eq("slug", f.item).single();
  if (!item) return { error: "الغرض مو موجود." };
  const source = f.sourceUrl ? parseSourceUrl(f.sourceUrl) : null;
  if (f.sourceUrl && !source) return { error: "رابط المصدر مو صحيح." };
  const steps = f.steps.map((s) => ({ text: s.text, ...(s.measure ? { measure: s.measure } : {}), sharp: s.sharp, scene: genericScene(f.shape, s.action, s.measure || null) }));
  const v = violations({ title: f.title, benefit: f.benefit, steps, material: f.material, tags: f.tags, extras: f.extras }, item.name);
  if (v.length) return { error: v.map((x) => VIOLATION_TEXT[x]).join(" ") };
  const slug = `idea-${crypto.randomUUID().slice(0, 8)}`;
  const { error } = await db.rpc("save_idea", { p: {
    slug, item: f.item, material: f.material, title: f.title, benefit: f.benefit, minutes: f.minutes, difficulty: f.difficulty, extras: f.extras, tags: f.tags,
    storage: f.storage || f.tags.includes("storage"), notes: [], search: { ar: f.searchAr || f.title, en: f.searchEn || f.searchAr || f.title }, tools: f.tools, steps,
    result: strip(genericScene(f.shape, f.steps.at(-1)!.action)), source: source && { ...source, author: f.sourceAuthor || null, note: f.sourceNote || null } } });
  if (error) { console.error("save_idea:", error.message); return { error: "ما انحفظت الفكرة. راجع الحقول." }; }
  updateTag("catalog");
  redirect("/admin");
}
