import { currentUserId, serviceDb } from "@/lib/server/supabase";

/** حذف الحساب: الصور أولًا، ثم المستخدم. المحفوظات والإنجازات تنحذف معه (on delete cascade). */
export async function DELETE() {
  const uid = await currentUserId();
  if (!uid) return Response.json({ error: "login" }, { status: 401 });
  const db = serviceDb();
  if (!db) return Response.json({ error: "off" }, { status: 503 });
  const photos = db.storage.from("results");
  const { data, error } = await photos.list(uid, { limit: 1000 });
  if (error) return Response.json({ error: "failed" }, { status: 502 });
  if (data.length && (await photos.remove(data.map((f) => `${uid}/${f.name}`))).error) return Response.json({ error: "failed" }, { status: 502 });
  const gone = await db.auth.admin.deleteUser(uid);
  return gone.error ? Response.json({ error: "failed" }, { status: 502 }) : Response.json({ ok: true });
}
