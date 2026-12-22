import type { Item } from "@/lib/types";
import { obj } from "@/lib/scene";

export const ITEMS: Item[] = [
  {
    slug: "water-5l", name: "علبة ماء كبيرة 5 لتر", material: ["plastic"], size: "تقريبًا 32 × 16 سم", tint: "#DCEBFA", position: 1,
    aliases: ["علبة ماء كبيرة", "علبة ماء 5 لتر", "قارورة كبيرة", "قارورة ماء كبيرة", "علبة مويه كبيرة", "قاروره 5 لتر", "جالون", "قالون", "جالون ماء", "دبة ماء", "دبه", "5 لتر", "5l", "gallon", "jug", "large water bottle", "5 liter bottle"],
    scene: [obj("jug", 180, 276, 8)],
  },
  {
    slug: "pizza-box", name: "كرتون بيتزا", material: ["cardboard"], size: "تقريبًا 33 × 33 سم", tint: "#FFE3CF", position: 2,
    aliases: ["كرتون بيتزا", "علبة بيتزا", "كرتونة بيتزا", "صندوق بيتزا", "بيتزا", "pizza box", "pizza"],
    scene: [obj("pizzaClosed", 180, 215, 9.2)],
  },
  {
    slug: "water-300ml", name: "علبة ماء صغيرة 300 مل", material: ["plastic"], size: "تقريبًا 18 × 6 سم", tint: "#D6F0EE", position: 3,
    aliases: ["علبة ماء صغيرة", "قارورة ماء صغيرة", "قارورة صغيرة", "علبة مويه صغيرة", "300 مل", "330 مل", "small water bottle", "small plastic bottle"],
    scene: [obj("bottle", 180, 276, 14)],
  },
  {
    slug: "bread-bag", name: "كيس خبز", material: ["film"], size: "تقريبًا 38 × 24 سم", tint: "#FFF0C2", position: 4,
    aliases: ["كيس خبز", "كيس توست", "كيس صامولي", "كيس الخبز", "كيس بلاستيك", "كيس نايلون", "كيس", "bread bag", "plastic bag"],
    scene: [obj("bag", 180, 276, 6.7)],
  },
  {
    slug: "can-jar", name: "علبة معدنية أو برطمان", material: ["metal", "glass"], size: "العلبة 11 × 7.5 سم، البرطمان 13 × 8 سم", tint: "#E6E1F5", position: 5,
    aliases: ["علبة معدنية", "علبة معدن", "علبة تونة", "علبة فول", "علبة صلصة", "علبة حليب", "قوطي", "برطمان", "برطمان زجاجي", "مرطبان", "قزازة", "علبة زجاج", "tin can", "can", "jar", "glass jar"],
    scene: [obj("can", 110, 262, 16), obj("jar", 247, 262, 15.4)],
  },
];
