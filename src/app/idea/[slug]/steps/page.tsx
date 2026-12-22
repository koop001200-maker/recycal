import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StepPlayer } from "@/components/StepPlayer";
import { IDEAS } from "@/data/library";
import { getIdea } from "@/lib/server/catalog";
export const revalidate = 60;
export const generateStaticParams = () => IDEAS.map((i) => ({ slug: i.slug }));
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { const r = await getIdea((await params).slug); return { title: r && `خطوات ${r.idea.title}` }; }
export default async function Page({ params }: Props) {
  const r = await getIdea((await params).slug);
  if (!r) notFound();
  return <StepPlayer i={r.idea} tint={r.item.tint} base="/idea" />;
}
