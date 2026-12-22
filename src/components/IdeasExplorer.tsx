"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FILTERS, applyFilters, missingTools, type FilterId } from "@/lib/filters";
import { guard } from "@/lib/safety";
import { TOOLS, toolName, type Idea, type ToolId } from "@/lib/types";
import { tab } from "@/lib/client/store";
import { IdeaCard } from "./IdeaCard";
import { Notice } from "./ui";

interface Props { ideas: Idea[]; tints: Record<string, string>; base?: string; askOil?: boolean; moreHref?: string }
export function IdeasExplorer({ ideas, tints, base = "/idea", askOil, moreHref }: Props) {
  const [filters, setFilters] = useState<FilterId[]>([]);
  const [tools, setTools] = useState<ToolId[] | null>(null);
  const [oily, setOily] = useState(false);
  useEffect(() => {
    const t = tab.get<ToolId[]>("tools");
    if (t) setTools(t);
    if (askOil && new URLSearchParams(location.search).get("c") === "oily") setOily(true);
  }, [askOil]);
  const pick = (t: ToolId[] | null) => { setTools(t); tab.set("tools", t); };

  const shown = useMemo(() => applyFilters(guard(ideas, { condition: oily ? "oily" : "unknown" }), filters), [ideas, filters, oily]);
  const can = shown.filter((i) => !missingTools(i, tools).length), near = shown.filter((i) => missingTools(i, tools).length);
  const grid = (list: Idea[]) => <div className="grid grid-cols-2 gap-3">{list.map((i) => <IdeaCard key={i.slug} i={i} tint={tints[i.item] ?? "#ECEAF4"} href={`${base}/${i.slug}`} missing={missingTools(i, tools).map(toolName)} />)}</div>;

  return (
    <div className="space-y-5 px-4 pb-10">
      {askOil && (
        <fieldset className="space-y-2">
          <legend className="mb-2 font-semibold">الكرتون عليه زيت؟</legend>
          <div className="flex gap-2">
            <button className="chip" aria-pressed={!oily} onClick={() => setOily(false)}>الغطا نظيف</button>
            <button className="chip" aria-pressed={oily} onClick={() => setOily(true)}>كله عليه زيت</button>
          </div>
          {oily && <Notice title="أفكار التخزين مخفية"><p>الكرتون الملوث بالزيت ما ينفع للتخزين ولا يلمس الأكل. قص الجزء النظيف واستخدمه، والباقي ارمه.</p></Notice>}
        </fieldset>
      )}
      <fieldset>
        <legend className="mb-2 font-semibold">وش عندك من الأدوات؟ <span className="text-sm font-normal text-soft">اختياري</span></legend>
        <div className="flex flex-wrap gap-2">
          {TOOLS.map((t) => { const on = !!tools?.includes(t.id); return <button key={t.id} className="chip" aria-pressed={on} onClick={() => { const n = on ? tools!.filter((x) => x !== t.id) : [...(tools ?? []), t.id]; pick(n.length ? n : null); }}>{t.name}</button>; })}
          <button className="chip" aria-pressed={tools?.length === 0} onClick={() => pick(tools?.length === 0 ? null : [])}>لا شيء</button>
        </div>
      </fieldset>
      <div role="group" aria-label="فلاتر" className="no-bar -mx-4 flex gap-2 overflow-x-auto border-y-2 border-line bg-white px-4 py-3">
        {FILTERS.map((f) => { const on = filters.includes(f.id); return <button key={f.id} className="chip" aria-pressed={on} onClick={() => setFilters(on ? filters.filter((x) => x !== f.id) : [...filters, f.id])}>{f.name}</button>; })}
      </div>
      <div aria-live="polite" className="space-y-5">
        {can.length > 0 && grid(can)}
        {!can.length && (
          <Notice tone="plain" title={near.length ? "ما فيه فكرة تكفيها أدواتك الحالية" : "ما فيه فكرة بهذي الفلاتر"}>
            <p className="mt-1 text-soft">{near.length ? "الأفكار اللي تحت تحتاج أدوات زيادة." : "خفّف الفلاتر، أو جرّب غرض ثاني."}</p>
            <button className="btn-line mt-3 w-full" onClick={() => { setFilters([]); pick(null); }}>امسح الاختيارات</button>
          </Notice>
        )}
        {near.length > 0 && <section className="space-y-3"><h2 className="font-semibold">تحتاج أدوات زيادة</h2>{grid(near)}</section>}
      </div>
      {moreHref && <Link href={moreHref} className="btn-line w-full">اقترح لي أفكار غيرها</Link>}
    </div>
  );
}
