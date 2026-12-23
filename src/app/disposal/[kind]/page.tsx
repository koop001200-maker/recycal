import Link from "next/link";
import { notFound } from "next/navigation";
import { TopBar } from "@/components/ui";
import { DISPOSAL, type HazardKind } from "@/lib/safety";
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(DISPOSAL).map((kind) => ({ kind }));
export const metadata = { title: "تخلص آمن" };
export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const d = DISPOSAL[(await params).kind as HazardKind];
  if (!d) notFound();
  return (
    <><TopBar back="/" />
      <main className="space-y-5 px-4 pb-10" data-disposal>
        <div className="rounded-3xl bg-warn p-5 text-warn-ink"><h1 className="text-2xl leading-snug font-bold">{d.title}</h1><p className="mt-2 text-lg">{d.why}</p></div>
        <h2 className="text-lg font-semibold">كيف تتخلص منها بأمان</h2>
        <ol className="space-y-3">{d.steps.map((s, i) => <li key={s} className="flex gap-3 text-lg"><b className="grid size-9 shrink-0 place-items-center rounded-full bg-ink text-base text-white">{i + 1}</b><span>{s}</span></li>)}</ol>
        <Link href="/" className="btn-main w-full">جرّب غرض ثاني</Link>
      </main></>
  );
}
