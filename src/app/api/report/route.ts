import { z } from "zod";
import { consumeReport } from "@/lib/server/limits";
import { serviceDb } from "@/lib/server/supabase";

const Body = z.object({ slug: z.string().min(1).max(120), reason: z.enum(["unsafe", "unclear", "wrong_drawing", "other"]), details: z.string().trim().max(1000).optional() });
export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "bad_request" }, { status: 400 });
  const db = serviceDb();
  if (!db) return Response.json({ error: "off" }, { status: 503 });
  if (!(await consumeReport())) return Response.json({ error: "limit" }, { status: 429 });
  const { error } = await db.from("reports").insert({ idea_slug: p.data.slug, reason: p.data.reason, details: p.data.details || null });
  return error ? Response.json({ error: "failed" }, { status: 502 }) : Response.json({ ok: true });
}
