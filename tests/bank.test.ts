import { describe, expect, it } from "vitest";
import { BANK, BANK_COUNT } from "@/data/bank";
import { detectHazard, violations } from "@/lib/safety";

describe("بنك الأفكار", () => {
  it("بدون تكرار، وفيه أكثر من 80 فكرة", () => {
    expect(new Set(BANK.map((b) => b.name)).size).toBe(BANK.length);
    expect(BANK_COUNT).toBeGreaterThan(80);
  });
  it("ما فيه غرض خطر", () => expect(BANK.filter((b) => detectHazard(b.name)).map((b) => b.name)).toEqual([]));
  it("ما فيه تسخين ولا استخدام للأكل", () => {
    const bad = BANK.flatMap((b) => b.ideas.filter(([title, how]) =>
      violations({ title, benefit: "", steps: [{ text: how, scene: [] }], material: "other", tags: [], extras: [] }).length).map(([t]) => `${b.name}: ${t}`));
    expect(bad).toEqual([]);
  });
  it("كل الروابط https", () => expect(BANK.flatMap((b) => b.links ?? []).every(([, u]) => new URL(u).protocol === "https:")).toBe(true));
});
