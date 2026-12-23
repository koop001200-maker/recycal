import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "لا ترمها", short_name: "لا ترمها", description: "حوّل الشي اللي بترميه إلى شي مفيد بخطوات مرسومة.",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", lang: "ar-SA", dir: "rtl", background_color: "#fbfbfc", theme_color: "#ffffff",
    icons: [{ src: "/icon-192.png", sizes: "192x192", type: "image/png" }, { src: "/icon-512.png", sizes: "512x512", type: "image/png" }, { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" }],
  };
}
