import type { Metadata, Viewport } from "next";
import "@fontsource-variable/readex-pro";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";

export const metadata: Metadata = {
  title: { default: "لا ترمها", template: "%s | لا ترمها" },
  description: "حوّل الشي اللي بترميه إلى شي مفيد، بخطوات مرسومة وقياسات واضحة.",
  openGraph: { siteName: "لا ترمها", locale: "ar_SA", type: "website", images: [{ url: "/icon-512.png", width: 512, height: 512, alt: "لا ترمها" }] },
  applicationName: "لا ترمها",
  appleWebApp: { capable: true, title: "لا ترمها", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff", viewportFit: "cover" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar-SA" dir="rtl">
      <body>
        <div className="mx-auto min-h-dvh w-full max-w-xl">{children}</div>
        <RegisterSW />
      </body>
    </html>
  );
}
