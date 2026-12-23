import Link from "next/link";
import { TopBar } from "@/components/ui";
export const metadata = { title: "بدون شبكة" };
export default function Page() { return <><TopBar /><main className="space-y-4 px-4"><h1 className="text-2xl font-bold">ما فيه شبكة</h1><p className="text-lg text-soft">هذي الصفحة ما فتحتها قبل. الأفكار اللي فتحتها محفوظة وتشتغل.</p><Link href="/" className="btn-main w-full">رجوع للبداية</Link></main></>; }
