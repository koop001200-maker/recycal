import type { Scene } from "./scene";

export const TOOLS = [
  { id: "scissors", name: "مقص" },
  { id: "cutter", name: "مشرط" },
  { id: "glue", name: "غراء" },
  { id: "tape", name: "شريط لاصق" },
  { id: "colors", name: "ألوان" },
  { id: "rope", name: "حبل" },
] as const;
export type ToolId = (typeof TOOLS)[number]["id"];
export const TOOL_IDS = TOOLS.map((t) => t.id) as [ToolId, ...ToolId[]];
export const toolName = (id: ToolId) => TOOLS.find((t) => t.id === id)!.name;

export const TAGS = ["kids", "kitchen", "storage", "garden", "decor"] as const;
export type Tag = (typeof TAGS)[number];

export const STATUSES = ["draft", "tested", "published", "rejected"] as const;
export type Status = (typeof STATUSES)[number];

/** film = أكياس بلاستيك رقيقة، plastic = علب بلاستيك صلبة */
export const MATERIALS = ["plastic", "film", "cardboard", "metal", "glass", "other"] as const;
export type Material = (typeof MATERIALS)[number];
export const MATERIAL_NAME: Record<Material, string> = {
  plastic: "بلاستيك", film: "كيس بلاستيك", cardboard: "كرتون", metal: "معدن", glass: "زجاج", other: "مادة ثانية",
};

export const DIFFICULTY = { easy: "سهلة", medium: "متوسطة", hard: "تحتاج صبر" } as const;
export type Difficulty = keyof typeof DIFFICULTY;

export interface Item {
  slug: string;
  name: string;
  material: Material[];
  size: string;
  /** كلمات البحث والتعرف */
  aliases: string[];
  tint: string;
  scene: Scene;
  position: number;
}

export interface Step {
  text: string;
  measure?: string;
  /** القص الحاد يُحسب في safety.ts، وهذه العلامة تضيف ولا تلغي */
  sharp?: boolean;
  scene: Scene;
}

export interface Source { url: string; platform: string; author?: string | null; note?: string | null }

export interface Idea {
  slug: string;
  item: string;
  material: Material;
  title: string;
  benefit: string;
  minutes: number;
  difficulty: Difficulty;
  tools: ToolId[];
  extras: string[];
  tags: Tag[];
  /** هل النتيجة تُستخدم للتخزين؟ تُمنع مع الكرتون الملوث بالزيت */
  storage: boolean;
  status: Status;
  origin: "library" | "admin" | "ai";
  notes?: string[];
  search: { ar: string; en: string };
  source?: Source | null;
  steps: Step[];
  result: Scene;
}
