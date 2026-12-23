import Link from "next/link";
import { AdminStatus } from "@/components/AdminStatus";
import { Scene } from "@/components/Scene";
import { loadFrom } from "@/lib/server/catalog";
import { adminDb } from "@/lib/server/supabase";
import { resolveReport } from "./actions";
const REASON: Record<string, string> = { unsafe: "فيها شي خطر", unclear: "خطوة مو واضحة", wrong_drawing: "الرسم ما يطابق", other: "شي ثاني" };
export default async function Page() {
  const db = await adminDb();
  if (!db) return null;
  const [{ items, ideas }, reports] = await Promise.all([loadFrom(db), db.from("reports").select("id, idea_slug, reason, details, created_at").eq("resolved", false).order("created_at", { ascending: false }).limit(50)]);
  return (
    <>
      <section><h1 className="mb-3 text-xl font-bold">البلاغات المفتوحة ({reports.data?.length ?? 0})</h1>
        {reports.data?.length ? <ul className="space-y-2">{reports.data.map((r) => <li key={r.id} className="flex items-start gap-3 rounded-2xl border-2 border-line bg-white p-3"><span className="min-w-0 flex-1"><b className="font-semibold">{REASON[r.reason]}</b>: <Link className="underline" href={`/admin/idea/${r.idea_slug}`}>{ideas.find((i) => i.slug === r.idea_slug)?.title ?? r.idea_slug}</Link>{r.details && <span className="block text-soft">{r.details}</span>}</span><form action={async () => { "use server"; await resolveReport(r.id); }}><button className="chip">انحلّ</button></form></li>)}</ul> : <p className="text-soft">ما فيه بلاغات.</p>}
      </section>
      {items.map((it) => (
        <section key={it.slug}><h2 className="mb-3 text-lg font-bold">{it.name}</h2>
          <ul className="space-y-2">{ideas.filter((i) => i.item === it.slug).map((i) => <li key={i.slug} data-admin-idea={i.slug} className="flex items-center gap-3 rounded-2xl border-2 border-line bg-white p-2"><span className="w-20 shrink-0 overflow-hidden rounded-xl" style={{ background: it.tint }}><Scene scene={i.result} title={i.title} className="block" /></span><span className="min-w-0 flex-1"><Link href={`/admin/idea/${i.slug}`} className="line-clamp-2 leading-snug font-semibold">{i.title}</Link>{i.source && <a className="block truncate text-sm text-fold underline" href={i.source.url} target="_blank" rel="noopener noreferrer nofollow">المصدر: <bdi>{i.source.platform}</bdi></a>}</span><span className="w-32"><AdminStatus slug={i.slug} status={i.status} /></span></li>)}</ul>
        </section>))}
    </>
  );
}
