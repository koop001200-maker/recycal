import Link from "next/link";
import { Finder } from "@/components/Finder";
import { TopBar } from "@/components/ui";
import { getCatalog } from "@/lib/server/catalog";
export const revalidate = 60;
export default async function Home() {
  const { items, ideas } = await getCatalog();
  return <><TopBar /><Finder items={items} ideaCount={ideas.length}><p className="text-center"><Link href="/privacy" className="inline-flex min-h-11 items-center text-sm text-soft underline">الخصوصية</Link></p></Finder></>;
}
