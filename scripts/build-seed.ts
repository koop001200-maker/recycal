/** يولّد supabase/seed.sql من المكتبة. آمن لإعادة التشغيل، ولا يغيّر حالة فكرة موجودة. */
import { writeFileSync } from "node:fs";
import { IDEAS, ITEMS } from "../src/data/library";
import { TOOLS } from "../src/lib/types";

const q = (s: string | null | undefined) => (s == null ? "null" : `'${s.replace(/'/g, "''")}'`);
const arr = (a: string[]) => (a.length ? `array[${a.map(q).join(",")}]::text[]` : "'{}'::text[]");
const js = (o: unknown) => `${q(JSON.stringify(o))}::jsonb`;
const out = ["-- مولّد تلقائيًا من src/data بأمر npm run seed:build. لا تعدّله يدويًا.", "begin;"];
TOOLS.forEach((t, i) => out.push(`insert into tools (id, name, position) values (${q(t.id)}, ${q(t.name)}, ${i}) on conflict (id) do update set name = excluded.name, position = excluded.position;`));
for (const i of ITEMS)
  out.push(`insert into items (slug, name, material, size, aliases, tint, scene, position) values (${q(i.slug)}, ${q(i.name)}, ${arr(i.material)}, ${q(i.size)}, ${arr(i.aliases)}, ${q(i.tint)}, ${js(i.scene)}, ${i.position})
  on conflict (slug) do update set name = excluded.name, material = excluded.material, size = excluded.size, aliases = excluded.aliases, tint = excluded.tint, scene = excluded.scene, position = excluded.position;`);
for (const i of IDEAS) {
  const id = `(select id from ideas where slug = ${q(i.slug)})`;
  out.push(`insert into ideas (slug, item_slug, material, title, benefit, minutes, difficulty, extras, tags, storage, status, origin, notes, search_ar, search_en, result) values (${[q(i.slug), q(i.item), q(i.material), q(i.title), q(i.benefit), i.minutes, q(i.difficulty), arr(i.extras), arr(i.tags), i.storage, `'draft'`, `'library'`, arr(i.notes ?? []), q(i.search.ar), q(i.search.en), js(i.result)].join(", ")})
  on conflict (slug) do update set material = excluded.material, title = excluded.title, benefit = excluded.benefit, minutes = excluded.minutes, difficulty = excluded.difficulty, extras = excluded.extras, tags = excluded.tags, storage = excluded.storage, notes = excluded.notes, search_ar = excluded.search_ar, search_en = excluded.search_en, result = excluded.result;`);
  out.push(`delete from steps where idea_id = ${id};`, `delete from idea_tools where idea_id = ${id};`);
  i.steps.forEach((s, n) => out.push(`insert into steps (idea_id, position, text, measure, sharp, scene) values (${id}, ${n + 1}, ${q(s.text)}, ${q(s.measure)}, ${!!s.sharp}, ${js(s.scene)});`));
  if (i.tools.length) out.push(`insert into idea_tools (idea_id, tool_id) select ${id}, unnest(${arr(i.tools)});`);
}
out.push("commit;");
writeFileSync("supabase/seed.sql", out.join("\n") + "\n");
console.log(`seed.sql: ${ITEMS.length} items, ${IDEAS.length} ideas, ${IDEAS.reduce((n, i) => n + i.steps.length, 0)} steps`);
