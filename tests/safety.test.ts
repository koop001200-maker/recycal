import { describe, expect, it } from "vitest";
import { IDEAS, ITEMS } from "@/data/library";
import { applyFilters, missingTools } from "@/lib/filters";
import { matchItem } from "@/lib/match";
import { detectHazard, guard, hasSharp, violations, warningsFor } from "@/lib/safety";
import { parseSourceUrl, PROVIDERS } from "@/lib/sources";
import type { Idea } from "@/lib/types";

const base = IDEAS[0];
const make = (o: Partial<Idea> & { say?: string }): Idea => ({ ...base, ...o, steps: o.say ? [{ text: o.say, scene: [] }] : (o.steps ?? base.steps) });

describe("الأغراض الخطرة", () => {
  it.each(["بطارية", "بطاريات قديمة", "البطاريه", "علبة كلوركس", "عبوة منظفات", "منظف زجاج", "بخاخ", "بخاخ شعر", "علبة مبيد حشرات", "علبة دهان", "والمنظفات", "باور بانك", "علبة سائل جلي", "معطر جو", "bleach bottle", "spray can", "AA batteries", "علبة بنزين", "عبوة كيميائية", "مَنظّف أرضيات", "قارورة كلوروكس فاضية", "علبة تايد", "بف باف", "إبرة أنسولين", "شريط بنادول", "أسيتون", "لمبة نيون", "ترمومتر زئبق", "Clorox", "جوال قديم", "لابتوب خربان", "سم فيران", "والسم"])("%s", (t) => {
    expect(detectHazard(t)).not.toBeNull();
    expect(matchItem(t, ITEMS).kind).toBe("hazard");
    expect(guard(IDEAS, { itemText: t })).toEqual([]);
  });
  it("حالة hazardous من النموذج توقف كل الأفكار", () => expect(guard(IDEAS, { condition: "hazardous" })).toEqual([]));
  it.each(["كرتون بيتزا", "علبة ماء", "سماعة", "سماد", "علبة سمن", "برطمان", "غازي", "بلاستيك", "كرتون 30 سم", "كيس ٤٠ سم", "حامل جوال", "كرتون جوال", "علبة آيفون"])("%s مو خطر", (t) => expect(detectHazard(t)).toBeNull());
});

describe("قواعد المواد", () => {
  it("كرتون بزيت لا يعطي أفكار تخزين", () => {
    const pizza = IDEAS.filter((i) => i.item === "pizza-box");
    const oily = guard(pizza, { condition: "oily" });
    expect(oily.some((i) => i.storage)).toBe(false);
    expect(oily.length).toBe(pizza.length - 1);
  });
  it.each(["سخّن الطرف بالولاعة", "حطها في الفرن 5 دقايق", "عبّها ماء مغلي", "اصهر البلاستيك", "حط شمعة جوّا"])("يرفض: %s", (say) => expect(violations(make({ say }))).toContain("heat"));
  it.each(["عبّها رز وسكّرها", "حط البهارات جوّا", "استخدمها للشرب"])("يرفض: %s", (say) => expect(violations(make({ say }))).toContain("food"));
  it("النفي لا يُحسب مخالفة", () => expect(violations(make({ say: "لا تسخّن البلاستيك ولا تستخدمه للأكل" }))).toEqual([]));
  it("الفكرة المخالفة لا تظهر حتى لو منشورة", () => expect(guard([make({ say: "ذوّب الطرف بالولاعة", status: "published" })])).toEqual([]));
  it("المرفوضة لا تظهر", () => expect(guard([make({ status: "rejected" })])).toEqual([]));
  it("الأكياس: تحذير اختناق، وخارج فلتر الأطفال", () => {
    for (const i of IDEAS.filter((x) => x.material === "film")) expect(warningsFor(i).join()).toContain("اختناق");
    expect(applyFilters([make({ material: "film", tags: ["kids"], tools: [], say: "نفّض الكيس" })], ["kids"])).toEqual([]);
  });
  it("فلتر الأطفال يستبعد أي قص حاد حتى لو الوسم kids", () => {
    expect(applyFilters([make({ tags: ["kids"] })], ["kids"])).toEqual([]);
    expect(applyFilters([make({ tags: ["kids"], tools: ["scissors"], say: "قص العلبة من النص" })], ["kids"])).toEqual([]);
    for (const i of applyFilters(IDEAS, ["kids"])) expect(hasSharp(i)).toBe(false);
  });
  it("كل فكرة فيها خطوة حادة عليها تحذير", () => { for (const i of IDEAS.filter(hasSharp)) expect(warningsFor(i).join()).toContain("حاد"); });
  it("بلاستيك: تحذير الحرارة والأكل", () => { for (const i of IDEAS.filter((x) => x.material === "plastic")) { expect(warningsFor(i).join()).toContain("لا تسخّن"); expect(warningsFor(i).join()).toContain("الأكل"); } });
});

describe("المطابقة", () => {
  it.each([["كرتون بيتزا فاضي", "pizza-box"], ["عندي كرتونه بيتزا", "pizza-box"], ["علبة ماء كبيرة", "water-5l"], ["قالون ماء", "water-5l"], ["علبة ماء ٥ لتر", "water-5l"], ["علبة ماء صغيرة 300 مل", "water-300ml"], ["كيس خبز", "bread-bag"], ["برطمان زجاج", "can-jar"], ["علبة تونه", "can-jar"], ["بتزا", "pizza-box"], ["5 لتر", "water-5l"], ["300 مل", "water-300ml"], ["قارورة مويه ٣٣٠ مل", "water-300ml"], ["علبة ماء 5l", "water-5l"]])("%s", (q, slug) => expect(matchItem(q, ITEMS)).toEqual({ kind: "item", slug }));
  it("الغامض يعطي احتمالات ولا يخمّن", () => {
    const m = matchItem("علبة ماء", ITEMS);
    expect(m.kind).toBe("maybe");
    if (m.kind === "maybe") { expect(m.slugs).toContain("water-5l"); expect(m.slugs).toContain("water-300ml"); expect(m.slugs.length).toBeLessThanOrEqual(3); }
  });
  it.each(["قارورة ماء 1.5 لتر", "علبة ماء 600 مل", "قارورة مويه", "علبة ماء كبيرة ١٫٥ لتر"])("%s: يعرض الحجمين وما يفرض قياسات غلط", (q) => expect(matchItem(q, ITEMS)).toEqual({ kind: "maybe", slugs: expect.arrayContaining(["water-5l", "water-300ml"]) }));
  it("السعة لحالها ما تحوّل غرض ثاني لعلبة ماء", () => expect(matchItem("علبة بيبسي 330 مل", ITEMS).kind).toBe("none"));
  it("غير الموجود", () => expect(matchItem("تيشيرت قديم", ITEMS)).toEqual({ kind: "none" }));
});

describe("الأدوات والمصادر", () => {
  it("لا شيء = الأفكار بدون أدوات فقط", () => expect(IDEAS.filter((i) => !missingTools(i, []).length).every((i) => !i.tools.length)).toBe(true));
  it("روابط البحث مرمّزة", () => { for (const p of PROVIDERS) expect(new URL(p.searchUrl("حوض زرع & x")).protocol).toBe("https:"); });
  it("روابط المصدر", () => {
    expect(parseSourceUrl("javascript:alert(1)")).toBeNull();
    expect(parseSourceUrl("https://vm.tiktok.com/abc")?.platform).toBe("TikTok");
    expect(parseSourceUrl("https://nottiktok.com/a")?.platform).toBe("nottiktok.com");
  });
});
