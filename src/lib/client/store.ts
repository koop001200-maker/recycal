import type { Idea } from "@/lib/types";
const make = (s: () => Storage) => ({
  get<T>(k: string): T | null { try { return JSON.parse(s().getItem(`lt:${k}`) ?? "null") as T | null; } catch { return null; } },
  set(k: string, v: unknown): boolean { try { s().setItem(`lt:${k}`, JSON.stringify(v)); return true; } catch { return false; } },
});
export const device = make(() => localStorage);
export const tab = make(() => sessionStorage);

/** أفكار الذكاء الاصطناعي تعيش على الجهاز: آخر 24 فكرة، مع إبقاء المحفوظ منها */
export function keepAiIdeas(ideas: Idea[]) {
  const saved = new Set(device.get<string[]>("saved") ?? []), old = (device.get<Idea[]>("ai") ?? []).filter((i) => !ideas.some((n) => n.slug === i.slug));
  device.set("ai", [...ideas, ...old.filter((i) => saved.has(i.slug)), ...old.filter((i) => !saved.has(i.slug)).slice(0, Math.max(0, 24 - ideas.length))]);
}
export const aiIdea = (slug: string) => (device.get<Idea[]>("ai") ?? []).find((i) => i.slug === slug) ?? null;

/** تصغير الصورة على الجهاز قبل الإرسال. إعادة الرسم تحذف بيانات الموقع EXIF. */
export async function shrink(file: File, max = 1280): Promise<{ blob: Blob; dark: boolean; flat: boolean }> {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * k)); c.height = Math.max(1, Math.round(bmp.height * k));
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  /* فحص محلي سريع: صورة سوداء أو بلا أي تفاصيل لا تستاهل طلب */
  const t = document.createElement("canvas"); t.width = t.height = 32;
  const g = t.getContext("2d", { willReadFrequently: true })!; g.drawImage(bmp, 0, 0, 32, 32);
  const d = g.getImageData(0, 0, 32, 32).data; let sum = 0, sq = 0;
  for (let i = 0; i < d.length; i += 4) { const y = (d[i] * 3 + d[i + 1] * 6 + d[i + 2]) / 10; sum += y; sq += y * y; }
  const mean = sum / 1024, sd = Math.sqrt(Math.max(0, sq / 1024 - mean * mean));
  bmp.close();
  const blob = await new Promise<Blob>((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("encode"))), "image/jpeg", 0.85));
  return { blob, dark: mean < 14, flat: sd < 3 };
}
