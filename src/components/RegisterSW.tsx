"use client";
import { useEffect } from "react";
export function RegisterSW() {
  useEffect(() => { if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {}); }, []);
  return null;
}
/** يطلب من عامل الخدمة حفظ صفحات للاستخدام بدون شبكة */
export function KeepOffline({ paths }: { paths: string[] }) {
  const key = paths.join("|");
  useEffect(() => { navigator.serviceWorker?.ready.then((r) => r.active?.postMessage({ type: "keep", paths: key.split("|") })).catch(() => {}); }, [key]);
  return null;
}
