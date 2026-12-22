import { Finder } from "@/components/Finder";
import { TopBar } from "@/components/ui";
import { getCatalog } from "@/lib/server/catalog";
export const revalidate = 60;
export default async function Home() {
  const { items, ideas } = await getCatalog();
  return <><TopBar /><Finder items={items} ideaCount={ideas.length} /></>;
}
