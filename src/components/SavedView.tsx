"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { db, deleteAccount, savedSlugs, userId } from "@/lib/client/account";
import { aiIdea } from "@/lib/client/store";
import { guard } from "@/lib/safety";
import type { Idea } from "@/lib/types";
import { IdeaCard } from "./IdeaCard";
import { Notice, Waiting } from "./ui";
export function SavedView({ ideas, tints }: { ideas: Idea[]; tints: Record<string, string> }) {
  const [list, setList] = useState<Idea[] | null>(null), [user, setUser] = useState<string | null>(null), [bad, setBad] = useState(false);
  useEffect(() => {
    userId().then(setUser).catch(() => {});
    savedSlugs().then((s) => setList(guard(s.flatMap((x) => ideas.find((i) => i.slug === x) ?? aiIdea(x) ?? [])))).catch(() => setBad(true));
  }, [ideas]);
  if (bad) return <Notice title="ما قدرنا نجيب المحفوظة"><p>تأكد من الشبكة وحدّث الصفحة.</p></Notice>;
  if (!list) return <Waiting text="نجيب أفكارك…" />;
  return (
    <div className="space-y-5">
      {db() && !user && <Notice tone="plain" title="سجّل عشان تلقى أفكارك من أي جهاز"><Link href="/login?next=/saved" className="btn-main mt-3 w-full">تسجيل الدخول</Link></Notice>}
      {!db() && list.length > 0 && <p className="text-sm text-soft">محفوظة على هذا الجهاز فقط.</p>}
      {list.length ? <div className="grid grid-cols-2 gap-3">{list.map((i) => <IdeaCard key={i.slug} i={i} tint={tints[i.item] ?? "#ECEAF4"} href={`${i.origin === "ai" ? "/suggested" : "/idea"}/${i.slug}`} />)}</div>
        : (user || !db()) && <Notice tone="plain" title="ما حفظت شي للحين"><Link href="/ideas" className="btn-main mt-3 w-full">شوف الأفكار</Link></Notice>}
      {user && <button className="btn w-full text-soft" onClick={async () => { await db()!.auth.signOut(); location.href = "/"; }}>تسجيل الخروج</button>}
      {user && <DeleteAccount />}
    </div>
  );
}
function DeleteAccount() {
  const [st, setSt] = useState<"idle" | "ask" | "busy" | "err">("idle");
  if (st === "idle") return <button className="mx-auto block min-h-11 text-[15px] text-soft underline" onClick={() => setSt("ask")}>حذف الحساب</button>;
  return (
    <Notice title="تحذف حسابك نهائيًا؟">
      <p className="mt-1">ينحذف بريدك وأفكارك المحفوظة وصورك، وما ترجع.</p>
      {st === "err" && <p className="mt-1 font-semibold">ما انحذف الحساب. جرّب مرة ثانية.</p>}
      <div className="mt-3 flex gap-3">
        <button className="btn flex-1 bg-warn-ink text-white" disabled={st === "busy"} onClick={async () => { setSt("busy"); try { await deleteAccount(); location.href = "/"; } catch { setSt("err"); } }}>{st === "busy" ? "نحذفه…" : "احذف حسابي"}</button>
        <button className="btn-line flex-1" disabled={st === "busy"} onClick={() => setSt("idle")}>لا، خلّه</button>
      </div>
    </Notice>
  );
}
