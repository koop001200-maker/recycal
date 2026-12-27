import { createRoot } from "react-dom/client";
import { BankItemView } from "@/components/BankItemView";
import { MoreFromBank } from "@/components/MoreFromBank";
import { bankByShape } from "@/lib/products";
import { BankView } from "@/components/BankView";
import { Finder } from "@/components/Finder";
import { IdeasExplorer } from "@/components/IdeasExplorer";
import { IdeaView } from "@/components/IdeaView";
import { SavedView } from "@/components/SavedView";
import { Scene } from "@/components/Scene";
import { StepPlayer } from "@/components/StepPlayer";
import { SuggestView } from "@/components/SuggestView";
import { TopBar } from "@/components/ui";
import { IDEAS, ITEMS } from "@/data/library";
import { rank } from "@/lib/filters";
import { DISPOSAL, guard, type HazardKind } from "@/lib/safety";
import Link, { usePath } from "./nav";

/* ما فيه خادم: الصورة والاقتراحات تظهر كأنها غير مفعّلة، مثل التطبيق بدون مفتاح */
window.fetch = async () => Response.json({ on: false, error: "off" }, { status: 503 });
const tints = Object.fromEntries(ITEMS.map((i) => [i.slug, i.tint]));
const all = guard(IDEAS).sort(rank);

function App() {
  const path = usePath(), [, page, slug, sub] = path.split("?")[0].split("/");
  const idea = page === "idea" && all.find((i) => i.slug === slug), item = ITEMS.find((i) => i.slug === (idea ? idea.item : slug));
  if (idea && item) return sub ? <StepPlayer key={path} i={idea} tint={item.tint} base="/idea" /> : <IdeaView key={path} i={idea} tint={item.tint} back={`/item/${item.slug}`} base="/idea" />;
  if (page === "item" && item) return (
    <><TopBar back="/" /><main>
      <div className="mx-4 mb-5 flex items-center gap-3 rounded-3xl p-3" style={{ background: item.tint }}><Scene scene={item.scene} title={item.name} className="h-20 w-24 shrink-0" /><div><h1 className="text-xl leading-snug font-bold">{item.name}</h1><p className="text-sm">{item.size}</p></div></div>
      <IdeasExplorer key={path} ideas={all.filter((i) => i.item === slug)} tints={tints} askOil={item.material.includes("cardboard")} />
      <MoreFromBank key={slug} slug={item.slug} />
    </main></>);
  const b = page === "bank" && bankByShape(slug);
  if (b) return <><TopBar back="/" /><BankItemView key={path} b={b} /></>;
  if (page === "bank") return <><TopBar back="/" /><main><h1 className="px-4 pb-2 text-3xl font-bold">بنك الأفكار</h1><BankView /></main></>;
  if (page === "ideas") return <><TopBar back="/" /><main><h1 className="px-4 pb-4 text-3xl font-bold">كل الأفكار</h1><IdeasExplorer ideas={all} tints={tints} /></main></>;
  if (page === "saved") return <><TopBar back="/" end={<span />} /><main className="px-4 pb-10"><h1 className="mb-4 text-3xl font-bold">المحفوظة</h1><SavedView ideas={all} tints={tints} /></main></>;
  if (page === "suggest") return <><TopBar back="/" /><main className="pb-10"><SuggestView key={path} /></main></>;
  const d = page === "disposal" && DISPOSAL[slug as HazardKind];
  if (d) return (
    <><TopBar back="/" /><main className="space-y-5 px-4 pb-10">
      <div className="rounded-3xl bg-warn p-5 text-warn-ink"><h1 className="text-2xl leading-snug font-bold">{d.title}</h1><p className="mt-2 text-lg">{d.why}</p></div>
      <ol className="space-y-3">{d.steps.map((s, i) => <li key={s} className="flex gap-3 text-lg"><b className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-base text-white">{i + 1}</b><span>{s}</span></li>)}</ol>
      <Link href="/" className="btn-main w-full">جرّب غرض ثاني</Link>
    </main></>);
  return <><TopBar /><Finder items={ITEMS} counts={Object.fromEntries(ITEMS.map((i) => [i.slug, all.filter((x) => x.item === i.slug).length]))}><p className="text-center text-sm text-soft">نسخة تجربة: المكتبة كاملة، بدون التعرف بالصور والحسابات.</p></Finder></>;
}
createRoot(document.getElementById("app")!).render(<App />);
