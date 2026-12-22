import { createHash } from "node:crypto";
import { z } from "zod";
import { AiError, CONDITIONS, aiReady, suggest } from "@/lib/server/ai";
import { getItem, getCatalog } from "@/lib/server/catalog";
import { cacheGet, cacheSet, consumeAi } from "@/lib/server/limits";
import { matchItem } from "@/lib/match";
import { detectHazard, guard } from "@/lib/safety";
import { normalize } from "@/lib/text";
import { MATERIALS, TOOL_IDS, type Idea } from "@/lib/types";

export const maxDuration = 120;
const Body = z.object({
  item: z.string().trim().min(2).max(60), material: z.enum(MATERIALS), size: z.string().max(40).default(""),
  condition: z.enum(CONDITIONS).default("unknown"), tools: z.array(z.enum(TOOL_IDS)).nullable().default(null),
  /** المستخدم شاف أفكار المكتبة ويبي زيادة */
  more: z.boolean().default(false),
});
const err = (code: string, status: number) => Response.json({ error: code }, { status });

export async function POST(req: Request) {
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success) return err("bad_request", 400);
  const q = p.data;
  const hazard = detectHazard(q.item) ?? (q.condition === "hazardous" ? "chemical" : null);
  if (hazard) return Response.json({ kind: "hazard", hazard });

  if (!q.more) {
    const m = matchItem(q.item, (await getCatalog()).items);
    if (m.kind === "item" && (await getItem(m.slug))?.ideas.length) return Response.json({ kind: "library", slug: m.slug });
  }
  if (!aiReady()) return err("off", 503);
  const tools = q.tools && [...q.tools].sort();
  const key = `suggest:v1:${createHash("sha256").update(JSON.stringify([normalize(q.item), q.material, normalize(q.size), q.condition, tools])).digest("hex")}`;
  let ideas = await cacheGet<Idea[]>(key);
  if (!ideas) {
    if (!(await consumeAi())) return err("limit", 429);
    try { ideas = await suggest({ ...q, tools }); }
    catch (e) { return err(e instanceof AiError ? e.code : "failed", 502); }
    if (ideas.length) await cacheSet(key, ideas);
  }
  /* القواعد تُطبق حتى على النتائج المخزنة، لأنها قد تتغير بعد التخزين */
  return Response.json({ kind: "ideas", ideas: guard(ideas, { itemText: q.item, condition: q.condition }) });
}
