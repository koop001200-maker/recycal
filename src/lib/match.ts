import type { Item } from "./types";
import { detectHazard, type HazardKind } from "./safety";
import { near, tokens } from "./text";

export type Match =
  | { kind: "hazard"; hazard: HazardKind }
  | { kind: "item"; slug: string }
  | { kind: "maybe"; slugs: string[] }
  | { kind: "none" };

const inside = (a: string[], b: string[]) => a.every((x) => b.some((y) => near(x, y)));

export function matchItem(query: string, items: Item[]): Match {
  const hazard = detectHazard(query);
  if (hazard) return { kind: "hazard", hazard };
  const q = tokens(query);
  if (!q.length) return { kind: "none" };
  let best = 0;
  const full = new Map<string, number>();
  const partial: string[] = [];
  for (const it of items) {
    for (const a of [it.name, ...it.aliases]) {
      const t = tokens(a);
      if (inside(t, q)) { full.set(it.slug, Math.max(full.get(it.slug) ?? 0, t.length)); best = Math.max(best, t.length); }
      else if (inside(q, t) && !partial.includes(it.slug)) partial.push(it.slug);
    }
  }
  const top = [...full].filter(([, n]) => n === best).map(([s]) => s);
  if (top.length === 1) return { kind: "item", slug: top[0] };
  const maybe = top.length ? top : partial;
  return maybe.length ? { kind: "maybe", slugs: maybe.slice(0, 3) } : { kind: "none" };
}
