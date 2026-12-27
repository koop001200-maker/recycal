import { bankNamed, MERGED } from "@/lib/products";
import { BankIdeas } from "./BankIdeas";

export function MoreFromBank({ slug }: { slug: string }) {
  const list = bankNamed(MERGED[slug]);
  if (!list.length) return null;
  return (
    <section className="space-y-4 px-4 pb-10">
      <h2 className="text-lg font-semibold">أفكار إضافية <span className="text-sm font-normal text-soft">(غير مجرّبة)</span></h2>
      {list.map((b) => <div key={b.name} className="space-y-3 rounded-2xl border-2 border-line bg-white p-4"><h3 className="font-semibold">{b.name}</h3><BankIdeas b={b} /></div>)}
    </section>
  );
}
