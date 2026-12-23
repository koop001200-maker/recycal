import { Suggested } from "@/components/Suggested";
export const metadata = { title: "فكرة مقترحة", robots: { index: false } };
export default async function Page({ params }: { params: Promise<{ id: string }> }) { return <Suggested id={(await params).id} />; }
