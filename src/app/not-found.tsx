import Link from "next/link";
import { TopBar } from "@/components/ui";
export default function NotFound() { return <><TopBar /><main className="space-y-4 px-4"><h1 className="text-2xl font-bold">الصفحة مو موجودة</h1><p className="text-lg text-soft">يمكن الفكرة انشالت أو الرابط ناقص.</p><Link href="/" className="btn-main w-full">رجوع للبداية</Link></main></>; }
