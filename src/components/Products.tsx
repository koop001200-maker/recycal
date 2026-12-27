"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { products } from "@/lib/products";
import type { Item } from "@/lib/types";
import { BankArt } from "./BankArt";
import { Scene } from "./Scene";

const VIEWS = [["grid", "مربعات"], ["list", "قائمة"]] as const;

export function Products({ items, counts }: { items: Item[]; counts: Record<string, number> }) {
  const [view, setView] = useState<"grid" | "list">("grid");
  useEffect(() => { try { if (localStorage.getItem("view") === "list") setView("list"); } catch { /* التخزين مقفل */ } }, []);
  const pick = (v: "grid" | "list") => { setView(v); try { localStorage.setItem("view", v); } catch { /* التخزين مقفل */ } };
  const all = products(items, counts), grid = view === "grid";
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">المنتجات ({all.length})</h2>
        <div role="group" aria-label="طريقة العرض" className="flex gap-2">{VIEWS.map(([v, l]) => <button key={v} className="chip" aria-pressed={view === v} onClick={() => pick(v)}>{l}</button>)}</div>
      </div>
      {[...new Set(all.map((p) => p.group))].map((g) => (
        <div key={g} className="space-y-2">
          <h3 className="font-semibold text-soft">{g}</h3>
          <ul className={grid ? "grid grid-cols-2 gap-3" : "divide-y-2 divide-line overflow-hidden rounded-2xl border-2 border-line bg-white"}>
            {all.filter((p) => p.group === g).map((p) => (
              <li key={p.key} className="flex">
                <Link href={p.href} data-product={p.key} data-item={p.item?.slug}
                  className={grid ? "flex w-full flex-col rounded-3xl p-3 text-center transition-transform active:scale-[.98]" : "flex w-full items-center gap-3 px-3 py-2"}
                  style={grid ? { background: p.item?.tint ?? "#F4F1EA" } : undefined}>
                  <span className={grid ? "block" : "block w-16 shrink-0 rounded-xl"} style={grid ? undefined : { background: p.item?.tint ?? "#F4F1EA" }}>
                    {p.item ? <Scene scene={p.item.scene} title={p.name} className={grid ? "mx-auto h-28 w-full" : "h-13 w-full"} />
                      : <span className={grid ? "mx-auto block h-28 [&>svg]:h-full" : "block"}><BankArt shape={p.shape!} title={p.name} /></span>}
                  </span>
                  <span className={grid ? "mt-1 text-[15px] leading-snug font-semibold" : "text-[15px] leading-snug font-semibold"}>{p.name}</span>
                  <span className={grid ? "text-sm text-soft" : "ms-auto shrink-0 text-sm text-soft"}>{p.count} أفكار</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
