/** بديل صغير لـ next/link وnext/navigation: تنقل في الذاكرة، لأن صفحة المعاينة ملف واحد بدون خادم */
import { useSyncExternalStore, type AnchorHTMLAttributes } from "react";
let stack = ["/"];
const subs = new Set<() => void>();
const show = () => { try { history.replaceState(null, "", location.pathname + location.search); } catch { /* إطار مقيّد */ } subs.forEach((f) => f()); scrollTo(0, 0); };
export const router = {
  push(p: string) { if (p.split("#")[0] !== stack.at(-1)) stack.push(p.split("#")[0]); show(); },
  replace(p: string) { stack[stack.length - 1] = p.split("#")[0]; show(); },
};
export const usePath = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => stack[stack.length - 1]);
export const useRouter = () => router;
export const useSearchParams = () => new URLSearchParams(usePath().split("?")[1]);
export default function Link({ href, onClick, ...p }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a href="#" {...p} onClick={(e) => { e.preventDefault(); onClick?.(e); router.push(href); }} />;
}
