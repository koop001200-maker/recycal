"use client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { NeedLogin, isSaved, setSaved } from "@/lib/client/account";
import { PROVIDERS } from "@/lib/sources";
import { Ico } from "./ui";

export function SaveButton({ slug, back }: { slug: string; back: string }) {
  const [on, setOn] = useState(false), [msg, setMsg] = useState(""), r = useRouter();
  useEffect(() => { isSaved(slug).then(setOn).catch(() => {}); }, [slug]);
  return (
    <span className="flex flex-1 flex-col">
      <button className="btn-line w-full" aria-pressed={on} onClick={async () => {
        const next = !on; setOn(next); setMsg("");
        try { await setSaved(slug, next); } catch (e) { setOn(!next); if (e instanceof NeedLogin) r.push(`/login?next=${encodeURIComponent(back)}`); else setMsg("ما انحفظت. تأكد من الشبكة وجرّب مرة ثانية."); }
      }}><Ico n="save" fill={on} />{on ? "محفوظة" : "احفظها"}</button>
      {msg && <span role="alert" className="mt-1 text-sm text-warn-ink">{msg}</span>}
    </span>
  );
}
export function ShareButton({ title, path }: { title: string; path: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button className="btn-line flex-1" onClick={async () => {
      const url = location.origin + path;
      try { if (navigator.share) await navigator.share({ title: `${title} | لا ترمها`, text: title, url }); else { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000); } } catch { /* ألغى المشاركة */ }
    }}><Ico n="share" />{copied ? "انتسخ الرابط" : "شاركها"}</button>
  );
}
export function SimilarLinks({ search }: { search: { ar: string; en: string } }) {
  const [l, setL] = useState<"ar" | "en">("ar");
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">شوف أفكار مشابهة</h2>
        <div className="flex rounded-full border-2 border-line bg-white p-0.5 text-sm">
          {(["ar", "en"] as const).map((x) => <button key={x} aria-pressed={l === x} onClick={() => setL(x)} className="min-h-10 rounded-full px-3 font-medium aria-pressed:bg-ink aria-pressed:text-white">{x === "ar" ? "عربي" : "English"}</button>)}
        </div>
      </div>
      <p className="text-sm text-soft">يفتح بحث عن: <bdi dir="auto" className="font-medium text-ink">{search[l]}</bdi></p>
      <div className="flex flex-wrap gap-2">{PROVIDERS.map((p) => <a key={p.id} className="chip" href={p.searchUrl(search[l])} target="_blank" rel="noopener noreferrer"><bdi>{p.name}</bdi><Ico n="out" className="size-4" /></a>)}</div>
    </section>
  );
}
const REASONS = { unsafe: "فيها شي خطر", unclear: "خطوة مو واضحة", wrong_drawing: "الرسم ما يطابق الكلام", other: "شي ثاني" };
export function ReportForm({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false), [st, setSt] = useState<"idle" | "busy" | "ok" | "err">("idle"), [reason, setReason] = useState("unclear"), [details, setDetails] = useState("");
  if (st === "ok") return <p role="status" className="py-2 text-center font-medium">وصلنا بلاغك، شكرًا.</p>;
  if (!open) return <button className="mx-auto flex min-h-11 items-center gap-2 text-[15px] text-soft" onClick={() => setOpen(true)}><Ico n="flag" className="size-5" />بلّغ عن مشكلة في الفكرة</button>;
  return (
    <form className="space-y-3 rounded-2xl border-2 border-line bg-white p-4" onSubmit={async (e) => {
      e.preventDefault(); setSt("busy");
      try { setSt((await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, reason, details }) })).ok ? "ok" : "err"); } catch { setSt("err"); }
    }}>
      <label className="block font-semibold">وش المشكلة؟<select className="field mt-2 font-normal" value={reason} onChange={(e) => setReason(e.target.value)}>{Object.entries(REASONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
      <label className="block font-semibold">تفاصيل <span className="text-sm font-normal text-soft">اختياري</span><textarea className="field mt-2 py-3 font-normal" rows={3} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} /></label>
      {st === "err" && <p role="alert" className="text-sm text-warn-ink">ما انرسل البلاغ. جرّب بعد شوي.</p>}
      <button className="btn-main w-full" disabled={st === "busy"}>أرسل البلاغ</button>
    </form>
  );
}
