import Link from "next/link";
import { DIFFICULTY, toolName, type Idea } from "@/lib/types";
import { Scene } from "./Scene";
import { Ico } from "./ui";

export const minutesText = (n: number) => (n === 1 ? "دقيقة" : n === 2 ? "دقيقتين" : n <= 10 ? `${n} دقايق` : `${n} دقيقة`);
export const stepsText = (n: number) => (n === 1 ? "خطوة" : n === 2 ? "خطوتين" : n <= 10 ? `${n} خطوات` : `${n} خطوة`);
export function StatusBadge({ i, className = "" }: { i: Idea; className?: string }) {
  const t = i.origin === "ai" ? "فكرة مقترحة غير مجرّبة" : i.status === "draft" ? "مسودة" : i.status === "tested" ? "مجرّبة" : null;
  return t ? <span className={`rounded-full border-2 border-ink bg-white px-2.5 py-0.5 text-xs font-semibold ${className}`}>{t}</span> : null;
}
export function IdeaCard({ i, tint, href, missing = [] }: { i: Idea; tint: string; href: string; missing?: string[] }) {
  return (
    <Link href={href} data-idea={i.slug} className="flex flex-col overflow-hidden rounded-3xl border-2 border-line bg-white transition-transform active:scale-[.98]">
      <span className="relative block" style={{ background: tint }}>
        <Scene scene={i.result} title={`النتيجة: ${i.title}`} className="block w-full" />
        <StatusBadge i={i} className="absolute start-2 top-2" />
      </span>
      <span className="flex flex-1 flex-col gap-1 p-3">
        <span className="text-[17px] leading-snug font-semibold">{i.title}</span>
        <span className="line-clamp-4 text-[13px] leading-relaxed text-soft">{i.benefit}</span>
        <span className="mt-auto flex flex-wrap items-center gap-x-2 pt-1 text-[13px] font-medium"><Ico n="clock" className="size-4" />{minutesText(i.minutes)}<span aria-hidden>·</span>{DIFFICULTY[i.difficulty]}</span>
        <span className="text-[13px] text-soft">{i.tools.length ? i.tools.map(toolName).join("، ") : "بدون أدوات من القائمة"}</span>
        {missing.length > 0 && <span className="text-[13px] font-semibold text-warn-ink">ينقصك: {missing.join("، ")}</span>}
      </span>
    </Link>
  );
}
