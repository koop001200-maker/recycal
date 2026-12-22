"use client";
import { useEffect, useState } from "react";
import { db, userId } from "@/lib/client/account";
import { Notice } from "./ui";
const safe = (n: string | null) => (n && /^\/(?![/\\])/.test(n) ? n : "/saved");
export function LoginForm() {
  const [email, setEmail] = useState(""), [code, setCode] = useState(""), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  /* العودة بتحميل كامل حتى تُقرأ الجلسة الجديدة في كل الصفحة، ويشمل ذلك العودة لنفس الخطوة عبر # */
  const back = () => location.assign(safe(new URLSearchParams(location.search).get("next")));
  useEffect(() => { userId().then((u) => u && back()).catch(() => {}); if (new URLSearchParams(location.search).get("error")) setMsg("الرابط انتهى أو انفتح في متصفح ثاني. اطلب واحد جديد."); }, []);
  if (!db()) return <Notice tone="plain" title="التسجيل مو مفعّل"><p className="text-soft">أفكارك تنحفظ على هذا الجهاز بدون حساب.</p></Notice>;
  return (
    <form className="space-y-4" onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setMsg("");
      try {
        const next = safe(new URLSearchParams(location.search).get("next"));
        const { error } = sent ? await db()!.auth.verifyOtp({ email, token: code.trim(), type: "email" })
          : await db()!.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
        if (error) setMsg(sent ? "الرمز غلط أو انتهى." : error.status === 429 ? "طلبت كثير. انتظر دقيقة." : "ما انرسل البريد. تأكد من العنوان.");
        else if (sent) back(); else setSent(true);
      } catch { setMsg("ما فيه شبكة."); }
      setBusy(false);
    }}>
      <label className="block font-semibold">بريدك<input className="field mt-2 text-start font-normal" dir="ltr" type="email" required autoComplete="email" value={email} readOnly={sent} onChange={(e) => setEmail(e.target.value)} /></label>
      {sent && <><p>أرسلنا لك رمز على بريدك. اكتبه هنا.</p><label className="block font-semibold">الرمز<input className="field mt-2 text-center text-xl font-normal tracking-widest" dir="ltr" inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={10} value={code} onChange={(e) => setCode(e.target.value)} /></label></>}
      {msg && <p role="alert" className="text-warn-ink">{msg}</p>}
      <button className="btn-main w-full" disabled={busy}>{sent ? "ادخل" : "أرسل لي رمز الدخول"}</button>
      {sent && <button type="button" className="btn w-full text-soft" onClick={() => { setSent(false); setCode(""); setMsg(""); }}>غيّر البريد أو أعد الإرسال</button>}
    </form>
  );
}
