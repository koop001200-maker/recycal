import { SavedView } from "@/components/SavedView";
import { TopBar } from "@/components/ui";
import { getCatalog } from "@/lib/server/catalog";
export const revalidate = 60;
export const metadata = { title: "المحفوظة" };
export default async function Page() {
  const { items, ideas } = await getCatalog();
  return <><TopBar back="/" end={<span />} /><main className="px-4 pb-10"><h1 className="mb-4 text-3xl font-bold">المحفوظة</h1><SavedView ideas={ideas} tints={Object.fromEntries(items.map((i) => [i.slug, i.tint]))} /></main></>;
}
