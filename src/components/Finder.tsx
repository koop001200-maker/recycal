"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { IdentifyCandidate } from "@/app/api/identify/route";
import { BANK_COUNT } from "@/data/bank";
import { shrink } from "@/lib/client/store";
import { matchItem } from "@/lib/match";
import { MATERIALS, MATERIAL_NAME, type Item, type Material } from "@/lib/types";
import { Scene } from "./Scene";
import { Ico, Notice, Waiting } from "./ui";

type View =
  | { v: "home" } | { v: "wait" } | { v: "error"; title: string; text: string; retry: boolean }
  | { v: "confirm"; c: IdentifyCandidate } | { v: "choices"; cs: IdentifyCandidate[] } | { v: "maybe"; q: string; slugs: string[] };

const ERR: Record<string, [string, string, boolean]> = {
  off: ["التعرف بالصور مو شغال الحين", "اكتب اسم الغرض أو اختاره من الشبكة. باقي التطبيق يشتغل عادي.", false],
  limit: ["وصلت حد اليوم للتصوير", "يرجع بكرة. اليوم تقدر تكتب اسم الغرض أو تختاره.", false],
  busy: ["عليه ضغط الحين", "جرّب بعد دقيقة، أو اختار الغرض من الشبكة.", true],
  bad_image: ["ما قدرنا نقرأ الصورة", "جرّب صورة ثانية بصيغة عادية.", true],
  too_big: ["الصورة كبيرة", "جرّب صورة ثانية.", true],
  net: ["ما فيه شبكة", "التعرف بالصور يحتاج إنترنت. الأفكار اللي فتحتها قبل تشتغل بدونه.", true],
};
const UNCLEAR: View = { v: "error", title: "الصورة مو واضحة", text: "صوّر الغرض لحاله، في إضاءة زينة، ومن قريب لين يعبّي الشاشة.", retry: true };

export function Finder({ items, ideaCount, children }: { items: Item[]; ideaCount: number; children?: ReactNode }) {
  const [view, setView] = useState<View>({ v: "home" }), [q, setQ] = useState(""), [on, setOn] = useState(true), [pic, setPic] = useState<string | null>(null);
  const r = useRouter(), cam = useRef<HTMLInputElement>(null), gal = useRef<HTMLInputElement>(null);
  useEffect(() => { fetch("/api/identify").then((x) => x.json()).then((x) => setOn(x.on !== false)).catch(() => {}); }, []);
  useEffect(() => () => { if (pic) URL.revokeObjectURL(pic); }, [pic]);
  const home = () => { setPic(null); setView({ v: "home" }); };

  async function onPhoto(f?: File) {
    if (!f) return;
    setView({ v: "wait" });
    try {
      const { blob, dark, flat } = await shrink(f);
      setPic(URL.createObjectURL(blob));
      if (dark || flat) return setView(UNCLEAR);
      const fd = new FormData(); fd.set("image", blob, "photo.jpg");
      let res: Response;
      try { res = await fetch("/api/identify", { method: "POST", body: fd, signal: AbortSignal.timeout(65_000) }); } catch { return fail("net"); }
      const j = await res.json().catch(() => ({}));
      if (!res.ok) return fail(j.error);
      if (j.kind === "sure") setView({ v: "confirm", c: j.candidates[0] });
      else if (j.kind === "choices") setView({ v: "choices", cs: j.candidates });
      else setView(UNCLEAR);
    } catch { fail("bad_image"); }
  }
  function fail(code: string) { const [title, text, retry] = ERR[code] ?? ["ما قدرنا نحلل الصورة", "جرّب مرة ثانية، أو اختار الغرض من الشبكة.", true]; setView({ v: "error", title, text, retry }); }
  function go(name: string, material: Material | null, size: string, condition: string) {
    const m = matchItem(name, items);
    if (m.kind === "hazard" || condition === "hazardous") return r.push(`/disposal/${m.kind === "hazard" ? m.hazard : "chemical"}`);
    if (m.kind === "item") return r.push(`/item/${m.slug}${condition === "oily" ? "?c=oily" : ""}`);
    if (m.kind === "maybe" && material === null) return setView({ v: "maybe", q: name, slugs: m.slugs });
    r.push(`/suggest?${new URLSearchParams({ item: name, ...(material ? { material } : {}), ...(size ? { size } : {}), ...(condition !== "unknown" ? { c: condition } : {}) })}`);
  }
  const inputs = (<>
    <input ref={cam} data-testid="camera" type="file" accept="image/*" capture="environment" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
    <input ref={gal} type="file" accept="image/*" hidden onChange={(e) => { onPhoto(e.target.files?.[0]); e.target.value = ""; }} />
  </>);
  const tile = (it: Item) => (
    <Link key={it.slug} href={`/item/${it.slug}`} data-item={it.slug} className="flex flex-col rounded-3xl p-3 transition-transform active:scale-[.98]" style={{ background: it.tint }}>
      <Scene scene={it.scene} title={it.name} className="mx-auto h-28 w-full" /><span className="mt-1 text-center text-[15px] leading-snug font-semibold">{it.name}</span>
    </Link>
  );
  const photo = pic && (/* eslint-disable-next-line @next/next/no-img-element */ <img src={pic} alt="الصورة اللي صوّرتها" className="max-h-56 w-full rounded-3xl bg-white object-contain" />);

  if (view.v !== "home") return (
    <main className="space-y-5 px-4 pb-10" aria-live="polite">
      {inputs}
      {view.v !== "maybe" && photo}
      {view.v === "wait" && <Waiting text="نشوف وش هذا الغرض…" />}
      {view.v === "error" && <><Notice title={view.title}><p className="mt-1">{view.text}</p></Notice>{view.retry && <button className="btn-main w-full" onClick={() => cam.current?.click()}><Ico n="camera" />صوّر مرة ثانية</button>}<h2 className="font-semibold">أو اختاره من هنا</h2><div className="grid grid-cols-2 gap-3">{items.map(tile)}</div></>}
      {view.v === "confirm" && <Confirm c={view.c} onGo={go} />}
      {view.v === "choices" && <><h1 className="text-2xl font-bold">مو متأكدين. أي واحد منها؟</h1><div className="space-y-3">{view.cs.map((c, k) => (
        <button key={k} className="flex w-full items-center gap-3 rounded-2xl border-2 border-line bg-white p-4 text-start" onClick={() => setView({ v: "confirm", c })}><span><b className="block text-lg font-semibold">{c.item}</b><span className="text-[15px] text-soft">{MATERIAL_NAME[c.material]} · {c.size}</span></span><Ico n="next" className="ms-auto size-5" /></button>))}
        <button className="btn-line w-full" onClick={() => setView({ v: "confirm", c: { item: "", material: "other", size: "", condition: "unknown", confidence: 0, slug: null, hazard: null } })}>ولا واحد، بكتبه بنفسي</button></div></>}
      {view.v === "maybe" && <><h1 className="text-2xl font-bold">تقصد واحد من هذي؟</h1><div className="grid grid-cols-2 gap-3">{items.filter((i) => view.slugs.includes(i.slug)).map(tile)}</div><Link className="btn-line w-full" href={`/suggest?item=${encodeURIComponent(view.q)}`}>لا، شي ثاني</Link></>}
      <button className="btn w-full text-soft" onClick={home}>رجوع للبداية</button>
    </main>
  );

  return (
    <main className="space-y-6 px-4 pb-10">
      {inputs}
      <div className="space-y-3">
        <h1 className="text-[34px] leading-tight font-bold">وش كنت بترمي؟</h1>
        <button className="btn-main min-h-16 w-full text-xl" disabled={!on} onClick={() => cam.current?.click()}><Ico n="camera" className="size-7" />صوّر الغرض</button>
        {on ? <p className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-soft"><span>تتحلل بخدمة ذكاء اصطناعي، وما نخزنها عندنا.</span><button className="min-h-11 font-medium text-ink underline" onClick={() => gal.current?.click()}>اختار من الصور</button></p>
          : <p className="text-sm text-soft">التعرف بالصور مو شغال الحين. اكتب الغرض أو اختاره.</p>}
        <form className="relative" onSubmit={(e) => { e.preventDefault(); if (q.trim().length > 1) go(q.trim().slice(0, 60), null, "", "unknown"); }}>
          <label className="sr-only" htmlFor="q">اسم الغرض</label>
          <input id="q" className="field pe-14" placeholder="أو اكتبه: كرتون بيتزا" value={q} maxLength={60} enterKeyHint="search" autoComplete="off" onChange={(e) => setQ(e.target.value)} />
          <button aria-label="ابحث" className="absolute end-1 top-1 grid size-11 place-items-center rounded-xl"><Ico n="search" /></button>
        </form>
      </div>
      <section><h2 className="mb-3 text-lg font-semibold">أو اختاره من هنا</h2>
        <div className="grid grid-cols-2 gap-3">{items.map(tile)}
          <Link href="/ideas" className="flex flex-col items-center justify-center rounded-3xl border-2 border-dashed border-ink/30 p-3 text-center"><b className="text-4xl font-bold">{ideaCount}</b><span className="text-[15px] font-semibold">فكرة، شوفها كلها</span></Link>
        </div>
      </section>
      <Link href="/bank" className="btn-line w-full">بنك الأفكار: {BANK_COUNT} فكرة</Link>
      {children}
    </main>
  );
}

function Confirm({ c, onGo }: { c: IdentifyCandidate; onGo: (n: string, m: Material, s: string, cond: string) => void }) {
  const [edit, setEdit] = useState(!c.item), [name, setName] = useState(c.item), [mat, setMat] = useState<Material>(c.material), [size, setSize] = useState(c.size);
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (name.trim().length > 1) onGo(name.trim(), mat, size.trim(), c.hazard && name.trim() === c.item ? "hazardous" : c.condition === "hazardous" ? "unknown" : c.condition); }}>
      <h1 className="text-2xl font-bold">{edit ? "عدّل اللي مو صح" : "هذا هو؟"}</h1>
      {edit ? (<>
        <label className="block font-semibold">الغرض<input className="field mt-2 font-normal" value={name} maxLength={60} required minLength={2} onChange={(e) => setName(e.target.value)} /></label>
        <fieldset><legend className="mb-2 font-semibold">المادة</legend><div className="flex flex-wrap gap-2">{MATERIALS.map((m) => <button type="button" key={m} className="chip" aria-pressed={mat === m} onClick={() => setMat(m)}>{MATERIAL_NAME[m]}</button>)}</div></fieldset>
        <label className="block font-semibold">الحجم<input className="field mt-2 font-normal" value={size} maxLength={40} onChange={(e) => setSize(e.target.value)} /></label>
      </>) : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 rounded-2xl border-2 border-line bg-white p-4 text-lg"><dt className="text-soft">الغرض</dt><dd className="font-semibold">{c.item}</dd><dt className="text-soft">المادة</dt><dd>{MATERIAL_NAME[c.material]}</dd><dt className="text-soft">الحجم</dt><dd>{c.size || "غير معروف"}</dd></dl>
      )}
      <button className="btn-main w-full">{edit ? "كمّل" : "إيه، هذا هو"}</button>
      {!edit && <button type="button" className="btn-line w-full" onClick={() => setEdit(true)}>لا، بصحّحه</button>}
    </form>
  );
}
