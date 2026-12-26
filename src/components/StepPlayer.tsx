"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NeedLogin, canUpload, deleteResult, doneLocal, markDone, myResult, uploadResult } from "@/lib/client/account";
import { shrink } from "@/lib/client/store";
import { SHARP_STEP_WARNING, stepIsSharp } from "@/lib/safety";
import { has } from "@/lib/scene";
import type { Idea } from "@/lib/types";
import { SaveButton, ShareButton } from "./actions";
import { Scene } from "./Scene";
import { Ico } from "./ui";

function Key({ i, n }: { i: Idea; n: number }) {
  const s = i.steps[n].scene, dash = (c: string, d: string) => <svg viewBox="0 0 28 6" className="w-7" aria-hidden><path d="M1 3h26" stroke={c} strokeWidth={3.4} strokeDasharray={d} /></svg>;
  const rows = [has(s, "cut") && <>{dash("#E02B2B", "7 4")}قص</>, has(s, "fold") && <>{dash("#1C6BE0", "3 3.5")}طي</>, has(s, "arrow") && <><svg viewBox="0 0 28 12" className="w-7" aria-hidden><path d="M26 6H3m6-4.5L3 6l6 4.5" fill="none" stroke="#1F2A44" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" /></svg>اتجاه الحركة</>].filter(Boolean);
  return rows.length ? <ul className="flex flex-wrap gap-x-4 text-sm text-soft">{rows.map((r, k) => <li key={k} className="flex items-center gap-1.5">{r}</li>)}</ul> : null;
}

export function StepPlayer({ i, tint, base }: { i: Idea; tint: string; base: string }) {
  const total = i.steps.length, path = `${base}/${i.slug}`;
  const [n, setN] = useState(0), top = useRef<HTMLHeadingElement>(null);
  useEffect(() => { const h = Number(location.hash.slice(1)); if (h >= 1 && h <= total + 1) setN(h - 1); }, [total]);
  /* الشاشة ما تطفي وأنت تشتغل بيدك */
  useEffect(() => {
    let lock: WakeLockSentinel | undefined, off = false;
    const get = () => { if (document.visibilityState === "visible") navigator.wakeLock?.request("screen").then((l) => { if (off) l.release(); else lock = l; }).catch(() => {}); };
    get(); document.addEventListener("visibilitychange", get);
    return () => { off = true; lock?.release(); document.removeEventListener("visibilitychange", get); };
  }, []);
  const go = (k: number) => { setN(k); try { history.replaceState(history.state, "", `#${k + 1}`); } catch { /* إطار مقيّد: نكمل بدون حفظ رقم الخطوة في الرابط */ } scrollTo(0, 0); requestAnimationFrame(() => top.current?.focus({ preventScroll: true })); };
  const done = n >= total, s = i.steps[Math.min(n, total - 1)];

  return (
    <main className="flex min-h-dvh flex-col px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-2">
        <Link href={path} aria-label="رجوع للفكرة" className="-ms-2 grid size-11 place-items-center rounded-full"><Ico n="close" /></Link>
        <span className="truncate font-semibold">{i.title}</span>
        <span className="ms-auto shrink-0 font-medium">{done ? "خلصت" : `${n + 1} من ${total}`}</span>
      </div>
      <div className="tape mt-1" role="progressbar" aria-label="التقدم" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(n + 1, total)}><i style={{ width: `${(Math.min(n + 1, total) / total) * 100}%` }} /></div>
      {done ? <Finish i={i} tint={tint} path={path} onBack={() => go(total - 1)} top={top} /> : (
        <>
          <div className="mt-4 overflow-hidden rounded-3xl" style={{ background: tint }}><Scene key={n} scene={s.scene} title={`رسم الخطوة ${n + 1}: ${s.text}`} className="mx-auto block max-h-[46dvh] w-full" /></div>
          <div className="mt-3 flex-1 space-y-3 pb-4">
            <Key i={i} n={n} />
            {i.origin === "ai" && <p className="text-sm text-soft">الرسم تقريبي، والمرجع هو النص.</p>}
            <h1 ref={top} tabIndex={-1} className="text-[21px] leading-relaxed font-medium outline-none">{s.text}</h1>
            {s.measure && <p data-measure className="inline-block rounded-xl bg-tape px-3 py-1 text-base font-semibold">{s.measure}</p>}
            {stepIsSharp(s, i.material) && <p data-sharp className="flex gap-2 rounded-2xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" />{SHARP_STEP_WARNING}</p>}
          </div>
          <div className="sticky bottom-0 -mx-4 flex gap-3 bg-page px-4 pt-2 pb-1">
            <button className="btn-line w-32" disabled={n === 0} onClick={() => go(n - 1)}><Ico n="back" />السابق</button>
            <button className="btn-main flex-1" onClick={() => go(n + 1)}>{n === total - 1 ? "خلصت" : "التالي"}<Ico n="next" /></button>
          </div>
        </>
      )}
    </main>
  );
}

function Finish({ i, tint, path, onBack, top }: { i: Idea; tint: string; path: string; onBack: () => void; top: React.RefObject<HTMLHeadingElement | null> }) {
  const r = useRouter(), [done, setDone] = useState(false), [photo, setPhoto] = useState<string | null>(null), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  useEffect(() => { setDone(doneLocal(i.slug)); myResult(i.slug).then(setPhoto).catch(() => {}); }, [i.slug]);
  const login = () => r.push(`/login?next=${encodeURIComponent(`${path}/steps#${i.steps.length + 1}`)}`);
  return (
    <div className="mt-4 flex flex-1 flex-col gap-4">
      <div className="overflow-hidden rounded-3xl" style={{ background: tint }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {photo ? <img src={photo} alt="صورة نتيجتك" className="max-h-[46dvh] w-full object-cover" /> : <Scene scene={i.result} title={`النتيجة: ${i.title}`} className="mx-auto block max-h-[38dvh] w-full" />}
      </div>
      <h1 ref={top} tabIndex={-1} className="text-2xl font-bold outline-none">{done ? "كفو! غرض أقل في الزبالة." : "وصلت لآخر خطوة"}</h1>
      <button className={done ? "btn bg-ink text-white disabled:opacity-100" : "btn-main"} disabled={done} onClick={async () => { setDone(true); setMsg(""); try { await markDone(i.slug); } catch { setMsg("انحفظت على جهازك، وما وصلت لحسابك. جرّب إذا رجعت الشبكة."); } }}>{done ? <><Ico n="check" />سويتها</> : "سويتها"}</button>
      <div className="flex gap-3"><SaveButton slug={i.slug} back={path} />{i.origin !== "ai" && <ShareButton title={i.title} path={path} />}</div>
      {canUpload(i.slug) && (
        <div className="space-y-2">
          <label className="btn-line w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-fold"><Ico n="camera" />{busy ? "جاري الرفع…" : photo ? "غيّر صورة النتيجة" : "ارفع صورة النتيجة"}
            <input type="file" accept="image/*" className="sr-only" disabled={busy} onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
              setBusy(true); setMsg("");
              try { setPhoto(await uploadResult(i.slug, (await shrink(f)).blob)); setDone(true); }
              catch (x) { if (x instanceof NeedLogin) login(); else setMsg("ما انرفعت الصورة. جرّب صورة ثانية أو تأكد من الشبكة."); }
              setBusy(false);
            }} />
          </label>
          <p className="text-center text-sm text-soft">الصورة خاصة، ما يشوفها إلا أنت.</p>
          {photo && <button className="mx-auto block min-h-11 text-[15px] text-warn-ink underline" onClick={async () => { try { await deleteResult(i.slug); setPhoto(null); } catch { setMsg("ما انحذفت. جرّب مرة ثانية."); } }}>احذف الصورة</button>}
        </div>
      )}
      {msg && <p role="alert" className="text-sm text-warn-ink">{msg}</p>}
      <div className="mt-auto flex gap-3 pt-2"><button className="btn-line w-32" onClick={onBack}><Ico n="back" />السابق</button><Link href="/" className="btn-line flex-1">غرض ثاني</Link></div>
    </div>
  );
}
