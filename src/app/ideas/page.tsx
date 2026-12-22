import type { Metadata } from "next";
import { IdeasExplorer } from "@/components/IdeasExplorer";
import { TopBar } from "@/components/ui";
import { getCatalog } from "@/lib/server/catalog";
import { rank } from "@/lib/filters";
import { guard } from "@/lib/safety";
export const revalidate = 60;
export const metadata: Metadata = { title: "كل الأفكار" };
export default async function Page() {
  const { items, ideas } = await getCatalog();
  return <><TopBar back="/" /><main><h1 className="px-4 pb-4 text-3xl font-bold">كل الأفكار</h1><IdeasExplorer ideas={guard(ideas).sort(rank)} tints={Object.fromEntries(items.map((i) => [i.slug, i.tint]))} /></main></>;
}
