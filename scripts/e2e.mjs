/**
 * اختبار كامل في Chromium بعرض 390px.
 *   node scripts/e2e.mjs library   التطبيق بدون Supabase وبدون ذكاء اصطناعي
 *   node scripts/e2e.mjs services  مع Supabase محلي (SB_URL, SB_ANON, SB_SERVICE, MAIL_URL) ونموذج وهمي
 * يحتاج بناء سابق في NEXT_DIST_DIR.
 */
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)("playwright");

const mode = process.argv[2] ?? "library", svc = mode === "services";
const PORT = svc ? 3102 : 3101, AI = 3199, BASE = `http://localhost:${PORT}`, OUT = `.artifacts/${mode}`;
mkdirSync(OUT, { recursive: true });
let pass = 0, fail = 0;
const ok = (c, m) => { if (c) { pass++; console.log("  ok  ", m); } else { fail++; console.log("  FAIL", m); } };

/* ── نموذج وهمي يتكلم صيغة Messages API ── */
let reply = {}, calls = 0, lastReq = null;
const mock = http.createServer((q, s) => {
  let b = ""; q.on("data", (d) => (b += d)); q.on("end", () => {
    calls++; lastReq = JSON.parse(b || "{}");
    s.setHeader("content-type", "application/json");
    if (reply.status) { s.statusCode = reply.status; return s.end(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "x" } })); }
    s.end(JSON.stringify({ id: "msg_1", type: "message", role: "assistant", model: "mock", stop_reason: reply.stop ?? "end_turn", stop_sequence: null, usage: { input_tokens: 1, output_tokens: 1 }, content: [{ type: "text", text: JSON.stringify(reply.json) }] }));
  });
});
if (svc) await new Promise((r) => mock.listen(AI, r));

const env = { ...process.env, PORT, NEXT_TELEMETRY_DISABLED: "1", ...(svc ? { ANTHROPIC_API_KEY: "test-key", ANTHROPIC_BASE_URL: `http://127.0.0.1:${AI}`, SUPABASE_SERVICE_ROLE_KEY: process.env.SB_SERVICE, VISITOR_SECRET: "e2e", NO_PROXY: "*" } : { ANTHROPIC_API_KEY: "" }) };
const app = spawn("node_modules/.bin/next", ["start", "-p", PORT], { env, detached: true });
let log = ""; app.stdout.on("data", (d) => (log += d)); app.stderr.on("data", (d) => (log += d));
for (let i = 0; i < 100; i++) { try { await fetch(BASE); break; } catch { await new Promise((r) => setTimeout(r, 100)); } }

const browser = await chromium.launch();
const errors = [];
async function phone() {
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "ar-SA" });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  p.on("pageerror", (e) => errors.push(`${p.url()} ${e.message}`));
  p.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource|ERR_INTERNET/.test(m.text())) errors.push(`${p.url()} ${m.text()}`); });
  return p;
}
const shot = (p, n) => p.screenshot({ path: `${OUT}/${n}.png` });
const wide = (p) => p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
const btn = (p, n, exact = false) => p.getByRole("button", { name: n, exact });

async function library() {
  let p = await phone();
  await p.goto(BASE); await p.waitForTimeout(300); await shot(p, "01-home");
  ok(await p.evaluate(() => document.documentElement.dir === "rtl" && document.documentElement.lang === "ar-SA"), "RTL وعربي");
  ok(!(await wide(p)), "الرئيسية بدون تمرير أفقي");
  ok(await p.evaluate(() => document.fonts.check('16px "Readex Pro Variable"', "ا")), "الخط العربي محمّل");

  const t0 = Date.now(); let taps = 0; const tap = async (l) => { taps++; await l.click(); };
  { const q = await phone(); await q.goto(BASE); await q.getByRole("link", { name: /^بنك الأفكار/ }).click(); await q.waitForURL("**/bank");
    const n = await q.locator("[data-bank]").count(); await q.fill("#bank-q", "مكيف"); ok(n > 25 && (await q.locator("[data-bank]").count()) === 1 && !(await wide(q)), `بنك الأفكار: ${n} قطعة والبحث يشتغل`); await shot(q, "14-bank");
    await q.fill("#bank-q", ""); let ideas = 0, steps = 0; const bad = [];
    for (const d of await q.locator("[data-bank]").all()) {
      await d.locator("summary").click(); const k = await d.getByRole("button", { name: /^الخطوات بالرسم/ }).count(), name = await d.locator("summary").innerText();
      for (let j = 0; j < k; j++) {
        const card = q.locator("[data-bank]").filter({ hasText: name.split("\n")[0] }).first();
        if (!(await card.evaluate((e) => e.open))) await card.locator("summary").click();
        await card.getByRole("button", { name: /^الخطوات بالرسم/ }).nth(j).click(); ideas++;
        for (;;) { steps++; if (!(await q.locator("[data-player] [data-art] path, [data-player] [data-art] circle, [data-player] [data-art] rect").count()) || (await wide(q))) bad.push(`${name}#${j}`); if (ideas === 1 && steps === 1) await shot(q, "15-bank-step"); const n = btn(q, "التالي"); if (!(await n.count())) break; await n.click(); }
        await btn(q, "خلصت").click(); await q.locator("[data-bank]").first().waitFor();
      }
    }
    ok(ideas === 95 && steps >= 300 && !bad.length, `البنك: ${ideas} فكرة و${steps} خطوة مرسومة ${bad.slice(0, 3).join(" ")}`); }
  { const q = await phone(); await q.goto(`${BASE}/ideas`); ok(await q.evaluate(() => [...document.querySelectorAll("[data-idea] span")].every((e) => e.scrollHeight <= e.clientHeight + 1 || getComputedStyle(e).webkitLineClamp === "none")), "نص البطاقات ما ينقص");
    await q.goto(BASE); await q.getByRole("link", { name: "الخصوصية" }).click(); await q.waitForURL("**/privacy"); ok(!(await wide(q)), "صفحة الخصوصية"); await shot(q, "13-privacy"); }
  await tap(p.locator('[data-item="water-5l"]')); await p.waitForURL("**/item/water-5l"); await shot(p, "02-item");
  const fold = await p.locator("[data-idea]").first().boundingBox(); ok(fold.y < 700, `أول بطاقة تظهر بدون تمرير (y=${Math.round(fold.y)})`);
  await tap(p.locator('[data-idea="5l-planter"]')); await p.waitForURL("**/idea/5l-planter"); await shot(p, "03-idea");
  await tap(p.getByRole("link", { name: "ابدأ أول خطوة" })); await p.getByText("1 من 6").waitFor(); await shot(p, "04-step1");
  ok(taps === 3, `أول خطوة بعد ${taps} نقرات، ${Date.now() - t0}ms آليًا`);
  await btn(p, "التالي").click(); await btn(p, "التالي").click(); await p.getByText("3 من 6").waitFor(); await shot(p, "05-step-cut");
  ok(await p.locator("[data-sharp]").isVisible(), "تحذير القص الحاد ظاهر في خطوة المشرط");
  await btn(p, "السابق").click(); ok(await p.getByText("2 من 6").isVisible(), "زر السابق");
  await p.reload(); ok(await p.getByText("2 من 6").isVisible(), "تحديث الصفحة يرجع لنفس الخطوة");

  { const q = await phone(); await q.goto(BASE); const all = q.locator("[data-product]"); const n = await all.count();
    ok(n === 30 && !(await wide(q)), `الرئيسية: ${n} منتج مربعات`); await q.screenshot({ path: `${OUT}/16-home-grid.png`, fullPage: true });
    await btn(q, "قائمة", true).click(); ok((await all.count()) === n && !(await wide(q)), "عرض القائمة"); await q.screenshot({ path: `${OUT}/17-home-list.png`, fullPage: true });
    await q.reload(); await q.locator('button[aria-pressed="true"]').filter({ hasText: "قائمة" }).waitFor(); ok(true, "طريقة العرض محفوظة");
    await q.locator('[data-product="can-jar"]').click(); await q.getByText("أفكار إضافية").waitFor(); ok(true, "أفكار البنك داخل صفحة الغرض");
    await q.goto(BASE); await q.locator('[data-product="جينز قديم"]').click(); await q.waitForURL("**/bank/jeans"); await q.getByRole("button", { name: /^الخطوات بالرسم/ }).first().click(); ok(await q.locator("[data-player]").isVisible(), "منتج البنك يفتح أفكاره وخطواته"); await q.context().close(); }

  /* كل الأفكار من أول خطوة لآخرها: 4 صفحات بالتوازي */
  await p.goto(`${BASE}/ideas`);
  const slugs = await p.locator("[data-idea]").evaluateAll((e) => e.map((x) => x.dataset.idea)); ok(slugs.length === 20, `${slugs.length} فكرة`);
  let steps = 0; const bad = [];
  await Promise.all([0, 1, 2, 3].map(async (k) => {
    const q = await phone();
    for (const s of slugs.filter((_, i) => i % 4 === k)) {
      await q.goto(`${BASE}/idea/${s}`); if (await wide(q)) bad.push(`${s} عرض`);
      await q.goto(`${BASE}/idea/${s}/steps`);
      const total = +(await q.getByRole("progressbar").getAttribute("aria-valuemax"));
      for (let n = 1; n <= total; n++) {
        await q.getByText(`${n} من ${total}`).waitFor(); steps++;
        const r = await q.evaluate(() => {
          const v = document.querySelector("main svg[role=img]"), b = v.getBoundingClientRect(), h = document.querySelector("h1").getBoundingClientRect();
          const out = [...v.querySelectorAll("text")].filter((t) => { const r = t.getBoundingClientRect(); return r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1; }).map((t) => t.textContent);
          return { out, wide: document.documentElement.scrollWidth > innerWidth, hidden: h.bottom > innerHeight, w: b.width };
        });
        if (r.out.length) bad.push(`${s}#${n} نص مقصوص: ${r.out}`); if (r.wide) bad.push(`${s}#${n} تمرير أفقي`); if (r.hidden) bad.push(`${s}#${n} النص تحت الشاشة`); if (r.w < 250) bad.push(`${s}#${n} رسم صغير`);
        await q.getByRole("button", { name: n === total ? "خلصت" : "التالي" }).click();
      }
      await q.getByRole("button", { name: "سويتها" }).waitFor();
    }
    await q.context().close();
  }));
  ok(steps === 105 && !bad.length, `${steps} خطوة: رسم ونص ظاهرين بدون قص ${bad.join(" | ")}`);

  await p.goto(`${BASE}/idea/5l-scoop/steps#6`); await btn(p, "سويتها").click(); await p.getByText("كفو").waitFor(); await shot(p, "06-finish");
  await btn(p, "احفظها").click(); await p.goto(`${BASE}/saved`); await p.locator('[data-idea="5l-scoop"]').waitFor(); ok(true, "الحفظ على الجهاز بدون Supabase");

  const type = async (t) => { await p.goto(BASE); await p.fill("#q", t); await p.press("#q", "Enter"); };
  await type("عندي كرتون بيتزا فاضي"); await p.waitForURL("**/item/pizza-box"); ok(true, "كتابة الاسم توصل للغرض");
  ok(await p.locator('[data-idea="pizza-drawer-divider"]').isVisible(), "كرتون نظيف: فكرة التخزين ظاهرة");
  await btn(p, "كله عليه زيت").click(); ok(!(await p.locator('[data-idea="pizza-drawer-divider"]').count()) && await p.getByText("قص الجزء النظيف").first().isVisible(), "كرتون بزيت: التخزين مخفي ومعه توجيه"); await shot(p, "07-oily");
  for (const [w, k] of [["بطارية قديمة", "battery"], ["علبة كلوركس", "chemical"], ["بخاخ", "spray"]]) { await type(w); await p.waitForURL(`**/disposal/${k}`); ok(!(await p.locator("[data-idea]").count()), `${w}: تخلص آمن بدون أفكار`); }
  await shot(p, "08-hazard");
  await p.goto(`${BASE}/suggest?item=${encodeURIComponent("عبوة مبيد")}&material=plastic`); await p.waitForURL("**/disposal/chemical"); ok(true, "رابط مباشر لغرض خطر يتحول للتخلص الآمن");
  await type("علبة ماء"); await p.getByText("تقصد واحد من هذي؟").waitFor(); ok(await p.locator("[data-item]").count() >= 2, "الاسم الغامض يعرض احتمالات"); await shot(p, "09-maybe");
  await p.goto(BASE); await p.getByText("التعرف بالصور مو شغال الحين").waitFor(); ok(await btn(p, "صوّر الغرض").isDisabled(), "الذكاء الاصطناعي متعطل: زر التصوير معطّل برسالة");
  await type("تيشيرت قديم"); await p.waitForURL("**/bank/tshirt"); ok(true, "كتابة قطعة من البنك توصل لصفحتها");
  await type("مخدة مقطوعة"); await btn(p, "مادة ثانية").click(); await btn(p, "اقترح لي أفكار").click(); await p.getByText("اقتراح الأفكار الجديدة مو شغال").waitFor(); ok(await p.getByRole("link", { name: "شوف الأفكار الجاهزة" }).isVisible(), "الاقتراح متعطل: مخرج للمكتبة"); await shot(p, "10-ai-off");

  await p.goto(`${BASE}/ideas`); await btn(p, "مناسب للأطفال").click();
  const kids = await p.locator("[data-idea]").evaluateAll((e) => e.map((x) => x.dataset.idea)); ok(kids.length > 0 && !kids.some((k) => /^(bag|5l|can|jar)/.test(k) || k === "pizza-photo-frame"), `فلتر الأطفال: ${kids}`);
  await p.goto(`${BASE}/item/water-5l`); await btn(p, "لا شيء").click(); ok(await p.locator('[data-idea="5l-watering-can"]').isVisible() && await p.getByText("تحتاج أدوات زيادة").isVisible(), "سؤال الأدوات يرتّب الأفكار"); await shot(p, "11-tools");
  await btn(p, "مناسب للأطفال").click(); ok(await p.getByText("ما فيه فكرة بهذي الفلاتر").isVisible(), "حالة عدم وجود نتائج"); await shot(p, "12-empty");
  await p.goto(`${BASE}/idea/bag-rope`); ok(await p.getByText("خطر اختناق").isVisible(), "تحذير الاختناق على الأكياس");
  const hrefs = await p.locator('a[target="_blank"]').evaluateAll((a) => a.map((x) => x.href)); ok(["reddit.com/search", "tiktok.com/search", "x.com/search", "pinterest.com/search", "youtube.com/results"].every((h) => hrefs.some((x) => x.includes(h))), "أزرار البحث الخمسة");
  await p.goto(`${BASE}/admin`); ok(await p.getByText("لوحة الإدارة تحتاج Supabase").isVisible(), "الإدارة بدون Supabase: رسالة واضحة");
  ok((await p.goto(`${BASE}/idea/nope`)).status() === 404, "404");

  /* بدون شبكة */
  const m = await (await fetch(`${BASE}/manifest.webmanifest`)).json(); ok(m.dir === "rtl" && m.icons.length === 3 && m.display === "standalone", "manifest");
  p = await phone(); await p.goto(`${BASE}/item/bread-bag`); await p.evaluate(() => navigator.serviceWorker.ready); await p.reload();
  await p.waitForFunction(async () => (await (await caches.open("pages-v1")).keys()).filter((k) => /steps$/.test(k.url)).length >= 4);
  await p.goto(`${BASE}/idea/bag-rope/steps`); await p.getByText("1 من 5").waitFor();
  { const n = await phone(); await n.goto(BASE); await n.evaluate(() => navigator.serviceWorker.ready); await n.goto(`${BASE}/item/water-5l`); await n.waitForFunction(async () => !!(await caches.match("/idea/5l-toolbox/steps")), null, { timeout: 15000, polling: 200 }); await n.waitForTimeout(500);
    await n.context().setOffline(true); await n.goto(`${BASE}/idea/5l-toolbox/steps`); await btn(n, "التالي").click(); ok(await n.getByText(/^2 من/).isVisible(), "بدون شبكة: متصفح جديد ما فتح أي خطوات قبل"); }
  await p.context().setOffline(true); await p.goto(`${BASE}/idea/bag-scraps/steps`); await p.getByText("1 من 4").waitFor(); await btn(p, "التالي").click(); ok(await p.getByText("2 من 4").isVisible(), "بدون شبكة: خطوات فكرة ما انفتحت قبل من نفس الغرض");
  await p.goto(`${BASE}/idea/can-planter`); ok(await p.getByText("ما فيه شبكة").first().isVisible(), "بدون شبكة: صفحة بديلة");
}

const photo = (seed) => sharp({ create: { width: 900, height: 1200, channels: 3, background: { r: (seed * 37) % 255, g: 180, b: 210 } } }).composite([{ input: Buffer.from(`<svg width="500" height="800"><rect width="500" height="800" rx="60" fill="#2F6FB0"/><circle cx="250" cy="${100 + seed * 7}" r="80" fill="#fff"/></svg>`), top: 200, left: 200 }]).jpeg().toBuffer();
const cand = (item, confidence, o = {}) => ({ item, material: "plastic", size: "5 لتر", condition: "clean", confidence, ...o });
const sql = (q) => execFileSync("docker", ["exec", "supabase_db_recycal", "psql", "-U", "postgres", "-tAc", q]).toString().trim();

async function services() {
  const { SB_URL, MAIL_URL } = process.env;
  sql("truncate ai_cache, ai_usage, reports; delete from ideas where origin='admin'; update ideas set status='draft'; delete from auth.users");
  let p = await phone(), seed = 1;
  const snap = async (r) => { reply = r; await p.goto(BASE); await p.waitForTimeout(150); await p.setInputFiles('[data-testid="camera"]', { name: "p.jpg", mimeType: "image/jpeg", buffer: await photo(seed++) }); };
  await snap({ json: { candidates: [cand("علبة ماء كبيرة 5 لتر", 0.95)] } }); await p.getByText("هذا هو؟").waitFor(); await shot(p, "01-confirm");
  ok(lastReq.messages[0].content[0].type === "image" && !!lastReq.output_config.format, "الطلب فيه صورة ومخطط JSON ثابت");
  await btn(p, "إيه، هذا هو").click(); await p.waitForURL("**/item/water-5l"); ok(true, "صورة واضحة ← تأكيد ← الغرض");
  await snap({ json: { candidates: [cand("كرتون بيتزا", 0.9, { material: "cardboard", condition: "oily" })] } }); await btn(p, "إيه، هذا هو").click(); await p.getByText("أفكار التخزين مخفية").waitFor(); ok(true, "صورة كرتون بزيت ← التخزين مخفي تلقائيًا");
  await snap({ json: { candidates: [cand("علبة ماء كبيرة 5 لتر", 0.5), cand("علبة عصير", 0.4), cand("برطمان", 0.3)] } }); await p.getByText("مو متأكدين").waitFor(); await shot(p, "02-choices"); ok(await p.locator("main button.text-start").count() === 3, "ثقة منخفضة ← 3 احتمالات");
  await btn(p, "ولا واحد").click(); await p.getByLabel("الغرض").fill("كيس خبز"); await btn(p, "كمّل").click(); await p.waitForURL("**/item/bread-bag"); ok(true, "التصحيح اليدوي");
  await snap({ json: { candidates: [] } }); await p.getByText("الصورة مو واضحة").waitFor(); await shot(p, "03-unclear"); ok(true, "النموذج ما عرف ← صورة غير واضحة");
  let before = calls; await p.goto(BASE); await p.waitForTimeout(150); await p.setInputFiles('[data-testid="camera"]', { name: "b.jpg", mimeType: "image/jpeg", buffer: await sharp({ create: { width: 600, height: 600, channels: 3, background: "#000" } }).jpeg().toBuffer() }); await p.getByText("الصورة مو واضحة").waitFor(); ok(calls === before, "صورة سوداء تُرفض محليًا بدون طلب");
  await snap({ json: { candidates: [cand("علبة مبيد حشري", 0.9, { condition: "hazardous" })] } }); await btn(p, "إيه، هذا هو").click(); await p.waitForURL("**/disposal/chemical"); ok(true, "صورة غرض خطر ← تخلص آمن");
  await snap({ status: 400 }); await p.getByText("ما قدرنا نحلل الصورة").waitFor(); ok(await p.locator("[data-item]").count() === 5, "فشل النموذج ← رسالة ومعها الشبكة"); await shot(p, "04-ai-fail");
  await snap({ stop: "schema_enforcement_failed", json: {} }); await p.getByText("ما قدرنا نحلل الصورة").waitFor(); ok(true, "مخرجات غير مطابقة ← رسالة");
  await p.goto(BASE); await p.waitForTimeout(150); await p.setInputFiles('[data-testid="camera"]', { name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("not an image") }); await p.getByText("ما قدرنا نقرأ الصورة").waitFor(); ok(true, "ملف تالف ← رسالة");

  const s = (text, action = "cut", measure = null) => ({ text, action, measure }), idea = (title, steps, o = {}) => ({ title, benefit: "فائدة واضحة للتجربة", minutes: 9, difficulty: "easy", tools: ["scissors"], extras: [], tags: [], is_storage: false, search_ar: "بحث", search_en: "search", steps, ...o });
  reply = { json: { shape: "other", ideas: [idea("ممسحة غبار", [s("قص القماش شرائط 5 سم.", "cut", "5 سم"), s("اربط الشرائط.", "tie", "99 سم")]), idea("كيس وسادة", [s("اطوِ القماش من النص.", "fold"), s("لوّنه.", "color")]), idea("شمعدان", [s("ذوّب الشمع وصبه.", "fill"), s("خله يبرد.", "place")]), idea("حافظة رز", [s("عبّ الرز فيها.", "fill"), s("سكّرها.", "place")])] } };
  await p.goto(`${BASE}/suggest?item=${encodeURIComponent("تيشيرت قديم")}&material=other`); await p.locator("[data-idea]").first().waitFor(); await shot(p, "05-suggest");
  const titles = await p.locator("[data-idea]").allInnerTexts(); ok(titles.length === 2 && titles.every((t) => t.includes("فكرة مقترحة غير مجرّبة")), "أفكار مولّدة عليها علامة، والمخالفتان (شمع، رز) محذوفتان");
  await p.locator("[data-idea]").filter({ hasText: "ممسحة" }).click(); await p.getByRole("link", { name: "ابدأ أول خطوة" }).click(); await p.getByText("1 من 2").waitFor(); await shot(p, "06-ai-step");
  ok(await p.locator("[data-measure]").innerText() === "5 سم" && await p.locator("main svg [data-line=cut]").count() === 1, "خطوة مولّدة: خط قص وقياس من النص"); await btn(p, "التالي").click(); ok(!(await p.locator("[data-measure]").count()), "قياس غير موجود في نص الخطوة لا يُعرض");
  before = calls; const p2 = await phone(); await p2.goto(`${BASE}/suggest?item=${encodeURIComponent("تيشيرت قديم")}&material=other`); await p2.locator("[data-idea]").first().waitFor(); ok(calls === before, "نفس الطلب من جوال ثاني ← من التخزين بدون استدعاء");
  before = calls; const lib = await (await fetch(`${BASE}/api/suggest`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: "كرتون بيتزا", material: "cardboard" }) })).json(); ok(lib.kind === "library" && calls === before, "المكتبة أولًا قبل النموذج");
  const hz = await (await fetch(`${BASE}/api/suggest`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ item: "علبة منظف", material: "plastic", more: true }) })).json(); ok(hz.kind === "hazard" && !hz.ideas && calls === before, "API: غرض خطر لا ينتج أفكار ولا يصل للنموذج");

  /* الحد اليومي */
  reply = { json: { candidates: [cand("كيس خبز", 0.9)] } }; const c = await browser.newContext(); const codes = [];
  for (let i = 0; i < 11; i++) codes.push((await c.request.post(`${BASE}/api/identify`, { multipart: { image: { name: "a.jpg", mimeType: "image/jpeg", buffer: await photo(100 + i) } } })).status());
  ok(codes.slice(0, 10).every((x) => x === 200) && codes[10] === 429, `الحد اليومي 10: ${codes.join(",")}`);
  const cachedRow = sql("select string_agg(value::text, ' ') from ai_cache where key like 'identify:%'"); ok(!/base64|data:image|\/9j\//.test(cachedRow) && sql("select count(*) from storage.objects") === "0", "صور التحليل غير مخزنة في القاعدة ولا الملفات");

  /* الدخول */
  const email = `u${Date.now()}@example.com`;
  await p.goto(`${BASE}/idea/5l-scoop`); await btn(p, "احفظها").click(); await p.waitForURL("**/login?next=**"); await shot(p, "07-login"); ok(true, "الحفظ يطلب التسجيل، والتصفح لا");
  const login = async (pg, mail, first) => {
    await pg.fill("input[type=email]", mail); await btn(pg, "أرسل لي رمز الدخول").click(); await pg.getByText("أرسلنا لك رمز").waitFor();
    let code; for (let i = 0; i < 30 && !code; i++) { const l = await (await fetch(`${MAIL_URL}/api/v1/search?query=${encodeURIComponent("to:" + mail)}`)).json(); if (l.messages?.[0]) code = (await (await fetch(`${MAIL_URL}/api/v1/message/${l.messages[0].ID}`)).json()).HTML.match(/>(\d{6})</)?.slice(1)?.[0]; else await new Promise((r) => setTimeout(r, 200)); }
    await pg.fill("input[inputmode=numeric]", code); await btn(pg, "ادخل", true).click(); await pg.waitForURL(first);
  };
  await login(p, email, "**/idea/5l-scoop"); ok(true, "الدخول برمز البريد والرجوع للفكرة");
  await btn(p, "احفظها").click(); await btn(p, "محفوظة").waitFor(); await p.waitForTimeout(400); await p.goto(`${BASE}/saved`); await p.locator('[data-idea="5l-scoop"]').waitFor(); ok(sql("select count(*) from saved_ideas") === "1", "الحفظ في الحساب");
  await p.goto(`${BASE}/idea/5l-scoop/steps#6`); await btn(p, "سويتها").click(); await p.setInputFiles("main input[type=file]", { name: "r.jpg", mimeType: "image/jpeg", buffer: await photo(3) }); await p.getByAltText("صورة نتيجتك").waitFor(); await p.waitForFunction(() => document.querySelector("img").naturalWidth > 0); await shot(p, "08-upload");
  const path = sql("select photo_path from completions"); ok(sql("select is_private from completions") === "t" && (await fetch(`${SB_URL}/storage/v1/object/public/results/${path}`)).status >= 400, "صورة النتيجة خاصة ولا تفتح برابط عام");
  await btn(p, "احذف الصورة").click(); await p.getByAltText("صورة نتيجتك").waitFor({ state: "detached" }); await p.waitForTimeout(200); ok(sql("select count(*) from storage.objects") === "0", "حذف الصورة يحذف الملف");

  /* الإدارة */
  await p.goto(`${BASE}/admin`); ok(await p.getByText("حسابك مو مدير").isVisible(), "مستخدم عادي ممنوع من الإدارة");
  sql(`insert into admins select id from auth.users where email = '${email}'`);
  await btn(p2, "x").count(); await p2.goto(`${BASE}/idea/5l-toolbox`); await btn(p2, "بلّغ عن مشكلة").click(); await p2.getByLabel("تفاصيل").fill("الخطوة 3 مو واضحة"); await btn(p2, "أرسل البلاغ").click(); await p2.getByText("وصلنا بلاغك").waitFor();
  await p.goto(`${BASE}/admin`); ok(await p.getByText("الخطوة 3 مو واضحة").isVisible(), "البلاغ يوصل للإدارة"); await shot(p, "09-admin");
  await p.locator('[data-admin-idea="5l-toolbox"] select').selectOption("published"); await p.locator('[data-admin-idea="5l-planter"] select').selectOption("rejected"); await p.waitForTimeout(700);
  ok(sql("select string_agg(status::text, ',' order by slug) from ideas where slug in ('5l-planter','5l-toolbox')") === "rejected,published", "تغيير الحالة ينحفظ");
  await p2.goto(`${BASE}/item/water-5l`); await p2.reload(); ok(!(await p2.locator('[data-idea="5l-planter"]').count()) && (await p2.locator("[data-idea]").first().getAttribute("data-idea")) === "5l-toolbox", "المرفوضة تختفي والمنشورة أول القائمة");
  await p.goto(`${BASE}/admin/new`); await p.fill("[name=sourceUrl]", "https://www.tiktok.com/@example/video/1"); await p.fill("[name=title]", "حامل خرطوم"); await p.fill("[name=benefit]", "يلف خرطوم الحديقة بدون عقد");
  const ta = p.locator("li textarea"); await ta.nth(0).fill("سخّن طرف العلبة بالولاعة."); await ta.nth(1).fill("ثبّتها على الجدار."); await btn(p, "احفظها كمسودة").click(); await p.getByText("تسخين أو نار").waitFor(); ok(true, "الإدارة: فكرة فيها تسخين مرفوضة من الخادم");
  await ta.nth(0).fill("قص العلبة على ارتفاع 12 سم."); await p.locator("li select").nth(0).selectOption("cut"); await p.locator("li input[placeholder]").nth(0).fill("12 سم"); await shot(p, "10-admin-new"); await btn(p, "احفظها كمسودة").click(); await p.waitForURL(/\/admin$/);
  const ns = sql("select slug from ideas where origin='admin'"); await p2.goto(`${BASE}/idea/${ns}`); ok(await p2.getByText("مصدر الإلهام").isVisible() && await p2.getByText("مسودة", { exact: true }).isVisible(), "فكرة جديدة: مسودة ومعها المصدر"); await shot(p2, "11-admin-idea");

  await p.goto(`${BASE}/admin/idea/5l-planter`); ok((await p.locator("[data-preview-step]").count()) === 6 && !(await wide(p)), "المدير يعاين فكرة مرفوضة بكل خطواتها"); await shot(p, "12-admin-preview");
  await p2.goto(`${BASE}/admin/idea/5l-planter`); ok(await p2.getByText("سجّل دخولك أول").isVisible() && !(await p2.locator("[data-preview-step]").count()), "المعاينة مقفلة على غير المدير");

  /* حذف الحساب */
  ok((await p2.request.delete(`${BASE}/api/account`)).status() === 401, "حذف الحساب بدون دخول مرفوض");
  await p.goto(`${BASE}/idea/5l-scoop/steps#6`); await p.setInputFiles("main input[type=file]", { name: "r.jpg", mimeType: "image/jpeg", buffer: await photo(3) }); await p.getByAltText("صورة نتيجتك").waitFor();
  await p.goto(`${BASE}/saved`); await btn(p, "حذف الحساب").click(); await shot(p, "13-delete"); await btn(p, "احذف حسابي").click(); await p.waitForURL(`${BASE}/`);
  ok(sql(`select (select count(*) from auth.users where email = '${email}') || ',' || (select count(*) from storage.objects) || ',' || (select count(*) from completions) || ',' || (select count(*) from saved_ideas)`) === "0,0,0,0", "حذف الحساب يحذف البريد والصور والمحفوظات");

  /* تعطل القاعدة: المكتبة تكمّل */
  execFileSync("docker", ["pause", "supabase_kong_recycal"]);
  try { const p3 = await phone(); await p3.goto(BASE); await p3.locator('[data-item="water-5l"]').click(); await p3.locator('[data-idea="5l-scoop"]').click(); await p3.getByRole("link", { name: "ابدأ أول خطوة" }).click(); await p3.getByText("1 من 5").waitFor(); ok(true, "Supabase متوقف: التصفح والخطوات تشتغل"); }
  finally { execFileSync("docker", ["unpause", "supabase_kong_recycal"]); }
}

try { await (svc ? services() : library()); } catch (e) { fail++; console.log("  STOP", e.message.split("\n").slice(0, 6).join("\n")); for (const c of browser.contexts()) for (const [i, p] of c.pages().entries()) await p.screenshot({ path: `${OUT}/stop-${browser.contexts().indexOf(c)}-${i}.png` }).catch(() => {}); }
ok(!errors.length, `بدون أخطاء في المتصفح ${[...new Set(errors)].slice(0, 5).join(" | ")}`);
await browser.close(); mock.close(); mock.closeAllConnections?.(); process.kill(-app.pid);
if (fail) console.log(log.slice(-1500));
console.log(`${mode}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
