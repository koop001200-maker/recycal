/* يبني .artifacts/preview/index.html: التطبيق في وضع المكتبة كملف واحد يفتح بدون خادم */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";
import postcss from "postcss";
import tailwind from "@tailwindcss/postcss";
const here = import.meta.dirname, font = (n) => readFileSync(`node_modules/@fontsource-variable/readex-pro/files/readex-pro-${n}-wght-normal.woff2`).toString("base64");
const js = await build({
  entryPoints: [`${here}/app.tsx`], bundle: true, minify: true, write: false, format: "iife", jsx: "automatic", tsconfig: "tsconfig.json", charset: "utf8",
  define: { "process.env.NODE_ENV": '"production"', "process.env.NEXT_PUBLIC_SUPABASE_URL": '""', "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""' },
  plugins: [{ name: "shim", setup(b) {
    b.onResolve({ filter: /^next\/(link|navigation)$/ }, () => ({ path: `${here}/nav.tsx` }));
    b.onResolve({ filter: /^\.\/actions$/ }, () => ({ path: `${here}/actions.tsx` }));
  } }],
});
const css = (await postcss([tailwind({ optimize: true })]).process(readFileSync("src/app/globals.css", "utf8"), { from: "src/app/globals.css" })).css;
const face = (n, r) => `@font-face{font-family:"Readex Pro Variable";font-weight:160 700;font-display:swap;src:url(data:font/woff2;base64,${font(n)}) format("woff2");unicode-range:${r}}`;
mkdirSync(".artifacts/preview", { recursive: true });
writeFileSync(".artifacts/preview/index.html", `<!DOCTYPE html>
<html lang="ar-SA" dir="rtl"><head><meta charset="utf-8"><title>لا ترمها</title>
<meta name="claude:search" content="نسخة تجربة من تطبيق عربي لإعادة استخدام الأغراض قبل رميها. تختار غرض مثل علبة ماء أو كرتون بيتزا، وتشوف أفكار بخطوات مرسومة وقياسات بالسنتيمتر. واجهة فاتحة للجوال.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>${face("arabic", "U+0600-06FF,U+0750-077F,U+0870-08FF,U+200C-200F,U+FB50-FDFF,U+FE70-FEFC")}${face("latin", "U+0000-00FF,U+2000-206F,U+2190-2193")}${css}html{color-scheme:light}</style></head>
<body><div id="app" class="mx-auto min-h-dvh w-full max-w-xl"></div><script>${js.outputFiles[0].text.replaceAll("</script", "<\\/script")}</script></body></html>`);
console.log("preview:", Math.round(readFileSync(".artifacts/preview/index.html").length / 1024), "KB");
