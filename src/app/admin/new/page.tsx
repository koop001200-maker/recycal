import { AdminForm } from "@/components/AdminForm";
import { adminDb } from "@/lib/server/supabase";
import type { Material } from "@/lib/types";
export default async function Page() {
  const db = await adminDb();
  if (!db) return null;
  const { data } = await db.from("items").select("slug, name, material").order("position");
  return <><h1 className="text-2xl font-bold">فكرة جديدة</h1>{data?.length ? <AdminForm items={data as { slug: string; name: string; material: Material[] }[]} /> : <p>أضف الأغراض أولًا بتشغيل seed.sql.</p>}</>;
}
