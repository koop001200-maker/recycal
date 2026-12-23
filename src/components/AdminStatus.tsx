"use client";
import { useState, useTransition } from "react";
import { setStatus } from "@/app/admin/actions";
import type { Status } from "@/lib/types";
const NAMES: Record<Status, string> = { draft: "مسودة", tested: "مجرّبة", published: "منشورة", rejected: "مرفوضة" };
export function AdminStatus({ slug, status }: { slug: string; status: Status }) {
  const [v, setV] = useState(status), [err, setErr] = useState(""), [busy, go] = useTransition();
  return (
    <span className="block"><select aria-label="حالة الفكرة" className="field min-h-11 px-3" value={v} disabled={busy} onChange={(e) => { const n = e.target.value as Status, old = v; setV(n); setErr(""); go(async () => { const r = await setStatus(slug, n).catch(() => ({ error: "ما انحفظ التغيير." })); if (r.error) { setV(old); setErr(r.error); } }); }}>
      {Object.entries(NAMES).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>{err && <span role="alert" className="text-sm text-warn-ink">{err}</span>}</span>
  );
}
