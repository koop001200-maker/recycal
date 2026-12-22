/** توحيد الكتابة العربية للمطابقة: تشكيل، همزات، تاء مربوطة، ألف مقصورة، أرقام هندية */
export function normalize(s: string): string {
  return s.toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
const bare = (t: string) => (t.length > 4 ? t.replace(/^(وال|بال|فال|كال|لل|ال)/, "") : t);
/* كلمات تختلف كتابتها أو لهجتها والمعنى واحد */
const SAME: Record<string, string> = { "مويه": "ماء", "مويا": "ماء", "موي": "ماء", "مياه": "ماء", "ماي": "ماء", "قنينه": "قاروره", "غرشه": "قاروره", "قواره": "قاروره", "كرتونه": "كرتون" };
export const tokens = (s: string) => normalize(s).split(" ").filter(Boolean).map(bare).map((t) => SAME[t] ?? t);

/** السعة المكتوبة بالمل، ومعها النص بدونها. "1.5 لتر" ← 1500 */
export function volume(s: string): { ml: number | null; rest: string } {
  const t = s.toLowerCase().replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/٫/g, ".");
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(ملي لتر|ملي|مل|ml|لتر|ليتر|liters?|litres?|l)(?![\p{L}])/u);
  if (!m) return { ml: null, rest: s };
  return { ml: Number(m[1].replace(",", ".")) * (/^(م|ml)/.test(m[2]) ? 1 : 1000), rest: t.replace(m[0], " ") };
}

export function near(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1 || /\d/.test(a + b)) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1);
}
