import { LoginForm } from "@/components/LoginForm";
import { TopBar } from "@/components/ui";
export const metadata = { title: "تسجيل الدخول" };
export default function Page() { return <><TopBar back="/" end={<span />} /><main className="space-y-5 px-4"><div><h1 className="text-3xl font-bold">سجّل عشان تحفظ</h1><p className="mt-1 text-soft">بدون كلمة مرور. التصفح ما يحتاج حساب.</p></div><LoginForm /></main></>; }
