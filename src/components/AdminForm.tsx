"use client";
import { useState, useTransition } from "react";
import { createIdea, type IdeaForm } from "@/app/admin/actions";
import { ACTIONS, ACTION_NAME, SHAPES, SHAPE_NAME, genericScene, type Action, type Shape } from "@/lib/generic-scene";
import { stepIsSharp } from "@/lib/safety";
import { MATERIALS, MATERIAL_NAME, TAGS, TOOLS, type Material } from "@/lib/types";
import { Scene } from "./Scene";
import { Notice } from "./ui";
const TAG: Record<(typeof TAGS)[number], string> = { kids: "للأطفال", kitchen: "للمطبخ", storage: "للتخزين", garden: "للزراعة", decor: "للديكور" };
const SHAPE_OF: Record<string, Shape> = { "water-5l": "jug", "water-300ml": "bottle", "pizza-box": "sheet", "bread-bag": "bag", "can-jar": "can" };
const blank = { text: "", measure: "", action: "clean" as Action, sharp: false };
export function AdminForm({ items }: { items: { slug: string; name: string; material: Material[] }[] }) {
  const [f, setF] = useState<IdeaForm>({ item: items[0].slug, material: items[0].material[0], shape: SHAPE_OF[items[0].slug] ?? "other", title: "", benefit: "", minutes: 10, difficulty: "easy", tools: [], tags: [], extras: [], storage: false, searchAr: "", searchEn: "", sourceUrl: "", sourceAuthor: "", sourceNote: "", steps: [blank, blank] });
  const [extras, setExtras] = useState(""), [err, setErr] = useState(""), [busy, go] = useTransition();
  const set = <K extends keyof IdeaForm>(k: K, v: IdeaForm[K]) => setF((o) => ({ ...o, [k]: v }));
  const step = (n: number, p: Partial<IdeaForm["steps"][number]>) => set("steps", f.steps.map((s, k) => (k === n ? { ...s, ...p } : s)));
  const flip = <T,>(a: T[], x: T) => (a.includes(x) ? a.filter((y) => y !== x) : [...a, x]);
  const L = ({ t, children }: { t: string; children: React.ReactNode }) => <label className="block font-semibold">{t}<span className="mt-1.5 block font-normal">{children}</span></label>;
  const text = (k: "title" | "benefit" | "searchAr" | "searchEn" | "sourceUrl" | "sourceAuthor" | "sourceNote", p: React.InputHTMLAttributes<HTMLInputElement> = {}) => <input name={k} className="field" value={f[k]} onChange={(e) => set(k, e.target.value)} {...p} />;
  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); setErr(""); go(async () => { const r = await createIdea({ ...f, extras: extras.split(/[،,\n]/).map((x) => x.trim()).filter(Boolean) }); if (r?.error) setErr(r.error); }); }}>
      <fieldset className="space-y-3 rounded-3xl border-2 border-line bg-white p-4"><legend className="px-2 font-bold">مصدر الإلهام (اختياري)</legend>
        <p className="text-sm text-soft">الصق الرابط وبس. ما نسحب من المنشور صور ولا نص، واكتب الخطوات بصياغتك.</p>
        {L({ t: "رابط المنشور", children: text("sourceUrl", { type: "url", dir: "ltr", placeholder: "https://" }) })}
        {L({ t: "صاحب المنشور، إذا كان ظاهر", children: text("sourceAuthor") })}
        {L({ t: "ملاحظة لك", children: text("sourceNote") })}
      </fieldset>
      {L({ t: "الغرض", children: <select className="field" value={f.item} onChange={(e) => { const it = items.find((i) => i.slug === e.target.value)!; setF((o) => ({ ...o, item: it.slug, material: it.material[0], shape: SHAPE_OF[it.slug] ?? "other" })); }}>{items.map((i) => <option key={i.slug} value={i.slug}>{i.name}</option>)}</select> })}
      <div className="grid grid-cols-2 gap-3">
        {L({ t: "المادة", children: <select className="field" value={f.material} onChange={(e) => set("material", e.target.value as Material)}>{MATERIALS.map((m) => <option key={m} value={m}>{MATERIAL_NAME[m]}</option>)}</select> })}
        {L({ t: "شكل الرسم", children: <select className="field" value={f.shape} onChange={(e) => set("shape", e.target.value as Shape)}>{SHAPES.map((s) => <option key={s} value={s}>{SHAPE_NAME[s]}</option>)}</select> })}
      </div>
      {L({ t: "اسم الفكرة", children: text("title", { required: true, maxLength: 80 }) })}
      {L({ t: "الفائدة", children: text("benefit", { required: true, maxLength: 300 }) })}
      <div className="grid grid-cols-2 gap-3">
        {L({ t: "الوقت بالدقايق", children: <input type="number" min={1} max={600} className="field" value={f.minutes} onChange={(e) => set("minutes", Number(e.target.value))} /> })}
        {L({ t: "الصعوبة", children: <select className="field" value={f.difficulty} onChange={(e) => set("difficulty", e.target.value as IdeaForm["difficulty"])}><option value="easy">سهلة</option><option value="medium">متوسطة</option><option value="hard">تحتاج صبر</option></select> })}
      </div>
      <fieldset><legend className="mb-2 font-semibold">الأدوات</legend><div className="flex flex-wrap gap-2">{TOOLS.map((t) => <button type="button" key={t.id} className="chip" aria-pressed={f.tools.includes(t.id)} onClick={() => set("tools", flip(f.tools, t.id))}>{t.name}</button>)}</div></fieldset>
      {L({ t: "مواد ثانية، بينها فاصلة", children: <input className="field" value={extras} onChange={(e) => setExtras(e.target.value)} /> })}
      <fieldset><legend className="mb-2 font-semibold">تناسب</legend><div className="flex flex-wrap gap-2">{TAGS.map((t) => <button type="button" key={t} className="chip" aria-pressed={f.tags.includes(t)} onClick={() => set("tags", flip(f.tags, t))}>{TAG[t]}</button>)}</div></fieldset>
      <ol className="space-y-4">{f.steps.map((s, n) => (
        <li key={n} className="space-y-3 rounded-3xl border-2 border-line bg-white p-4">
          <div className="flex items-center justify-between"><b>الخطوة {n + 1}</b>{f.steps.length > 2 && <button type="button" className="min-h-11 text-sm text-warn-ink underline" onClick={() => set("steps", f.steps.filter((_, k) => k !== n))}>احذفها</button>}</div>
          <div className="rounded-2xl bg-[#ECEAF4]"><Scene scene={genericScene(f.shape, s.action, s.measure || null)} title={`رسم الخطوة ${n + 1}`} className="mx-auto max-h-52" /></div>
          <label className="block"><span className="text-sm font-semibold">النص، جملة أو جملتين</span><textarea className="field mt-1 py-3" rows={2} required maxLength={400} value={s.text} onChange={(e) => step(n, { text: e.target.value })} /></label>
          <div className="grid grid-cols-2 gap-3">
            <label><span className="text-sm font-semibold">الحركة في الرسم</span><select className="field mt-1" value={s.action} onChange={(e) => step(n, { action: e.target.value as Action })}>{ACTIONS.map((a) => <option key={a} value={a}>{ACTION_NAME[a]}</option>)}</select></label>
            <label><span className="text-sm font-semibold">القياس</span><input className="field mt-1" placeholder="12 سم" maxLength={60} value={s.measure} onChange={(e) => step(n, { measure: e.target.value })} /></label>
          </div>
          <label className="flex min-h-11 items-center gap-2"><input type="checkbox" className="size-5" checked={s.sharp || stepIsSharp(s, f.material)} disabled={!s.sharp && stepIsSharp(s, f.material)} onChange={(e) => step(n, { sharp: e.target.checked })} />خطوة حادة (يظهر تحذير)</label>
        </li>))}</ol>
      {f.steps.length < 12 && <button type="button" className="btn-line w-full" onClick={() => set("steps", [...f.steps, blank])}>أضف خطوة</button>}
      <fieldset className="space-y-3"><legend className="mb-2 font-bold">كلمات «أفكار مشابهة»</legend>{L({ t: "بالعربي", children: text("searchAr") })}{L({ t: "بالإنجليزي", children: text("searchEn", { dir: "ltr" }) })}</fieldset>
      {err && <Notice title="ما انحفظت"><p>{err}</p></Notice>}
      <button className="btn-main w-full" disabled={busy}>{busy ? "نحفظها…" : "احفظها كمسودة"}</button>
    </form>
  );
}
