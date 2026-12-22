/** يرسم كل الخطوات في صور للمراجعة البصرية: npx tsx scripts/contact-sheet.tsx */
import { renderToStaticMarkup } from "react-dom/server";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { IDEAS } from "../src/data/library";
import { Scene } from "../src/components/Scene";

const { chromium } = createRequire(import.meta.url)("playwright");
const only = process.argv[2];
async function main() {
  mkdirSync(".artifacts", { recursive: true });
  const browser = await chromium.launch();
  const items = [...new Set(IDEAS.map((i) => i.item))].filter((i) => !only || i === only);
  await Promise.all(items.map(async (item) => {
    const rows = renderToStaticMarkup(<>{IDEAS.filter((i) => i.item === item).map((i) => (
      <div className="r" key={i.slug}><h2>{i.title}</h2><div className="g">
        <figure className="res"><Scene scene={i.result} title="r" /><figcaption>النتيجة</figcaption></figure>
        {i.steps.map((s, n) => <figure key={n}><Scene scene={s.scene} title="s" /><figcaption>{n + 1}. {s.text}</figcaption></figure>)}
      </div></div>))}</>);
    const page = await browser.newPage({ viewport: { width: 1750, height: 800 } });
    await page.setContent(`<html dir=rtl><style>body{font-family:'DejaVu Sans';margin:8px}h2{margin:4px}.g{display:grid;grid-template-columns:repeat(7,1fr);gap:8px}figure{margin:0;border:1px solid #ccc;background:#F4F1EA;font-size:12px}.res{background:#ffe}svg{display:block;width:100%}figcaption{padding:4px;background:#fff}</style>${rows}</html>`);
    await page.screenshot({ path: `.artifacts/${item}.png`, fullPage: true });
  }));
  await browser.close();
}
main();
