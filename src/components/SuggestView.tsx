"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { keepAiIdeas, tab } from "@/lib/client/store";
import { detectHazard } from "@/lib/safety";
import { MATERIALS, MATERIAL_NAME, type Idea, type Material, type ToolId } from "@/lib/types";
import { IdeasExplorer } from "./IdeasExplorer";
import { Notice, Waiting } from "./ui";

const ERR: Record<string, string> = {
  off: "اقتراح الأفكار الجديدة مو شغال الحين.", limit: "وصلت حد اليوم للاقتراحات. يرجع بكرة.", busy: "عليه ضغط الحين. جرّب بعد دقيقة.", net: "ما فيه شبكة. تأكد من الإنترنت وجرّب.",
};
export function SuggestView() {
  const sp = useSearchParams(), r = useRouter();
  const item = (sp.get("item") ?? "").slice(0, 60), size = (sp.get("size") ?? "").slice(0, 40), cond = sp.get("c") ?? "unknown", more = sp.get("more") === "1";
  const given = MATERIALS.find((m) => m === sp.get("material")) ?? null;
  const [mat, setMat] = useState<Material | null>(given), [st, setSt] = useState<"ask" | "wait" | "ok" | "none" | "err">("ask"), [ideas, setIdeas] = useState<Idea[]>([]), [code, setCode] = useState("");
  const ran = useRef("");

  const run = useCallback(async (material: Material) => {
    setSt("wait");
    const body = { item, material, size, condition: ["clean", "dirty", "oily", "damaged", "hazardous"].includes(cond) ? cond : "unknown", tools: tab.get<ToolId[]>("tools"), more };
    const memo = `suggest:${JSON.stringify(body)}`, hit = tab.get<Idea[]>(memo);
    if (hit) { setIdeas(hit); return setSt("ok"); }
    try {
      const res = await fetch("/api/suggest", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), j = await res.json().catch(() => ({}));
      if (!res.ok) { setCode(j.error ?? ""); return setSt("err"); }
      if (j.kind === "hazard") return r.replace(`/disposal/${j.hazard}`);
      if (j.kind === "library") return r.replace(`/item/${j.slug}`);
      if (!j.ideas.length) return setSt("none");
      keepAiIdeas(j.ideas); tab.set(memo, j.ideas); setIdeas(j.ideas); setSt("ok");
    } catch { setCode("net"); setSt("err"); }
  }, [item, size, cond, more, r]);

  useEffect(() => {
    const h = detectHazard(item);
    if (h) return r.replace(`/disposal/${h}`);
    if (given && ran.current !== item) { ran.current = item; run(given); }
  }, [item, given, r, run]);

  if (!item) return <div className="px-4"><Notice tone="plain" title="ما كتبت اسم الغرض" /><Link href="/" className="btn-main mt-4 w-full">رجوع للبداية</Link></div>;
  return (
    <>
      <h1 className="px-4 pb-4 text-2xl leading-snug font-bold">أفكار لـ «{item}»</h1>
      {st === "ask" && !given && (
        <div className="space-y-4 px-4">
          <p className="text-soft">ما عندنا أفكار جاهزة لهذا الغرض. قل لنا مادته، ونقترح لك أفكار جديدة غير مجرّبة.</p>
          <div className="flex flex-wrap gap-2">{MATERIALS.map((m) => <button key={m} className="chip" aria-pressed={mat === m} onClick={() => setMat(m)}>{MATERIAL_NAME[m]}</button>)}</div>
          <button className="btn-main w-full" disabled={!mat} onClick={() => mat && run(mat)}>اقترح لي أفكار</button>
        </div>
      )}
      {st === "wait" && <Waiting text="نرتّب لك أفكار، ممكن تاخذ دقيقة…" />}
      {st === "ok" && <><p className="mx-4 mb-5 rounded-2xl border-2 border-ink p-3 text-[15px]">هذي أفكار مقترحة غير مجرّبة من الذكاء الاصطناعي. اقرأ الخطوات كلها قبل ما تبدأ.</p><IdeasExplorer ideas={ideas} tints={{}} base="/suggested" /></>}
      {st === "none" && <div className="space-y-4 px-4"><Notice tone="plain" title="ما لقينا فكرة آمنة ومفيدة لهذا الغرض"><p className="text-soft">جرّب تكتب اسمه بشكل أوضح، أو شوف الأفكار الجاهزة.</p></Notice><Link href="/ideas" className="btn-main w-full">شوف كل الأفكار</Link></div>}
      {st === "err" && <div className="space-y-3 px-4"><Notice title={ERR[code] ?? "ما قدرنا نجيب أفكار"}><p className="mt-1">الأفكار الجاهزة تشتغل عادي.</p></Notice>{code !== "off" && code !== "limit" && mat && <button className="btn-main w-full" onClick={() => run(mat)}>جرّب مرة ثانية</button>}<Link href="/ideas" className="btn-line w-full">شوف الأفكار الجاهزة</Link></div>}
    </>
  );
}
