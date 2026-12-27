"use client";
import { useState } from "react";
import { BANK, BANK_COUNT, BANK_GROUPS, type BankGroup } from "@/data/bank";
import { normalize } from "@/lib/text";
import { BANK_STEPS } from "@/data/bank-steps";
import { BankArt } from "./BankArt";
import { BankPlayer } from "./BankPlayer";
import { Ico, Notice } from "./ui";

export function BankView() {
  const [q, setQ] = useState(""), [group, setGroup] = useState<BankGroup | null>(null);
  const n = normalize(q);
  const [open, setOpen] = useState<{ item: string; title: string } | null>(null);
  const cur = open && BANK.find((b) => b.name === open.item)!;
  const shown = BANK.filter((b) => !group || b.group === group).flatMap((b) => {
    if (!n || normalize(b.name).includes(n)) return [b];
    const ideas = b.ideas.filter(([t, how]) => normalize(`${t} ${how}`).includes(n));
    return ideas.length ? [{ ...b, ideas }] : [];
  });
  if (open && cur) return <BankPlayer item={open.item} title={open.title} warn={cur.warn} material={cur.group === "بلاستيك" ? "plastic" : cur.group === "معدن وزجاج" ? "metal" : cur.group === "ورق وكرتون" ? "cardboard" : "other"} onClose={() => setOpen(null)} />;
  return (
    <div className="space-y-4 px-4 pb-10">
      <p className="text-soft">{BANK_COUNT} فكرة قصيرة لـ {BANK.length} قطعة. <b className="font-semibold text-ink">غير مجرّبة.</b></p>
      <label className="sr-only" htmlFor="bank-q">ابحث في البنك</label>
      <input id="bank-q" className="field" placeholder="ابحث: نوى التمر، جينز، مكيف" value={q} onChange={(e) => setQ(e.target.value)} />
      <div role="group" aria-label="التصنيف" className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4">
        {BANK_GROUPS.map((g) => <button key={g} className="chip" aria-pressed={group === g} onClick={() => setGroup(group === g ? null : g)}>{g}</button>)}
      </div>
      {!shown.length && <Notice tone="plain" title="ما لقينا شي بهذا الاسم" />}
      {shown.map((b) => (
        <details key={b.name} data-bank open={!!n} className="rounded-2xl border-2 border-line bg-white">
          <summary className="flex min-h-16 cursor-pointer items-center gap-3 px-3 py-2 font-semibold"><span className="w-16 shrink-0 rounded-xl bg-[#F4F1EA]"><BankArt shape={BANK_STEPS[b.name].shape} title={b.name} /></span><span>{b.name}</span><span className="ms-auto text-sm font-normal text-soft">{b.ideas.length} أفكار</span></summary>
          <div className="space-y-3 border-t-2 border-line p-4">
            {b.warn && <p className="flex gap-2 rounded-xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" className="size-5" />{b.warn}</p>}
            <ul className="space-y-4">{b.ideas.map(([t, how]) => <li key={t}><b className="block font-semibold">{t}</b><span className="block text-[15px] text-soft">{how}</span>
              <button className="chip mt-2" onClick={() => setOpen({ item: b.name, title: t })}>الخطوات بالرسم ({BANK_STEPS[b.name].ideas[t].length})<Ico n="next" className="size-4" /></button></li>)}</ul>
            {b.links && <p className="flex flex-wrap gap-2 pt-1">{b.links.map(([l, url]) => <a key={url} className="chip" href={url} target="_blank" rel="noopener noreferrer nofollow">للاستزادة: {l}<Ico n="out" className="size-4" /></a>)}</p>}
          </div>
        </details>
      ))}
    </div>
  );
}
