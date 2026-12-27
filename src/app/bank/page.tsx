import { BankView } from "@/components/BankView";
import { TopBar } from "@/components/ui";
export const metadata = { title: "بنك الأفكار" };
export default function Page() {
  return <><TopBar back="/" /><main><h1 className="px-4 pb-2 text-3xl font-bold">بنك الأفكار</h1><BankView /></main></>;
}
