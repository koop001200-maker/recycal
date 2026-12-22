import Link from "next/link";
import { warningsFor } from "@/lib/safety";
import { DIFFICULTY, toolName, type Idea } from "@/lib/types";
import { ReportForm, SaveButton, ShareButton, SimilarLinks } from "./actions";
import { StatusBadge, minutesText, stepsText } from "./IdeaCard";
import { Scene } from "./Scene";
import { Ico, TopBar } from "./ui";

export function IdeaView({ i, tint, back, base }: { i: Idea; tint: string; back: string; base: string }) {
  const path = `${base}/${i.slug}`, ai = i.origin === "ai";
  return (
    <>
      <TopBar back={back} />
      <main className="space-y-7 px-4 pb-32">
        <div>
          <div className="relative overflow-hidden rounded-3xl" style={{ background: tint }}><Scene scene={i.result} title={`النتيجة: ${i.title}`} className="mx-auto block max-h-[38dvh] w-full" /><StatusBadge i={i} className="absolute start-3 top-3" /></div>
          <h1 className="mt-4 text-3xl leading-tight font-bold">{i.title}</h1>
          <p className="mt-1.5 text-lg text-soft">{i.benefit}</p>
          <p className="mt-2 flex items-center gap-2 font-medium"><Ico n="clock" className="size-5" />{minutesText(i.minutes)}<span aria-hidden>·</span>{DIFFICULTY[i.difficulty]}<span aria-hidden>·</span>{stepsText(i.steps.length)}</p>
          {ai && <p className="mt-3 rounded-2xl border-2 border-ink p-3 text-[15px]">هذي فكرة مقترحة من الذكاء الاصطناعي وما جرّبها أحد. الرسم تقريبي، والمرجع هو نص الخطوة.</p>}
          {!ai && i.status === "draft" && <p className="mt-3 text-[15px] text-soft">مسودة: القياسات محسوبة وما انجرّبت باليد للحين.</p>}
        </div>
        <section><h2 className="mb-2 text-lg font-semibold">وش تحتاج</h2>
          <ul className="flex flex-wrap gap-2">{[...i.tools.map(toolName), ...i.extras].map((t) => <li key={t} className="rounded-full bg-[#eef0f4] px-3.5 py-1.5 text-[15px]">{t}</li>)}{!i.tools.length && !i.extras.length && <li className="text-soft">الغرض نفسه بس.</li>}</ul>
        </section>
        <section className="rounded-3xl bg-warn p-4 text-warn-ink"><h2 className="mb-1.5 flex items-center gap-2 text-lg font-semibold"><Ico n="warn" />قبل ما تبدأ</h2><ul className="list-disc space-y-1 ps-5 text-[15px]">{warningsFor(i).map((w) => <li key={w}>{w}</li>)}</ul></section>
        <div className="flex gap-3"><SaveButton slug={i.slug} back={path} />{!ai && <ShareButton title={i.title} path={path} />}</div>
        {i.source && <section className="rounded-2xl border-2 border-line bg-white p-4 text-[15px]"><h2 className="font-semibold">مصدر الإلهام</h2><p>الخطوات مكتوبة بصياغتنا، والفكرة مستلهمة من <a className="font-medium text-fold underline" href={i.source.url} target="_blank" rel="noopener noreferrer nofollow">منشور في <bdi>{i.source.platform}</bdi>{i.source.author ? <> من <bdi>{i.source.author}</bdi></> : null}</a>.</p></section>}
        <SimilarLinks search={i.search} />
        {!ai && <ReportForm slug={i.slug} />}
      </main>
      <div className="fixed inset-x-0 bottom-0 border-t-2 border-line bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"><Link href={`${path}/steps`} className="btn-main mx-auto flex max-w-lg">ابدأ أول خطوة</Link></div>
    </>
  );
}
