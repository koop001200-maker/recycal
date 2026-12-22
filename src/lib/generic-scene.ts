/** رسم تقريبي لخطوات الإدارة والذكاء الاصطناعي: شكل الغرض ثابت، والعلامة حسب نوع الحركة */
import { C, arrow, cut, fold, holes, icon, lab, mark, obj, poly, rim, type El, type ObjKind, type P, type Scene } from "./scene";

export const SHAPES = ["jug", "bottle", "can", "jar", "bag", "box", "sheet", "other"] as const;
export type Shape = (typeof SHAPES)[number];
export const SHAPE_NAME: Record<Shape, string> = { jug: "علبة كبيرة", bottle: "علبة صغيرة", can: "علبة معدنية", jar: "برطمان", bag: "كيس", box: "صندوق", sheet: "لوح كرتون", other: "شكل ثاني" };
export const ACTIONS = ["clean", "mark", "cut", "fold", "glue", "tape", "punch", "fill", "color", "tie", "assemble", "place"] as const;
export type Action = (typeof ACTIONS)[number];
export const ACTION_NAME: Record<Action, string> = { clean: "تنظيف", mark: "رسم خط", cut: "قص", fold: "طي", glue: "لصق بالغراء", tape: "شريط لاصق", punch: "ثقب", fill: "تعبئة", color: "تلوين", tie: "ربط بحبل", assemble: "تركيب", place: "وضع في المكان" };

const G: Record<Shape, { kind: ObjKind; s: number; w: number; h: number; extra?: { w: number; h: number; fill?: string } }> = {
  jug: { kind: "jug", s: 7.4, w: 16, h: 32 }, bottle: { kind: "bottle", s: 13.2, w: 6, h: 18 }, can: { kind: "can", s: 18, w: 7.5, h: 11 },
  jar: { kind: "jar", s: 16, w: 8, h: 13 }, bag: { kind: "bag", s: 6.2, w: 24, h: 38 },
  box: { kind: "blob", s: 8, w: 26, h: 20, extra: { w: 26, h: 20, fill: C.kraftLight } }, sheet: { kind: "card", s: 8, w: 26, h: 26, extra: { w: 26, h: 26 } },
  other: { kind: "blob", s: 8, w: 22, h: 24, extra: { w: 22, h: 24 } },
};
export function genericScene(shape: Shape, action: Action, measure?: string | null): Scene {
  const g = G[shape], hw = g.w / 2, mid = g.h * 0.45, line: P[] = [[-hw, mid], [hw, mid]];
  const y = 264, my = y - mid * g.s, rx = 180 + hw * g.s;
  const base = (els: El[] = []) => obj(g.kind, 180, y, g.s, { ...g.extra }, els);
  const m: Record<Action, El[]> = {
    clean: [base(), icon("bubble", 54, 150, 1.4), icon("drop", 58, 206, 1.2), icon("drop", 306, 180, 1.2)],
    mark: [base([mark(line)]), icon("marker", rx + 28, my)],
    cut: [base([cut(line)]), icon("scissors", rx + 30, my, 1.2)],
    fold: [base([fold(line)]), arrow([rx + 14, my - 50], [rx + 48, my], [rx + 14, my + 44])],
    glue: [base([poly(line, { open: true, stroke: C.yellow, sw: 9 })]), icon("glue", Math.min(330, rx + 34), my, 1.2)],
    tape: [base([poly(line, { open: true, stroke: C.tape, sw: 14 })]), icon("tape", Math.min(326, rx + 36), my, 1.1)],
    punch: [base([holes([[-hw * 0.4, mid], [0, mid], [hw * 0.4, mid]], 6)]), icon("nail", 180, my - 30, 1)],
    fill: [base([poly([[-hw * 0.9, g.h * 0.03], [hw * 0.9, g.h * 0.03], [hw * 0.9, mid], [-hw * 0.9, mid]], { fill: C.sand, op: 0.9 })]), arrow([rx + 44, 40], [rx + 30, 12], [Math.min(rx, 230), 34])],
    color: [base([poly([[-hw * 0.96, g.h * 0.2], [hw * 0.96, g.h * 0.2], [hw * 0.96, g.h * 0.55], [-hw * 0.96, g.h * 0.55]], { fill: C.coral, op: 0.85 })]), icon("brush", Math.min(326, rx + 34), my, 1.3)],
    tie: [base([poly(line, { open: true, stroke: C.rope, sw: 10 }), rim([-hw * 0.2, mid], [hw * 0.2, mid], { fill: "none", flat: 0.3 })]), arrow([rx + 12, my - 34], [rx + 46, my], [rx + 12, my + 30])],
    assemble: [base(), arrow([40, 60], [74, 96], [Math.max(100, 180 - hw * g.s), 130]), arrow([320, 60], [286, 96], [Math.min(260, rx), 130])],
    place: [poly([[20, 266], [340, 266]], { open: true, stroke: C.wood, sw: 8 }), base(), arrow([320, 110], [320, 220])],
  };
  return [...m[action], ...(measure ? [lab([62, 28], measure, 15)] : [])];
}
