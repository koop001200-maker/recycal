import { createHash } from "node:crypto";
import { AiError, aiReady, identify, type Candidate } from "@/lib/server/ai";
import { getCatalog } from "@/lib/server/catalog";
import { cacheGet, cacheSet, consumeAi } from "@/lib/server/limits";
import { matchItem } from "@/lib/match";
import { detectHazard, type HazardKind } from "@/lib/safety";

export const maxDuration = 60;
const MAX = 4 * 1024 * 1024;

function sniff(b: Buffer): "image/jpeg" | "image/png" | "image/webp" | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "image/webp";
  return null;
}
export interface IdentifyCandidate extends Candidate { slug: string | null; hazard: HazardKind | null }
const err = (code: string, status: number) => Response.json({ error: code }, { status });

export const dynamic = "force-dynamic";
export function GET() { return Response.json({ on: aiReady() }); }

/** الصورة تُقرأ في الذاكرة فقط ولا تُكتب في قاعدة أو ملف. المخزَّن هو نتيجة التحليل مع بصمة الصورة. */
export async function POST(req: Request) {
  if (!aiReady()) return err("off", 503);
  if (Number(req.headers.get("content-length") ?? 0) > MAX + 10_000) return err("too_big", 413);
  let buf: Buffer;
  try {
    const f = (await req.formData()).get("image");
    if (!(f instanceof File)) return err("bad_image", 400);
    if (f.size > MAX) return err("too_big", 413);
    buf = Buffer.from(await f.arrayBuffer());
  } catch { return err("bad_image", 400); }
  const media = sniff(buf);
  if (!media) return err("bad_image", 400);

  const key = `identify:v1:${createHash("sha256").update(buf).digest("hex")}`;
  let found = await cacheGet<Candidate[]>(key);
  const { items } = await getCatalog();
  if (!found) {
    if (!(await consumeAi())) return err("limit", 429);
    try { found = await identify(buf.toString("base64"), media, items.map((i) => i.name)); }
    catch (e) { return err(e instanceof AiError ? e.code : "failed", 502); }
    await cacheSet(key, found);
  }
  const candidates = found.map((c): IdentifyCandidate => {
    const m = matchItem(c.item, items);
    return { ...c, slug: m.kind === "item" ? m.slug : null, hazard: detectHazard(c.item) ?? (c.condition === "hazardous" ? "chemical" : null) };
  });
  const [a, b] = candidates;
  if (!a || a.confidence < 0.2) return Response.json({ kind: "unclear" });
  const sure = a.confidence >= 0.75 && (!b || a.confidence - b.confidence >= 0.15);
  return Response.json({ kind: sure ? "sure" : "choices", candidates: sure ? [a] : candidates });
}
