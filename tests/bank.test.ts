import { describe, expect, it } from "vitest";
import { BANK, BANK_COUNT } from "@/data/bank";
import { BANK_STEPS } from "@/data/bank-steps";
import { ACTIONS_DRAWN, SHAPE_ART } from "@/components/BankArt";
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
  it("كل فكرة لها خطوات مرسومة، وما فيه خطوات بدون فكرة", () => {
    const want = BANK.flatMap((b) => b.ideas.map(([t]) => `${b.name}/${t}`));
    const got = Object.entries(BANK_STEPS).flatMap(([n, v]) => Object.keys(v.ideas).map((t) => `${n}/${t}`));
    expect(got.sort()).toEqual(want.sort());
  });
  it("كل شكل وحركة لها رسم، وكل فكرة خطوتين على الأقل", () => {
    for (const v of Object.values(BANK_STEPS)) {
      expect(SHAPE_ART[v.shape], v.shape).toBeTruthy();
      for (const steps of Object.values(v.ideas)) {
        expect(steps.length).toBeGreaterThanOrEqual(2);
        for (const s of steps) expect(ACTIONS_DRAWN).toContain(s.split(" ")[0]);
      }
    }
  });
  it("الخطوات بدون تسخين ولا استخدام للأكل", () => {
    const bad = Object.values(BANK_STEPS).flatMap((v) => Object.values(v.ideas).flat()).filter((s) =>
      violations({ title: "", benefit: "", steps: [{ text: s.slice(s.indexOf(" ") + 1), scene: [] }], material: "other", tags: [], extras: [] }).length);
    expect(bad).toEqual([]);
  });
  it("كل الروابط https", () => expect(BANK.flatMap((b) => b.links ?? []).every(([, u]) => new URL(u).protocol === "https:")).toBe(true));
});
