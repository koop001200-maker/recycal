"use client";
import { useState } from "react";
import type { BankGroup, BankItem } from "@/data/bank";
import { BANK_STEPS } from "@/data/bank-steps";
import type { ComponentProps } from "react";
import { BankPlayer } from "./BankPlayer";
import { Ico } from "./ui";

const MAT: Partial<Record<BankGroup, ComponentProps<typeof BankPlayer>["material"]>> = { "بلاستيك": "plastic", "معدن وزجاج": "metal", "ورق وكرتون": "cardboard" };

/** أفكار قطعة واحدة من البنك، ومعها شاشة الخطوات */
export function BankIdeas({ b }: { b: BankItem }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      {b.warn && <p className="flex gap-2 rounded-xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" className="size-5" />{b.warn}</p>}
      <ul className="space-y-4">{b.ideas.map(([t, how]) => <li key={t}><b className="block font-semibold">{t}</b><span className="block text-[15px] text-soft">{how}</span>
        <button className="chip mt-2" onClick={() => setOpen(t)}>الخطوات بالرسم ({BANK_STEPS[b.name].ideas[t].length})<Ico n="next" className="size-4" /></button></li>)}</ul>
      {b.links && <p className="flex flex-wrap gap-2 pt-1">{b.links.map(([l, url]) => <a key={url} className="chip" href={url} target="_blank" rel="noopener noreferrer nofollow">للاستزادة: {l}<Ico n="out" className="size-4" /></a>)}</p>}
      {open && <BankPlayer item={b.name} title={open} warn={b.warn} material={MAT[b.group] ?? "other"} onClose={() => setOpen(null)} />}
    </div>
  );
}
