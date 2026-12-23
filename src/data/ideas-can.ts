import type { Idea } from "@/lib/types";
import { C, arrow, box, cut, dim, ell, holes, icon, lab, obj, poly, type El, type P } from "@/lib/scene";

const base = { item: "can-jar", status: "draft", origin: "library" } as const;
type O = Parameters<typeof obj>[4];
const tapeEdge: El = ell([0, 10.6], 3.75, 0.65, { fill: "#8E96A3", stroke: C.tape, sw: 9 });
const CAN = (els: El[] = [], o: O = {}) => obj("can", 180, 266, 17.5, o, els);
const JAR = (els: El[] = [], o: O = {}, y = 270) => obj("jar", 180, y, 16.5, o, els);
const ropeBand = (h0: number, h1: number, r = 3.95): El[] => Array.from({ length: Math.round((h1 - h0) / 0.5) }, (_, i): El => {
  const h = h0 + 0.25 + i * 0.5;
  return poly([[-r, h], [-r / 2, h - 0.35], [0, h - 0.45], [r / 2, h - 0.35], [r, h]], { open: true, stroke: i % 2 ? "#B5884A" : C.rope, sw: 7.6 });
});
const pens: El[] = [icon("pencil", 146, 66, 1.25, -10), icon("pencil", 178, 58, 1.35, 2, C.coral), icon("brush", 214, 64, 1.5, 78, C.lilac)];
const neckRope = (cy: number): El[] => [0, 1, 2].map((i) => poly([[-3.5, 11.35 - i * 0.42], [0, 11.05 - i * 0.42], [3.5, 11.35 - i * 0.42]], { open: true, stroke: i % 2 ? "#B5884A" : C.rope, sw: 7 })) as El[];
const handle: El = poly([[-3.4, 11.2], [-4.6, 14.2], [0, 17.2], [4.6, 14.2], [3.4, 11.2]], { open: true, smooth: true, stroke: C.rope, sw: 7 });
const cushion = (fill: string): El[] => [poly([[-3.5, 12.9], ...Array.from({ length: 19 }, (_, i): P => [-3.7 * Math.cos((i * Math.PI) / 18), 13.6 + 3.1 * Math.sin((i * Math.PI) / 18)]), [3.5, 12.9]], { fill, stroke: "#7D67A8", sw: 2.4, smooth: false })];
const paint = poly([[-3.7, 0.2], [0, -0.35], [3.7, 0.2], [3.7, 9.9], [0, 9.3], [-3.7, 9.9]], { fill: C.coral, op: 0.9 });

export const IDEAS_CAN: Idea[] = [
  {
    ...base, slug: "can-pen-holder", material: "metal", title: "حامل أقلام بالحبل", benefit: "يلمّ الأقلام والفرش على المكتب وشكله مرتب.",
    minutes: 20, difficulty: "easy", tools: ["glue", "rope", "scissors", "tape"], extras: ["علبة معدنية", "300 سم من الحبل بسماكة نص سم"], tags: ["storage", "decor"], storage: true,
    search: { ar: "حامل أقلام من علبة معدنية وحبل", en: "tin can rope pen holder diy" },
    steps: [
      { text: "اغسل العلبة المعدنية ونشّفها، وغطِّ حافتها بشريط لاصق لأنها ممكن تجرح.", sharp: true, scene: [CAN([tapeEdge]), icon("tape", 296, 66, 1.3), arrow([276, 74], [264, 78], [250, 84]), icon("bubble", 74, 150, 1.4), icon("drop", 78, 206, 1.2)] },
      { text: "حط خط غراء يلف العلبة على ارتفاع 3 سم من القاعدة، وثبّت عليه بداية الحبل.", measure: "3 سم من القاعدة", scene: [CAN([tapeEdge, poly([[-3.75, 3], [0, 2.6], [3.75, 3]], { open: true, stroke: C.yellow, sw: 8 }), poly([[3.75, 3], [6, 2.4], [8.6, 3.4]], { open: true, stroke: C.rope, sw: 8 }), dim([-5, 0], [-5, 3], -1)]), icon("glue", 74, 130, 1.2)] },
      { text: "كمّل لف الحبل لفوق، ولصّق كل لفة، لين يصير عرض الحزام 5 سم.", measure: "حزام 5 سم", scene: [CAN([tapeEdge, ...ropeBand(3, 8), dim([-5, 3], [-5, 8], -1)]), arrow([276, 200], [306, 160], [276, 126])] },
      { text: "قص الحبل الزايد، والصق طرفه بالغراء من ورا.", scene: [CAN([tapeEdge, ...ropeBand(3, 8), poly([[3.9, 7.8], [6, 8.4], [8.6, 7.6]], { open: true, stroke: C.rope, sw: 8 }), cut([[4.8, 9.4], [4.8, 6.6]])]), icon("scissors", 268, 70, 1.2, 90), icon("glue", 74, 150, 1.2)] },
      { text: "خله ينشف ساعة، وبعدها حط أقلامك.", scene: [...pens, CAN([tapeEdge, ...ropeBand(3, 8)])] },
    ],
    result: [...pens, obj("can", 180, 280, 17, {}, [...ropeBand(3, 8)])],
  },
  {
    ...base, slug: "can-planter", material: "metal", title: "أصيص مكتب صغير", benefit: "أصيص ملوّن لصبّار أو نبتة ظل صغيرة على المكتب أو الشباك.",
    minutes: 25, difficulty: "medium", tools: ["colors", "tape"], extras: ["علبة معدنية", "مسمار", "مطرقة", "حصى", "تربة", "نبتة صغيرة", "صحن"], tags: ["garden", "decor"], storage: false,
    search: { ar: "أصيص من علبة معدنية", en: "tin can planter diy" },
    steps: [
      { text: "اغسل العلبة المعدنية ونشّفها، وغطِّ حافتها بشريط لاصق لأنها ممكن تجرح.", sharp: true, scene: [CAN([tapeEdge]), icon("tape", 296, 66, 1.3), arrow([276, 74], [264, 78], [250, 84]), icon("bubble", 74, 150, 1.4), icon("drop", 78, 206, 1.2)] },
      { text: "اقلبها، واثقب القاعدة 4 ثقوب بالمسمار والمطرقة، وبين كل ثقب واللي جنبه 3 سم.", measure: "3 سم بين الثقوب", sharp: true, scene: [
        ell([170, 150], 116, 116, { fill: C.metal, stroke: C.metalLine, sw: 3 }), ell([170, 150], 102, 102, { stroke: C.metalLine, sw: 1.6 }), obj("card", 170, 150, 31, { w: 0.01, h: 0.01 }, [holes([[-1.5, 1.5], [1.5, 1.5], [-1.5, -1.5], [1.5, -1.5]], 6), dim([-1.5, -2.05], [1.5, -2.05], 1)]), icon("nail", 217, 82, 1.1), icon("hammer", 316, 84, 1.3), lab([170, 280], "القاعدة من تحت", 13)] },
      { text: "لوّن العلبة من برّا بس، وخلها تنشف.", scene: [CAN([paint, tapeEdge]), icon("brush", 284, 160, 1.6, 10)] },
      { text: "حط حصى بارتفاع 2 سم، وفوقه تربة لين 9 سم.", measure: "حصى 2 سم، وتربة لين 9 سم", scene: [
        obj("can", 180, 266, 17.5, { fill: "#EDEFF3" }, [poly([[-3.6, 2], [3.6, 2], [3.6, 9], [-3.6, 9]], { fill: C.soil }), poly([[-3.6, 0], [0, -0.45], [3.6, 0], [3.6, 2], [-3.6, 2]], { fill: "#A9ABB3" }), ...([[-2.8, 0.8], [-1.6, 1.3], [-0.4, 0.6], [0.9, 1.3], [2, 0.7], [3, 1.3]] as P[]).map((p) => ell(p, 0.5, 0.38, { fill: "#D3D5DB", stroke: "#83868F", sw: 1.4 })), dim([-5, 0], [-5, 2], -1), dim([5, 0], [5, 9], 1), tapeEdge]), lab([180, 24], "العلبة من جوّا", 13)] },
      { text: "ازرع النبتة، وحط العلبة على صحن، وارويها شوي.", scene: [ell([180, 268], 104, 13, { fill: "#E7E3DA", stroke: "#A8A296" }), obj("can", 180, 260, 14.5, {}, [paint]), icon("plant", 180, 86, 1.7), icon("drop", 276, 70), icon("drop", 294, 96)] },
    ],
    result: [ell([180, 268], 104, 13, { fill: "#E7E3DA", stroke: "#A8A296" }), obj("can", 180, 260, 14.5, {}, [paint]), icon("plant", 180, 82, 1.9)],
  },
  {
    ...base, slug: "jar-lantern", material: "glass", title: "فانوس LED", benefit: "إضاءة هادية للجلسة أو البلكونة، بدون نار ولا شمع.",
    minutes: 12, difficulty: "easy", tools: ["rope", "scissors"], extras: ["برطمان زجاجي", "لمبة LED تشتغل ببطارية"], tags: ["decor"], storage: false,
    search: { ar: "فانوس من برطمان زجاجي", en: "mason jar led lantern diy" }, notes: ["استخدم لمبة LED فقط، ولا تحط شمعة داخل البرطمان.", "لا تعلّقه فوق مكان جلوس أو نوم."],
    steps: [
      { text: "اغسل البرطمان وشيل الملصق والغطا، ونشّفه زين.", scene: [JAR([], { noLid: true }), poly(box(270, 60, 340, 78), { fill: C.coral, stroke: "#C4603F" }), arrow([214, 56], [240, 34], [280, 50]), icon("bubble", 74, 150, 1.4), icon("drop", 78, 206, 1.2)] },
      { text: "قص حبلين: واحد 90 سم للعنق، وواحد 40 سم للمقبض.", measure: "حبل 90 سم وحبل 40 سم", scene: [
        poly([[34, 90], [316, 90]], { open: true, stroke: C.rope, sw: 10 }), dim([34, 108], [316, 108], 1, "90 سم"), poly([[34, 200], [159, 200]], { open: true, stroke: C.rope, sw: 10 }), dim([34, 218], [159, 218], 1, "40 سم"), cut([[316, 64], [316, 116]]), cut([[159, 174], [159, 226]]), icon("scissors", 306, 42, 1.1, 90), icon("scissors", 206, 200, 1.1)] },
      { text: "لف الحبل الطويل 3 لفات حول العنق واربطه بقوة.", measure: "3 لفات", scene: [JAR([...neckRope(0)], { noLid: true }), arrow([256, 70], [290, 96], [252, 112])] },
      { text: "اربط طرفي الحبل القصير في لفات العنق من الجهتين عشان يصير مقبض.", scene: [obj("jar", 180, 284, 14.5, { noLid: true }, [handle, ...neckRope(0), ell([-3.5, 11.1], 0.55, 0.55, { fill: C.rope, stroke: "#8C6630" }), ell([3.5, 11.1], 0.55, 0.55, { fill: C.rope, stroke: "#8C6630" })]), arrow([300, 60], [288, 100], [248, 120]), arrow([60, 60], [72, 100], [112, 120])] },
      { text: "شغّل لمبة الـ LED ونزّلها داخل البرطمان.", scene: [obj("jar", 180, 284, 14.5, { noLid: true, fill: "#FFF1C4" }, [handle, ...neckRope(0)]), icon("led", 180, 256, 1.7), arrow([296, 40], [262, 60], [204, 104])] },
    ],
    result: [obj("jar", 180, 284, 14.5, { noLid: true, fill: "#FFF1C4" }, [handle, ...neckRope(0)]), icon("led", 180, 256, 1.7)],
  },
  {
    ...base, slug: "jar-sewing-kit", material: "glass", title: "علبة خياطة بوسادة دبابيس", benefit: "الخيوط والأزرار جوّا، والدبابيس على الغطا. كل شي في مكان واحد.",
    minutes: 25, difficulty: "medium", tools: ["scissors", "glue"], extras: ["برطمان زجاجي بغطا", "قطعة قماش", "قطن", "قلم"], tags: ["storage"], storage: true,
    search: { ar: "علبة خياطة من برطمان زجاجي", en: "mason jar sewing kit pincushion" },
    steps: [
      { text: "اغسل البرطمان وغطاه، ونشّفهم زين.", scene: [JAR(), icon("bubble", 74, 150, 1.4), icon("drop", 78, 206, 1.2), icon("drop", 286, 180, 1.2)] },
      { text: "ارسم على القماش دائرة قطرها 14 سم وقصها.", measure: "دائرة قطرها 14 سم", scene: [
        poly(box(48, 26, 312, 270), { fill: C.lilac, stroke: "#7D67A8" }), obj("card", 180, 142, 15, { w: 0.01, h: 0.01 }, [cut(Array.from({ length: 36 }, (_, i): P => [7 * Math.cos((i * Math.PI) / 18), 7 * Math.sin((i * Math.PI) / 18)]), true), dim([-7, 0], [7, 0], 1)]), icon("scissors", 300, 66, 1.2)] },
      { text: "حط كورة قطن قطرها 6 سم على وجه الغطا، وغطّها بالقماش.", measure: "كورة قطن 6 سم", scene: [
        obj("jar", 180, 500, 22, { clip: box(-5, 11.4, 5, 14) }), ell([180, 170], 66, 46, { fill: "#fff", stroke: "#B9BEC8" }), dim([114, 176], [246, 176], 1, "6 سم"), poly([[70, 92], [120, 50], [180, 38], [240, 50], [290, 92], [240, 84], [180, 78], [120, 84]], { fill: C.lilac, stroke: "#7D67A8", smooth: true }), arrow([318, 90], [318, 160]), arrow([42, 90], [42, 160])] },
      { text: "شد القماش والصق أطرافه بالغراء على جوانب الغطا، وخله ينشف.", scene: [
        obj("jar", 180, 420, 22, { clip: box(-5, 11.4, 5, 14) }, [...cushion(C.lilac), poly([[-3.55, 12.4], [3.55, 12.4]], { open: true, stroke: C.yellow, sw: 9 })]), icon("glue", 304, 176, 1.3), arrow([284, 160], [272, 150], [262, 148])] },
      { text: "حط الخيوط والأزرار جوّا، واغرز الدبابيس في الوسادة.", scene: [
        JAR([...cushion(C.lilac)], {}, 284), icon("spool", 154, 256, 1), icon("spool", 200, 254, 1, 0, C.coral), icon("spool", 178, 212, 1, 0, C.yellow), icon("button", 212, 210), icon("button", 146, 214, 1, 0, C.leaf),
        ...([[160, 26, C.coral], [182, 16, C.yellow], [206, 28, C.water]] as [number, number, string][]).flatMap(([x, y, c]): El[] => [poly([[x, y], [x, y + 18]], { open: true, stroke: C.ink, sw: 2 }), ell([x, y], 5, 5, { fill: c, stroke: C.ink, sw: 1.5 })])] },
    ],
    result: [
      JAR([...cushion(C.lilac)], {}, 284), icon("spool", 154, 256, 1), icon("spool", 200, 254, 1, 0, C.coral), icon("spool", 178, 212, 1, 0, C.yellow), icon("button", 212, 210), icon("button", 146, 214, 1, 0, C.leaf),
      ...([[160, 26, C.coral], [182, 16, C.yellow], [206, 28, C.water]] as [number, number, string][]).flatMap(([x, y, c]): El[] => [poly([[x, y], [x, y + 18]], { open: true, stroke: C.ink, sw: 2 }), ell([x, y], 5, 5, { fill: c, stroke: C.ink, sw: 1.5 })])],
  },
];
