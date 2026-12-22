import type { Idea, ToolId } from "./types";
import { kidSafe, usesBlades } from "./safety";

export const FILTERS = [
  { id: "quick", name: "أقل من 10 دقائق", test: (i: Idea) => i.minutes < 10 },
  { id: "nosharp", name: "بدون أدوات حادة", test: (i: Idea) => !usesBlades(i) },
  { id: "kids", name: "مناسب للأطفال", test: kidSafe },
  { id: "kitchen", name: "للمطبخ", test: (i: Idea) => i.tags.includes("kitchen") },
  { id: "storage", name: "للتخزين", test: (i: Idea) => i.tags.includes("storage") },
  { id: "garden", name: "للزراعة", test: (i: Idea) => i.tags.includes("garden") },
  { id: "decor", name: "للديكور", test: (i: Idea) => i.tags.includes("decor") },
] as const;
export type FilterId = (typeof FILTERS)[number]["id"];

export const applyFilters = (ideas: Idea[], on: FilterId[]) =>
  ideas.filter((i) => FILTERS.every((f) => !on.includes(f.id) || f.test(i)));

/** null = ما جاوب على سؤال الأدوات. [] = ما عنده شي */
export const missingTools = (i: Idea, have: ToolId[] | null) => (have === null ? [] : i.tools.filter((t) => !have.includes(t)));

const RANK = { published: 0, tested: 1, draft: 2, rejected: 3 } as const;
/** المعتمدة أولًا، ثم الأسرع */
export const rank = (a: Idea, b: Idea) => RANK[a.status] - RANK[b.status] || a.minutes - b.minutes;
