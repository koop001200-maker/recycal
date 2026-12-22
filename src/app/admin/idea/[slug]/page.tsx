import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminStatus } from "@/components/AdminStatus";
import { Scene } from "@/components/Scene";
import { VIOLATION_TEXT, stepIsSharp, violations, warningsFor } from "@/lib/safety";
import { loadFrom } from "@/lib/server/catalog";
import { adminDb } from "@/lib/server/supabase";
import { toolName } from "@/lib/types";

/** معاينة كل الخطوات في صفحة وحدة قبل الاعتماد. تشتغل مع المسودات المخفية والمرفوضة. */
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const db = await adminDb();
  if (!db) return null;
  const { slug } = await params, { items, ideas } = await loadFrom(db);
  const i = ideas.find((x) => x.slug === slug), item = i && items.find((x) => x.slug === i.item);
  if (!i || !item) notFound();
  const bad = violations(i, item.name);
  return (
    <>
      <div className="space-y-3">
        <Link href="/admin" className="inline-flex min-h-11 items-center underline">كل الأفكار</Link>
        <h1 className="text-2xl font-bold">{i.title}</h1><p className="text-soft">{item.name}. {i.benefit}</p>
        <p>{[...i.tools.map(toolName), ...i.extras].join("، ") || "الغرض نفسه بس."}</p>
        <AdminStatus slug={i.slug} status={i.status} />
        {bad.map((v) => <p key={v} className="rounded-2xl bg-warn p-3 text-warn-ink">{VIOLATION_TEXT[v]}</p>)}
        <ul className="list-disc space-y-1 ps-5 text-[15px] text-warn-ink">{warningsFor(i).map((w) => <li key={w}>{w}</li>)}</ul>
      </div>
      <ol className="space-y-5">{i.steps.map((s, n) => (
        <li key={n} data-preview-step className="space-y-2">
          <div className="overflow-hidden rounded-3xl" style={{ background: item.tint }}><Scene scene={s.scene} title={`رسم الخطوة ${n + 1}: ${s.text}`} className="mx-auto block max-h-72 w-full" /></div>
          <p className="text-lg"><b>{n + 1}.</b> {s.text}</p>
          <p className="text-sm text-soft">{[s.measure, stepIsSharp(s, i.material) && "يظهر تحذير القص"].filter(Boolean).join(" · ")}</p>
        </li>))}</ol>
    </>
  );
}
