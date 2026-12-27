import type { BankItem } from "@/data/bank";
import { BANK_STEPS } from "@/data/bank-steps";
import { BankArt } from "./BankArt";
import { BankIdeas } from "./BankIdeas";

export function BankItemView({ b }: { b: BankItem }) {
  return (
    <main className="space-y-4 px-4 pb-10">
      <div className="flex items-center gap-3 rounded-3xl bg-[#F4F1EA] p-3">
        <span className="w-24 shrink-0"><BankArt shape={BANK_STEPS[b.name].shape} title={b.name} /></span>
        <div><h1 className="text-xl leading-snug font-bold">{b.name}</h1><p className="text-sm">{b.ideas.length} أفكار، غير مجرّبة</p></div>
      </div>
      <BankIdeas b={b} />
    </main>
  );
}
