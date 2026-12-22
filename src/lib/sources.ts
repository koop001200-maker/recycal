/**
 * المصادر الخارجية خلف واجهة واحدة. النسخة الأولى روابط بحث فقط: لا جلب ولا نسخ محتوى.
 * لإضافة API رسمي لاحقًا: عرّف search() في المزوّد ولا تغيّر الواجهة.
 */
export interface SourceResult { url: string; title: string; author?: string }
export interface SourceProvider {
  id: string;
  name: string;
  hosts: string[];
  searchUrl(query: string): string;
  /** API رسمي فقط، ومن الخادم */
  search?(query: string): Promise<SourceResult[]>;
}
const link = (id: string, name: string, base: string, hosts: string[]): SourceProvider => ({
  id, name, hosts, searchUrl: (q) => base + encodeURIComponent(q),
});
export const PROVIDERS: SourceProvider[] = [
  link("youtube", "YouTube", "https://www.youtube.com/results?search_query=", ["youtube.com", "youtu.be"]),
  link("tiktok", "TikTok", "https://www.tiktok.com/search?q=", ["tiktok.com"]),
  link("pinterest", "Pinterest", "https://www.pinterest.com/search/pins/?q=", ["pinterest.com", "pin.it"]),
  link("reddit", "Reddit", "https://www.reddit.com/search/?q=", ["reddit.com", "redd.it"]),
  link("x", "X", "https://x.com/search?q=", ["x.com", "twitter.com"]),
];
/** يتحقق من شكل الرابط ويعرف المنصة، بدون أي طلب شبكة */
export function parseSourceUrl(raw: string): { url: string; platform: string } | null {
  let u: URL;
  try { u = new URL(raw.trim()); } catch { return null; }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const h = u.hostname.replace(/^www\./, "");
  const p = PROVIDERS.find((x) => x.hosts.some((d) => h === d || h.endsWith("." + d)));
  return { url: u.toString(), platform: p?.name ?? h };
}
