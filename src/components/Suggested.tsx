"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { aiIdea } from "@/lib/client/store";
import { guard } from "@/lib/safety";
import type { Idea } from "@/lib/types";
import { IdeaView } from "./IdeaView";
import { StepPlayer } from "./StepPlayer";
import { Notice, TopBar } from "./ui";

/** أفكار الذكاء الاصطناعي محفوظة على الجهاز، وتمر من قواعد السلامة مرة ثانية قبل العرض */
export function Suggested({ id, steps }: { id: string; steps?: boolean }) {
  const [i, setI] = useState<Idea | null | undefined>(undefined);
  useEffect(() => { const x = aiIdea(id); setI((x && guard([x], { itemText: x.item })[0]) ?? null); }, [id]);
  if (i === undefined) return null;
  if (!i) return <><TopBar back="/" /><main className="space-y-4 px-4"><Notice tone="plain" title="الفكرة مو على هذا الجهاز"><p className="text-soft">الأفكار المقترحة تنحفظ على الجهاز اللي طلبها فقط.</p></Notice><Link href="/" className="btn-main w-full">ابدأ بغرض جديد</Link></main></>;
  return steps ? <StepPlayer i={i} tint="#ECEAF4" base="/suggested" /> : <IdeaView i={i} tint="#ECEAF4" back={`/suggest?${new URLSearchParams({ item: i.item, material: i.material })}`} base="/suggested" />;
}
