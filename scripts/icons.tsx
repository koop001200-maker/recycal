/** أيقونات التطبيق: npx tsx scripts/icons.tsx */
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { Scene } from "../src/components/Scene";
import { cut, obj } from "../src/lib/scene";
const art = renderToStaticMarkup(<Scene title="لا ترمها" scene={[obj("jug", 180, 282, 8.4, {}, [cut([[-12, 15], [12, 15]])])]} />).replace("<svg", '<svg x="0" y="0" width="100%" height="100%"');
const icon = (size: number, pad: number, r: number) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="${size}" height="${size}"><rect width="512" height="512" rx="${r}" fill="#FFC233"/><svg x="${pad}" y="${pad}" width="${512 - pad * 2}" height="${512 - pad * 2}">${art}</svg></svg>`)).png();
Promise.all([icon(192, 30, 110).toFile("public/icon-192.png"), icon(512, 30, 110).toFile("public/icon-512.png"), icon(512, 92, 0).toFile("public/icon-maskable.png"), icon(180, 40, 0).toFile("public/apple-touch-icon.png")]);
