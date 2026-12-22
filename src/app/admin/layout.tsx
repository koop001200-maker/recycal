import Link from "next/link";
import { Notice, TopBar } from "@/components/ui";
import { adminDb, currentUserId, supabaseReady } from "@/lib/server/supabase";
export const dynamic = "force-dynamic";
export const metadata = { title: "الإدارة", robots: { index: false } };
export default async function Layout({ children }: { children: React.ReactNode }) {
  const wall = (b: React.ReactNode) => <><TopBar back="/" end={<span />} /><main className="px-4">{b}</main></>;
  if (!supabaseReady) return wall(<Notice tone="plain" title="لوحة الإدارة تحتاج Supabase"><p className="text-soft">اربط المشروع حسب ملف README، وبعدها ارجع هنا.</p></Notice>);
  if (!(await currentUserId())) return wall(<Notice tone="plain" title="سجّل دخولك أول"><Link className="btn-main mt-3 w-full" href="/login?next=/admin">تسجيل الدخول</Link></Notice>);
  if (!(await adminDb())) return wall(<Notice title="حسابك مو مدير"><p>أضف حسابك في جدول admins حسب ملف README.</p></Notice>);
  return <><TopBar back="/" title="الإدارة" end={<Link href="/admin/new" className="inline-flex min-h-11 items-center px-2 font-semibold underline">فكرة جديدة</Link>} /><main className="space-y-8 px-4 pb-12">{children}</main></>;
}
