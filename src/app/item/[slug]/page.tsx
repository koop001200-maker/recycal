import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MoreFromBank } from "@/components/MoreFromBank";
import { IdeasExplorer } from "@/components/IdeasExplorer";
import { KeepOffline } from "@/components/RegisterSW";
import { Scene } from "@/components/Scene";
import { TopBar } from "@/components/ui";
import { ITEMS } from "@/data/library";
import { getItem } from "@/lib/server/catalog";

export const revalidate = 60;
export const generateStaticParams = () => ITEMS.map((i) => ({ slug: i.slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: (await getItem((await params).slug))?.item.name }; }
export default async function Page({ params }: Props) {
  const r = await getItem((await params).slug);
  if (!r) notFound();
  const { item, ideas } = r;
  return (
    <>
      <TopBar back="/" />
      <main>
        <div className="mx-4 mb-5 flex items-center gap-3 rounded-3xl p-3" style={{ background: item.tint }}>
          <Scene scene={item.scene} title={item.name} className="h-20 w-24 shrink-0" />
          <div><h1 className="text-xl leading-snug font-bold">{item.name}</h1><p className="text-sm">{item.size}</p></div>
        </div>
        <IdeasExplorer ideas={ideas} tints={{ [item.slug]: item.tint }} askOil={item.material.includes("cardboard")} moreHref={`/suggest?${new URLSearchParams({ item: item.name, material: item.material[0], size: item.size, more: "1" })}`} />
        <MoreFromBank slug={item.slug} />
        <KeepOffline paths={ideas.flatMap((i) => [`/idea/${i.slug}`, `/idea/${i.slug}/steps`])} />
      </main>
    </>
  );
}
