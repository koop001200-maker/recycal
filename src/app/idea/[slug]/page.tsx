import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IdeaView } from "@/components/IdeaView";
import { IDEAS } from "@/data/library";
import { getIdea } from "@/lib/server/catalog";
export const revalidate = 60;
export const generateStaticParams = () => IDEAS.map((i) => ({ slug: i.slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const r = await getIdea((await params).slug); return { title: r?.idea.title, description: r?.idea.benefit }; }
export default async function Page({ params }: Props) {
  const r = await getIdea((await params).slug);
  if (!r) notFound();
  return <IdeaView i={r.idea} tint={r.item.tint} back={`/item/${r.item.slug}`} base="/idea" />;
}
