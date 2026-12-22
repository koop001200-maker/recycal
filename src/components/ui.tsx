import Link from "next/link";
import type { ReactNode } from "react";

const PATHS = {
  camera: "M4 8h3l2-3h6l2 3h3v11H4V8Zm8 8.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z",
  search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm5-2 4.5 4.5",
  back: "m9 5 7 7-7 7", next: "m15 5-7 7 7 7", close: "M6 6l12 12M18 6 6 18",
  save: "M7 4h10v16l-5-4-5 4V4Z", share: "M12 15V4m0 0L8 8m4-4 4 4M5 13v7h14v-7", flag: "M6 21V4h11l-2 4 2 4H6",
  warn: "M12 4 2.8 20h18.4L12 4Zm0 6v4.5m0 2.5v.1", out: "M9 6H5v13h13v-4M13 4h7v7M20 4l-9 9", check: "m5 12.5 4.5 4.5L19 7.5", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-14v5l3.5 2",
} as const;
export function Ico({ n, className = "size-6", fill }: { n: keyof typeof PATHS; className?: string; fill?: boolean }) {
  return <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill={fill ? "currentColor" : "none"} stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={PATHS[n]} /></svg>;
}
export function TopBar({ back, title, end }: { back?: string; title?: string; end?: ReactNode }) {
  return (
    <header className="flex h-15 items-center gap-1 px-3">
      {back ? <Link href={back} aria-label="رجوع" className="grid size-11 place-items-center rounded-full"><Ico n="back" /></Link> : <Link href="/" className="px-2 text-xl font-bold">لا ترمها</Link>}
      {title && <span className="truncate text-lg font-semibold">{title}</span>}
      <span className="ms-auto">{end ?? <Link href="/saved" className="inline-flex min-h-11 items-center gap-1.5 px-2 text-[15px] font-medium"><Ico n="save" className="size-5" />المحفوظة</Link>}</span>
    </header>
  );
}
export function Notice({ title, children, tone = "warn" }: { title?: string; children?: ReactNode; tone?: "warn" | "plain" }) {
  return (
    <div role={tone === "warn" ? "alert" : undefined} className={`rounded-2xl p-4 text-[15px] ${tone === "warn" ? "bg-warn text-warn-ink" : "border-2 border-line bg-white"}`}>
      {title && <p className="flex items-center gap-2 text-base font-semibold">{tone === "warn" && <Ico n="warn" className="size-5" />}{title}</p>}
      {children}
    </div>
  );
}
export function Waiting({ text }: { text: string }) {
  return <div role="status" className="space-y-4 py-10 text-center"><div className="tape tape-wait mx-auto max-w-60"><i /></div><p className="text-lg font-medium">{text}</p></div>;
}
