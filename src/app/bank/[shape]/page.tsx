import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BankItemView } from "@/components/BankItemView";
import { TopBar } from "@/components/ui";
import { BANK } from "@/data/bank";
import { BANK_STEPS } from "@/data/bank-steps";
import { bankByShape } from "@/lib/products";

export const generateStaticParams = () => BANK.map((b) => ({ shape: BANK_STEPS[b.name].shape }));
type Props = { params: Promise<{ shape: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> { return { title: bankByShape((await params).shape)?.name }; }
export default async function Page({ params }: Props) {
  const b = bankByShape((await params).shape);
  if (!b) notFound();
  return <><TopBar back="/" /><BankItemView b={b} /></>;
}
