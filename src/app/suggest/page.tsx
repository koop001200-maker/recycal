import { Suspense } from "react";
import { SuggestView } from "@/components/SuggestView";
import { TopBar } from "@/components/ui";
export const metadata = { title: "أفكار مقترحة", robots: { index: false } };
export default function Page() { return <><TopBar back="/" /><main className="pb-10"><Suspense><SuggestView /></Suspense></main></>; }
