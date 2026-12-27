"use client";
import { useState } from "react";
import { BANK, BANK_COUNT, BANK_GROUPS, type BankGroup } from "@/data/bank";
import { normalize } from "@/lib/text";
import { Ico, Notice } from "./ui";

export function BankView() {
  const [q, setQ] = useState(""), [group, setGroup] = useState<BankGroup | null>(null);
  const n = normalize(q);
  const shown = BANK.filter((b) => !group || b.group === group).flatMap((b) => {
    if (!n || normalize(b.name).includes(n)) return [b];
    const ideas = b.ideas.filter(([t, how]) => normalize(`${t} ${how}`).includes(n));
    return ideas.length ? [{ ...b, ideas }] : [];
  });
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
          <summary className="flex min-h-13 cursor-pointer items-center justify-between gap-3 px-4 font-semibold"><span>{b.name}</span><span className="text-sm font-normal text-soft">{b.ideas.length} أفكار</span></summary>
          <div className="space-y-3 border-t-2 border-line p-4">
            {b.warn && <p className="flex gap-2 rounded-xl bg-warn p-3 text-[15px] text-warn-ink"><Ico n="warn" className="size-5" />{b.warn}</p>}
            <ul className="space-y-3">{b.ideas.map(([t, how]) => <li key={t}><b className="block font-semibold">{t}</b><span className="text-[15px] text-soft">{how}</span></li>)}</ul>
            {b.links && <p className="flex flex-wrap gap-2 pt-1">{b.links.map(([l, url]) => <a key={url} className="chip" href={url} target="_blank" rel="noopener noreferrer nofollow">للاستزادة: {l}<Ico n="out" className="size-4" /></a>)}</p>}
          </div>
        </details>
      ))}
    </div>
  );
}
