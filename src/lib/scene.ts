/**
 * لغة الرسوم التوضيحية.
 * كل رسم بيانات JSON (تُخزَّن في steps.scene) وليس صورة. الأغراض مرسومة بمقياسها الحقيقي:
 * داخل عنصر obj تكون الإحداثيات بالسنتيمتر [البعد عن المنتصف، الارتفاع عن القاعدة].
 * لذلك نص القياس (dim) يُحسب من المسافة المرسومة نفسها ولا يمكن أن يختلف عنها.
 */
export type P = [number, number];

export type ObjKind =
  | "jug" | "bottle" | "can" | "jar" | "bag" | "pizzaOpen" | "pizzaClosed" | "card" | "pot" | "blob";

export type IconName =
  | "scissors" | "cutter" | "nail" | "glue" | "tape" | "marker" | "brush" | "drop" | "plant" | "flower"
  | "phone" | "ball" | "led" | "spool" | "pencil" | "hammer" | "screwdriver" | "check" | "cross"
  | "bubble" | "spark" | "sock" | "cable" | "peel" | "sun" | "button" | "photo";

export type El =
  | { t: "obj"; kind: ObjKind; x: number; y: number; s: number; rot?: number; w?: number; h?: number; clip?: P[]; fill?: string; oily?: boolean; noCap?: boolean; noLid?: boolean; els?: El[] }
  | { t: "poly"; pts: P[]; fill?: string; stroke?: string; sw?: number; open?: boolean; op?: number; smooth?: boolean }
  | { t: "ell"; c: P; rx: number; ry: number; fill?: string; stroke?: string; sw?: number; op?: number }
  /** حافة مفتوحة بين نقطتين */
  | { t: "rim"; a: P; b: P; fill?: string; tape?: boolean; flat?: number }
  | { t: "cut" | "fold" | "mark"; pts: P[]; close?: boolean }
  | { t: "arrow"; pts: P[] }
  | { t: "dim"; a: P; b: P; label?: string; side?: 1 | -1 }
  | { t: "lab"; p: P; text: string; size?: number; color?: string }
  | { t: "holes"; pts: P[]; r?: number }
  | { t: "icon"; name: IconName; p: P; s?: number; rot?: number; color?: string };

export type Scene = El[];

export const W = 360;
export const H = 290;

export const C = {
  ink: "#1F2A44", cut: "#E02B2B", fold: "#1C6BE0", mark: "#6B7280", dim: "#1F2A44", arrow: "#1F2A44",
  plastic: "#BFE3F2", plasticLine: "#5AA3C2", cap: "#2F6FB0", kraft: "#D8A468", kraftDark: "#A97638", kraftLight: "#EBC695",
  metal: "#C6CBD3", metalLine: "#838B98", glass: "#D9ECE8", glassLine: "#7FA9A1", film: "#F7F1E3", filmLine: "#C8AE7C",
  soil: "#7A5236", leaf: "#5B9A54", water: "#6DB9E8", tape: "#F2D27A", rope: "#C89B5C", sand: "#E8CF9A",
  yellow: "#FFC233", coral: "#F08A6B", lilac: "#B9A5DB", white: "#FFFFFF", wood: "#C99A66", oil: "#B4772F",
} as const;

/** أدوات بناء مختصرة لكتابة المكتبة */
type ObjOpts = Omit<Extract<El, { t: "obj" }>, "t" | "kind" | "x" | "y" | "s" | "els">;
export const obj = (kind: ObjKind, x: number, y: number, s: number, o: ObjOpts = {}, els: El[] = []): El =>
  ({ t: "obj", kind, x, y, s, ...o, ...(els.length ? { els } : {}) });
export const poly = (pts: P[], o: Partial<Extract<El, { t: "poly" }>> = {}): El => ({ t: "poly", pts, ...o });
export const ell = (c: P, rx: number, ry: number, o: Partial<Extract<El, { t: "ell" }>> = {}): El => ({ t: "ell", c, rx, ry, ...o });
export const rim = (a: P, b: P, o: Partial<Extract<El, { t: "rim" }>> = {}): El => ({ t: "rim", a, b, ...o });
export const cut = (pts: P[], close = false): El => ({ t: "cut", pts, ...(close ? { close } : {}) });
export const fold = (pts: P[]): El => ({ t: "fold", pts });
export const mark = (pts: P[], close = false): El => ({ t: "mark", pts, ...(close ? { close } : {}) });
export const arrow = (...pts: P[]): El => ({ t: "arrow", pts });
export const dim = (a: P, b: P, side: 1 | -1 = 1, label?: string): El => ({ t: "dim", a, b, side, ...(label ? { label } : {}) });
export const lab = (p: P, text: string, size?: number, color?: string): El => ({ t: "lab", p, text, ...(size ? { size } : {}), ...(color ? { color } : {}) });
export const holes = (pts: P[], r?: number): El => ({ t: "holes", pts, ...(r ? { r } : {}) });
export const icon = (name: IconName, x: number, y: number, s = 1, rot = 0, color?: string): El =>
  ({ t: "icon", name, p: [x, y], ...(s !== 1 ? { s } : {}), ...(rot ? { rot } : {}), ...(color ? { color } : {}) });
export const box = (x0: number, h0: number, x1: number, h1: number): P[] => [[x0, h0], [x1, h0], [x1, h1], [x0, h1]];

/** كل العناصر بما فيها المتداخلة */
export function walk(scene: Scene, f: (e: El) => void) {
  for (const e of scene) { f(e); if (e.t === "obj" && e.els) walk(e.els, f); }
}
export const has = (scene: Scene, ...types: El["t"][]) => {
  let found = false;
  walk(scene, (e) => { if (types.includes(e.t)) found = true; });
  return found;
};

export const cmLabel = (n: number) => `${Math.round(n * 10) / 10} سم`;

/** نصوص القياسات الظاهرة على الرسم */
export function dimLabels(scene: Scene): string[] {
  const out: string[] = [];
  walk(scene, (e) => {
    if (e.t === "dim") out.push(e.label ?? cmLabel(Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1])));
  });
  return out;
}

/** صورة النتيجة: آخر خطوة بدون خطوط الشرح */
export function strip(scene: Scene): Scene {
  return scene
    .filter((e) => !["cut", "fold", "mark", "arrow", "dim", "lab"].includes(e.t))
    .map((e) => (e.t === "obj" && e.els ? { ...e, els: strip(e.els) } : e));
}
