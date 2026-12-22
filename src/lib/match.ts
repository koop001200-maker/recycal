import type { Item } from "./types";
import { detectHazard, type HazardKind } from "./safety";
import { near, tokens, volume } from "./text";

export type Match =
  | { kind: "hazard"; hazard: HazardKind }
  | { kind: "item"; slug: string }
  | { kind: "maybe"; slugs: string[] }
  | { kind: "none" };

const inside = (a: string[], b: string[]) => a.every((x) => b.some((y) => near(x, y)));

/* قياسات أفكار الماء مبنية على هذي السعات. اللي بينها ما نخمّن فيه، نعرض الاثنين */
const BIG = "water-5l", SMALL = "water-300ml";

export function matchItem(query: string, items: Item[]): Match {
  const hazard = detectHazard(query);
  if (hazard) return { kind: "hazard", hazard };
  const { ml, rest } = volume(query);
  if (ml === null) return byName(query, items);
  const both = [BIG, SMALL].filter((s) => items.some((i) => i.slug === s));
  const m: Match = tokens(rest).length ? byName(rest, items) : { kind: "maybe", slugs: both };
  const water = m.kind === "item" ? both.includes(m.slug) : m.kind === "maybe" && m.slugs.some((s) => both.includes(s));
  if (!water) return m;
  const fit = ml >= 4000 ? BIG : ml <= 400 ? SMALL : null;
  return fit && both.includes(fit) ? { kind: "item", slug: fit } : { kind: "maybe", slugs: both };
}

function byName(query: string, items: Item[]): Match {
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
