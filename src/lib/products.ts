/** قائمة المنتجات في الرئيسية: أغراض المكتبة (رسوم بالقياسات) + قطع البنك، بدون تكرار */
import { BANK, BANK_GROUPS, type BankGroup, type BankItem } from "@/data/bank";
import { BANK_STEPS } from "@/data/bank-steps";
import { normalize } from "./text";
import type { Item, Material } from "./types";

/** قطع البنك اللي لها غرض في المكتبة: أفكارها تظهر داخل صفحة الغرض */
export const MERGED: Record<string, string[]> = { "water-300ml": ["علبة ماء بلاستيك"], "can-jar": ["علب معدنية", "البرطمانات"] };
const merged = new Set(Object.values(MERGED).flat());
const GROUP: Record<Material, BankGroup> = { plastic: "بلاستيك", film: "بلاستيك", cardboard: "ورق وكرتون", metal: "معدن وزجاج", glass: "معدن وزجاج", other: "أشياء كبيرة" };

export type Product = { key: string; name: string; group: BankGroup; href: string; count: number; item?: Item; shape?: string };
export const bankHref = (b: BankItem) => `/bank/${BANK_STEPS[b.name].shape}`;
export const bankByShape = (shape: string) => BANK.find((b) => BANK_STEPS[b.name].shape === shape);
export const bankNamed = (names: string[] = []) => BANK.filter((b) => names.includes(b.name));

export function products(items: Item[], counts: Record<string, number>): Product[] {
  const all: Product[] = [
    ...items.map((item) => ({ key: item.slug, name: item.name, group: GROUP[item.material[0]], href: `/item/${item.slug}`, item,
      count: (counts[item.slug] ?? 0) + bankNamed(MERGED[item.slug]).reduce((n, b) => n + b.ideas.length, 0) })),
    ...BANK.filter((b) => !merged.has(b.name)).map((b) => ({ key: b.name, name: b.name, group: b.group, href: bankHref(b), count: b.ideas.length, shape: BANK_STEPS[b.name].shape })),
  ];
  return BANK_GROUPS.flatMap((g) => all.filter((p) => p.group === g));
}

/** كتابة الاسم: كل الكلمات موجودة في اسم قطعة من البنك */
export function findBank(q: string): BankItem | undefined {
  const words = normalize(q).split(/\s+/).filter(Boolean);
  if (words.join("").length < 3) return;
  return BANK.find((b) => { const name = normalize(b.name); return words.every((w) => name.includes(w)); });
}
