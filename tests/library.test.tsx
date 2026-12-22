import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { IDEAS, ITEMS } from "@/data/library";
import { Scene } from "@/components/Scene";
import { dimLabels, has, W, H, type El, type Scene as S } from "@/lib/scene";
import { FILTERS, applyFilters } from "@/lib/filters";
import { stepIsSharp, violations, warningsFor } from "@/lib/safety";
import { normalize } from "@/lib/text";
import { TOOL_IDS } from "@/lib/types";

const nums = (s: string): string[] => normalize(s.replace(/(\d)\.(\d)/g, "$1p$2")).match(/\d+(?:p\d+)?/g) ?? [];
const steps = IDEAS.flatMap((i) => i.steps.map((s, n) => ({ id: `${i.slug}#${n + 1}`, i, s })));

describe("المكتبة", () => {
  it("5 أغراض و4 أفكار لكل غرض، كلها مسودة", () => {
    expect(ITEMS).toHaveLength(5);
    for (const it of ITEMS) expect(IDEAS.filter((i) => i.item === it.slug)).toHaveLength(4);
    expect(new Set(IDEAS.map((i) => i.slug)).size).toBe(20);
    expect(IDEAS.every((i) => i.status === "draft")).toBe(true);
  });
  it.each(IDEAS)("$slug مكتملة وتمر من قواعد السلامة", (i) => {
    expect(i.steps.length).toBeGreaterThanOrEqual(4);
    expect(i.benefit.length).toBeGreaterThan(15);
    expect(i.result.length).toBeGreaterThan(0);
    expect(violations(i, ITEMS.find((x) => x.slug === i.item)!.name)).toEqual([]);
    expect(warningsFor(i).length).toBeGreaterThan(0);
    expect(i.tools.every((t) => TOOL_IDS.includes(t))).toBe(true);
  });
  it("كل فلتر له نتائج", () => { for (const f of FILTERS) expect(applyFilters(IDEAS, [f.id]).length, f.name).toBeGreaterThan(0); });
});

describe("الرسم يطابق نص الخطوة", () => {
  it.each(steps)("$id", ({ s, i }) => {
    const t = normalize(s.text);
    const says = nums(`${s.text} ${s.measure ?? ""}`);
    /* كل رقم مرسوم موجود في النص */
    for (const l of dimLabels(s.scene)) for (const n of nums(l)) expect(says, `رسم ${l}`).toContain(n);
    /* كل رقم في خانة القياس موجود في الرسم أو النص */
    for (const n of nums(s.measure ?? "")) expect([...nums(s.text), ...dimLabels(s.scene).flatMap(nums)], `قياس ${n}`).toContain(n);
    /* قص في النص = خط أحمر، والعكس */
    const cuts = /(^| )(و|ف)?(قص|قصه|قصها|القص)( |$)/.test(t.replace(/اذا الدرج اصغر قص/, "")) || /فرغها/.test(t);
    expect(has(s.scene, "cut"), "خط القص").toBe(cuts);
    /* طي في النص = خط أزرق، والعكس */
    expect(has(s.scene, "fold"), "خط الطي").toBe(/(^| )(اطو|اثن|خطوط طي)( |$)/.test(t));
    /* الأدوات المذكورة ضمن أدوات الفكرة */
    if (/مشرط/.test(t)) expect(i.tools).toContain("cutter");
    if (/(مقص|(^| )قص)( |$)/.test(t)) expect(i.tools).toContain("scissors");
    if (/شريط لاصق|بالشريط/.test(t)) expect(i.tools).toContain("tape");
    if (/غراء|(^| )الصق.*بالغراء/.test(t)) expect(i.tools).toContain("glue");
    if (/(^| )لون/.test(t)) expect(i.tools).toContain("colors");
    if (/(^| )حبل/.test(t) && i.slug !== "bag-rope") expect(i.tools).toContain("rope");
    if (/مشرط|مسمار/.test(t)) expect(stepIsSharp(s, i.material)).toBe(true);
  });
  it("جملة أو جملتان لكل خطوة", () => { for (const { s, id } of steps) expect(s.text.split(/[.؟!]\s/).length, id).toBeLessThanOrEqual(3); });
  it("القياسات نص حقيقي، ولا صور داخل الرسم", () => {
    for (const { s } of steps) {
      const html = renderToStaticMarkup(<Scene scene={s.scene} title="x" />);
      expect(html).not.toMatch(/<image|<foreignObject|NaN|undefined/);
      for (const l of dimLabels(s.scene)) expect(html).toContain(`>${l}</text>`);
    }
  });
  it("نقاط القص داخل حدود الرسم", () => {
    const go = (sc: S, f: (p: [number, number]) => [number, number]) => sc.forEach((e: El) => {
      if (e.t === "obj" && e.els) {
        const r = ((e.rot ?? 0) * Math.PI) / 180;
        go(e.els, ([x, h]) => [e.x + x * e.s * Math.cos(r) + h * e.s * Math.sin(r), e.y + x * e.s * Math.sin(r) - h * e.s * Math.cos(r)]);
      } else if (e.t === "cut" || e.t === "fold") for (const p of e.pts) {
        const [x, y] = f(p);
        expect(x).toBeGreaterThanOrEqual(0); expect(x).toBeLessThanOrEqual(W); expect(y).toBeGreaterThanOrEqual(0); expect(y).toBeLessThanOrEqual(H);
      }
    });
    for (const { s } of steps) go(s.scene, (p) => p);
  });
});
