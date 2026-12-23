import { NextResponse, type NextRequest } from "next/server";
import { sessionDb, supabaseReady } from "@/lib/server/supabase";
export async function GET(req: NextRequest) {
  const n = req.nextUrl.searchParams.get("next"), next = n && /^\/(?![/\\])/.test(n) ? n : "/saved", code = req.nextUrl.searchParams.get("code");
  const ok = supabaseReady && code && !(await (await sessionDb()).auth.exchangeCodeForSession(code)).error;
  return NextResponse.redirect(new URL(ok ? next : `/login?error=1&next=${encodeURIComponent(next)}`, req.nextUrl.origin));
}
