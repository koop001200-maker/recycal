import type { Idea } from "@/lib/types";
import { C, arrow, box, cut, dim, ell, fold, holes, icon, lab, mark, obj, poly, rim, type El, type P } from "@/lib/scene";

type O = Parameters<typeof obj>[4];
const B = (els: El[] = [], o: O = {}) => obj("bottle", 180, 270, 13.4, o, els);
const base = { item: "water-300ml", material: "plastic", status: "draft", origin: "library" } as const;
const topClip = box(-5, 10, 5, 19);
const pinCols = [C.coral, C.yellow, C.lilac, C.leaf, C.water, "#E07A2C"];
const pin = (x: number, y: number, s: number, i: number): El =>
  obj("bottle", x, y, s, {}, [poly(box(-2.9, 0.4, 2.9, 3), { fill: C.sand }), poly(box(-3, 6, 3, 9.2), { fill: pinCols[i] }), { t: "lab", p: [0, 7.6], text: String(i + 1), size: Math.max(12, s * 1.6) }]);
const polar = (r: number, a: number): P => [180 + r * Math.cos((a * Math.PI) / 180), 148 + r * Math.sin((a * Math.PI) / 180)];
const slits = [-90, -18, 54, 126, 198];
const petals = (fill: string, r = 118): El[] => slits.map((a) => {
  const q: P[] = [polar(34, a + 8), polar(r * 0.8, a + 9), polar(r, a + 24), polar(r, a + 48), polar(r * 0.8, a + 63), polar(34, a + 64)];
  return poly(q, { fill, stroke: C.plasticLine, sw: 2.2, smooth: true });
});
const buried = (els: El[] = []): El[] => [
  poly([[0, 170], [360, 170], [360, 290], [0, 290]], { fill: C.soil }), icon("plant", 108, 146, 1.6),
  obj("bottle", 236, 34.2, 12.6, { rot: 180, clip: box(-5, 2, 5, 19) }, [rim([-3, 2], [3, 2], { flat: 0.1 }), ...els])];

export const IDEAS_300: Idea[] = [
  {
    ...base, slug: "300-funnel", title: "قمع تعبئة", benefit: "تعبّي الرمل أو التربة أو الخرز في علب ضيقة بدون ما ينكب شي. مو للأكل ولا الشرب.",
    minutes: 5, difficulty: "easy", tools: ["scissors", "tape"], extras: ["قلم"], tags: ["kitchen", "garden"], storage: false,
    search: { ar: "قمع من قارورة ماء", en: "plastic bottle funnel diy" }, notes: ["في المطبخ خلّه للأشياء اللي ما تنوكل، مثل تعبئة رمل المزهريات."],
    steps: [
      { text: "اغسل العلبة ونشّفها، وشيل الملصق.", scene: [B(), icon("bubble", 96, 150, 1.5), icon("drop", 100, 210, 1.2), icon("drop", 268, 190, 1.2)] },
      { text: "ارسم خط يلف العلبة على بعد 8 سم من أعلى الغطا.", measure: "8 سم من أعلى الغطا", scene: [B([mark([[-3, 10], [3, 10]]), dim([-5, 10], [-5, 18], -1)]), icon("marker", 250, 136)] },
      { text: "قص على الخط بالمقص، وخذ الجزء العلوي.", sharp: true, scene: [B([cut([[-3, 10], [3, 10]])]), icon("scissors", 252, 136, 1.3), arrow([110, 120], [110, 60])] },
      { text: "لف شريط لاصق على الحافة المقصوصة.", scene: [obj("bottle", 180, 330, 16, { clip: topClip }, [rim([-3, 10], [3, 10], { tape: true, fill: "none", flat: 0.12 })]), icon("tape", 290, 190, 1.2), arrow([272, 184], [256, 176], [240, 174])] },
      { text: "فك الغطا واقلب القطعة، وحط العنق في العلبة اللي تبي تعبيها وصب.", scene: [
        obj("jar", 180, 284, 11, { noLid: true }, [poly(box(-3.6, 0.5, 3.6, 4), { fill: C.sand })]),
        obj("bottle", 180, -52, 12.6, { rot: 180, clip: topClip, noCap: true }, [rim([-3, 10], [3, 10], { tape: true, fill: C.sand, flat: 0.12 })]), arrow([262, 30], [236, 22], [206, 56])] },
    ],
    result: [obj("jar", 180, 284, 11, { noLid: true }, [poly(box(-3.6, 0.5, 3.6, 4), { fill: C.sand })]),
      obj("bottle", 180, -52, 12.6, { rot: 180, clip: topClip, noCap: true }, [rim([-3, 10], [3, 10], { tape: true, fill: C.sand, flat: 0.12 })])],
  },
  {
    ...base, slug: "300-bowling", title: "بولينج البيت", benefit: "لعبة حركة للأطفال داخل البيت من 6 علب، وبدون أي قص.",
    minutes: 15, difficulty: "easy", tools: ["tape", "colors"], extras: ["6 علب ماء صغيرة", "رمل", "كورة خفيفة"], tags: ["kids"], storage: false,
    search: { ar: "لعبة بولينج من علب ماء", en: "water bottle bowling kids" }, notes: ["ما تناسب أقل من 3 سنوات لأن الأغطية صغيرة وممكن تنبلع."],
    steps: [
      { text: "جمّع 6 علب، فضّها ونشّفها من جوّا.", scene: [0, 1, 2, 3, 4, 5].map((i) => obj("bottle", 45 + i * 54, 240, 8.2)) },
      { text: "عبّ رمل في كل علبة لين ارتفاع 3 سم، عشان ما تطيح من أول هوا.", measure: "رمل بارتفاع 3 سم", scene: [
        B([poly(box(-2.9, 0.4, 2.9, 3), { fill: C.sand }), dim([-5, 0], [-5, 3], -1)], { noCap: true }), arrow([236, 26], [206, 12], [184, 44])] },
      { text: "سكّر الغطا بقوة، ولف عليه شريط لاصق عشان ما ينفتح.", scene: [
        B([poly(box(-2.9, 0.4, 2.9, 3), { fill: C.sand }), poly(box(-1.75, 15.7, 1.75, 17.6), { fill: C.tape, stroke: "#C9A443", sw: 1.5 })]), icon("tape", 278, 60, 1.3), arrow([258, 58], [214, 48])] },
      { text: "لوّن حزام على كل علبة، واكتب الأرقام من 1 إلى 6.", scene: [0, 1, 2, 3, 4, 5].map((i) => pin(45 + i * 54, 250, 8.2, i)) },
      { text: "رصّ العلب مثلث: 3 ورا و2 بالنص و1 قدام، وبين كل علبة واللي جنبها 10 سم.", measure: "10 سم بين العلب", scene: [
        obj("card", 180, 270, 6.4, { w: 0.01, h: 0.01 }, [
          ...([[-16, 33], [0, 33], [16, 33], [-8, 19], [8, 19], [0, 5]] as P[]).flatMap((p, i): El[] => [ell(p, 3, 3, { fill: pinCols[i], stroke: C.ink }), { t: "lab", p, text: String(i + 1), size: 14 }]),
          dim([-13, 33], [-3, 33], 1), dim([3, 33], [13, 33], 1), dim([-5, 19], [5, 19], 1)]), lab([180, 12], "من فوق", 13)] },
      { text: "وقّف على بعد 200 سم ودحرج الكورة.", measure: "200 سم من العلب", scene: [
        pin(250, 190, 6.4, 0), pin(290, 190, 6.4, 1), pin(330, 190, 6.4, 2), pin(270, 206, 6.8, 3), pin(312, 206, 6.8, 4), pin(290, 224, 7.2, 5),
        icon("ball", 46, 206, 1.5), arrow([76, 206], [180, 206]), dim([46, 244], [262, 244], 1, "200 سم")] },
    ],
    result: [pin(110, 214, 9.4, 0), pin(180, 214, 9.4, 1), pin(250, 214, 9.4, 2), pin(145, 238, 10, 3), pin(215, 238, 10, 4), pin(180, 266, 10.6, 5), icon("ball", 300, 246, 1.9)],
  },
  {
    ...base, slug: "300-drip", title: "ريّ بطيء وأنت مسافر", benefit: "توصّل الماء للجذور شوي شوي، وتنفع يومين الويكند.",
    minutes: 8, difficulty: "medium", tools: ["scissors"], extras: ["مسمار رفيع", "قلم"], tags: ["garden"], storage: false,
    search: { ar: "ري بالتنقيط من قارورة ماء", en: "plastic bottle drip irrigation" }, notes: ["جرّبها يوم قبل السفر: إذا خلص الماء بسرعة، استخدم غطا بثقب واحد."],
    steps: [
      { text: "اثقب الغطا ثقبين بالمسمار، بينهم 1 سم.", measure: "1 سم بين الثقبين", sharp: true, scene: [
        ell([180, 156], 96, 96, { fill: C.cap, stroke: C.ink, sw: 3 }), ell([180, 156], 80, 80, { fill: "#4C8AC8" }),
        obj("card", 180, 156, 60, { w: 0.01, h: 0.01 }, [holes([[-0.5, 0], [0.5, 0]], 7), dim([-0.5, -0.4], [0.5, -0.4], 1)]), icon("nail", 214, 118, 1.1, 24), lab([180, 276], "الغطا من فوق", 13)] },
      { text: "سكّر الغطا، وارسم خط يلف العلبة على ارتفاع 2 سم من القاعدة.", measure: "2 سم من القاعدة", scene: [B([mark([[-3, 2], [3, 2]]), dim([-5, 0], [-5, 2], -1)]), icon("marker", 252, 243)] },
      { text: "قص القاعدة على الخط بالمقص. هذي الفتحة بتعبّي منها الماء.", sharp: true, scene: [B([cut([[-3, 2], [3, 2]])]), icon("scissors", 254, 243, 1.3)] },
      { text: "احفر جنب النبتة، واقلب العلبة واغرزها 7 سم في التربة.", measure: "7 سم داخل التربة", scene: [...buried([dim([4.6, 18], [4.6, 11.0], -1, "7 سم")]), arrow([298, 40], [298, 92])] },
      { text: "عبّها ماء عادي من فوق، وشوف التربة حولها: لازم تترطب شوي شوي.", scene: [
        ...buried([poly([[-2.9, 5], [2.9, 5], [2.9, 11.6], [1.4, 14.5], [-1.4, 14.5], [-2.9, 11.6]], { fill: C.water, op: 0.8 })]), arrow([290, 22], [270, 10], [242, 44]), icon("drop", 218, 276, 0.7), icon("drop", 254, 276, 0.7)] },
    ],
    result: buried([poly([[-2.9, 5], [2.9, 5], [2.9, 11.6], [1.4, 14.5], [-1.4, 14.5], [-2.9, 11.6]], { fill: C.water, op: 0.8 })]),
  },
  {
    ...base, slug: "300-flower", title: "وردة جدار", benefit: "قاعدة العلبة شكلها وردة جاهزة. سوّ منها 3 أو 5 وزيّن زاوية فاضية.",
    minutes: 20, difficulty: "medium", tools: ["scissors", "colors", "tape"], extras: ["قلم"], tags: ["decor"], storage: false,
    search: { ar: "ورد من علب ماء بلاستيك", en: "plastic bottle flower wall decor" },
    steps: [
      { text: "اغسل العلبة ونشّفها، وارسم خط على ارتفاع 4 سم من القاعدة.", measure: "4 سم من القاعدة", scene: [B([mark([[-3, 4], [3, 4]]), dim([-5, 0], [-5, 4], -1)]), icon("marker", 252, 216)] },
      { text: "قص على الخط بالمقص، وخذ القاعدة.", sharp: true, scene: [B([cut([[-3, 4], [3, 4]])]), icon("scissors", 254, 216, 1.3), arrow([112, 220], [112, 262])] },
      { text: "قص 5 شقوق من الحافة لتحت، طول كل شق 3 سم، ووقّف قبل القاعدة بـ 1 سم.", measure: "طول الشق 3 سم، ويبقى 1 سم", sharp: true, scene: [
        obj("bottle", 180, 236, 34, { clip: box(-4, -1, 4, 4) }, [rim([-3, 4], [3, 4], { flat: 0.08 }), cut([[-2.75, 3.9], [-2.75, 1]]), cut([[0, 3.75], [0, 1]]), cut([[2.75, 3.9], [2.75, 1]]), dim([-3.35, 1], [-3.35, 4], -1), dim([3.35, 0], [3.35, 1], 1)]), icon("scissors", 180, 52, 1.2, 90), lab([180, 274], "3 شقوق من قدام و2 من ورا", 14)] },
      { text: "اطوِ الـ 5 قطع لبرّا من عند القاعدة عشان تصير بتلات.", scene: [
        ...petals(C.plastic), ell([180, 148], 36, 36, { fill: "#D3ECF6", stroke: C.plasticLine }), ...slits.map((a) => fold([polar(37, a + 6), polar(37, a + 66)])),
        ...slits.map((a) => arrow(polar(52, a + 36), polar(92, a + 36)))] },
      { text: "لوّن البتلات بلون والنص بلون ثاني، وخلها تنشف.", scene: [...petals(C.coral), ell([180, 148], 36, 36, { fill: C.yellow, stroke: "#D08A12" }), icon("brush", 316, 52, 1.4, -35)] },
      { text: "الصق الوردة على الجدار بشريط لاصق من ورا، وكرّرها بألوان ثانية.", scene: [icon("flower", 180, 150, 2.6), icon("flower", 82, 96, 1.9, 20, C.lilac), icon("flower", 284, 210, 1.9, 10, C.water), icon("tape", 296, 66, 1.2)] },
    ],
    result: [icon("flower", 180, 150, 2.9), icon("flower", 78, 92, 2.1, 20, C.lilac), icon("flower", 288, 212, 2.1, 10, C.water), icon("flower", 78, 222, 1.5, 0, C.yellow), icon("flower", 282, 74, 1.5, 30, C.coral)],
  },
];
