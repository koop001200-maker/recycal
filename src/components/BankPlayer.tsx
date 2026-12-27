"use client";
import { useEffect, useRef, useState } from "react";
import { BANK_STEPS } from "@/data/bank-steps";
import { SHARP_STEP_WARNING, stepIsSharp } from "@/lib/safety";
import { BankArt } from "./BankArt";
import { Ico } from "./ui";

export function BankPlayer({ item, title, warn, material, onClose }: { item: string; title: string; warn?: string; material: "plastic" | "metal" | "other" | "cardboard"; onClose: () => void }) {
  const { shape, ideas } = BANK_STEPS[item], steps = ideas[title];
  const [n, setN] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [n]);
  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  const space = steps[n].indexOf(" "), action = steps[n].slice(0, space), text = steps[n].slice(space + 1);
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-50 overflow-y-auto bg-page" data-player>
    <div className="mx-auto max-w-lg space-y-3 px-4 pt-3 pb-6 font-normal text-ink">
      <div className="flex items-center gap-2">
        <button aria-label="رجوع للبنك" className="-ms-2 grid size-11 place-items-center rounded-full" onClick={onClose}><Ico n="close" /></button>
        <span className="truncate font-semibold">{title}</span>
        <span className="ms-auto shrink-0 font-medium">{n + 1} من {steps.length}</span>
      </div>
      <div className="tape" role="progressbar" aria-label="التقدم" aria-valuemin={0} aria-valuemax={steps.length} aria-valuenow={n + 1}><i style={{ width: `${((n + 1) / steps.length) * 100}%` }} /></div>
      <div className="overflow-hidden rounded-3xl bg-[#F4F1EA]"><BankArt shape={shape} action={action} title={`رسم الخطوة ${n + 1}: ${text}`} /></div>
      <p className="text-sm text-soft">رسم تقريبي، والمرجع هو النص. الفكرة غير مجرّبة.</p>
      <h2 className="text-[21px] leading-relaxed font-medium">{text}</h2>
      {(action === "punch" || stepIsSharp({ text }, material)) && <p className="flex gap-2 rounded-2xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" />{SHARP_STEP_WARNING}</p>}
      {warn && <p className="flex gap-2 rounded-2xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" />{warn}</p>}
      <div className="sticky bottom-0 -mx-4 flex gap-3 bg-page px-4 py-2">
        <button className="btn-line w-32" disabled={n === 0} onClick={() => setN(n - 1)}><Ico n="back" />السابق</button>
        <button className="btn-main flex-1" onClick={() => (n === steps.length - 1 ? onClose() : setN(n + 1))}>{n === steps.length - 1 ? "خلصت" : "التالي"}<Ico n="next" /></button>
      </div>
    </div>
    </div>
  );
}
