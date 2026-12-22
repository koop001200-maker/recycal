/** توحيد الكتابة العربية للمطابقة: تشكيل، همزات، تاء مربوطة، ألف مقصورة، أرقام هندية */
export function normalize(s: string): string {
  return s.toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
const bare = (t: string) => (t.length > 4 ? t.replace(/^(وال|بال|فال|كال|لل|ال)/, "") : t);
export const tokens = (s: string) => normalize(s).split(" ").filter(Boolean).map(bare);

export function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}
