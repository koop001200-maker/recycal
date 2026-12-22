import type { Idea, Step } from "@/lib/types";
import { C, arrow, box, cut, dim, ell, fold, icon, lab, obj, poly, type El, type P } from "@/lib/scene";

const base = { item: "bread-bag", material: "film", status: "draft", origin: "library" } as const;
type O = Parameters<typeof obj>[4];
const BAG = (els: El[] = [], o: O = {}) => obj("bag", 180, 270, 6.3, o, els);
const shake: Step = {
  text: "اقلب الكيس فوق الزبالة ونفّض الفتات لين يصير نظيف وجاف.",
  scene: [obj("bag", 180, 22, 5.4, { rot: 180 }), ...([[140, 240], [160, 256], [184, 244], [206, 258], [224, 240], [176, 270]] as P[]).map((p) => ell(p, 4, 3, { fill: "#D49A53" })), arrow([72, 70], [52, 110], [72, 150]), arrow([288, 70], [308, 110], [288, 150])],
};
const bowl = (cuff: boolean, els: El[] = []): El[] => [
  poly([[92, 120], [268, 120], [250, 220], [226, 262], [134, 262], [110, 220]], { fill: "#E9EDF3", stroke: "#8D97A8", sw: 2.4 }),
  ell([180, 120], 88, 15, { fill: "#F1E6CD", stroke: C.filmLine }), ...els,
  ...(cuff ? [poly([[88, 121], [104, 131], [140, 138], [180, 140], [220, 138], [256, 131], [272, 121], [266, 176], [240, 184], [210, 180], [180, 187], [150, 180], [120, 184], [94, 176]], { fill: C.film, stroke: C.filmLine, sw: 2.4 }), poly([[90, 140], [104, 150], [140, 157], [180, 159], [220, 157], [256, 150], [270, 140], [268, 158], [254, 168], [220, 174], [180, 176], [140, 174], [106, 168], [92, 158]], { fill: "#F0A24B", op: 0.85 })] : [])];
const pillow = (cx: number, cy: number, k: number, knot = true): El[] => [
  poly([[cx - 60 * k, cy + 50 * k], [cx - 70 * k, cy], [cx - 52 * k, cy - 46 * k], [cx - 8 * k, cy - 62 * k], [cx + 8 * k, cy - 62 * k], [cx + 52 * k, cy - 46 * k], [cx + 70 * k, cy], [cx + 60 * k, cy + 50 * k], [cx, cy + 58 * k]], { fill: C.film, stroke: C.filmLine, sw: 2.4, smooth: true }),
  poly([[cx - 69 * k, cy - 6 * k], [cx, cy + 4 * k], [cx + 69 * k, cy - 6 * k], [cx + 66 * k, cy + 24 * k], [cx, cy + 34 * k], [cx - 66 * k, cy + 24 * k]], { fill: "#F0A24B", op: 0.85 }),
  poly([[cx - 44 * k, cy - 28 * k], [cx - 26 * k, cy - 42 * k]], { open: true, stroke: "#fff", sw: 5 }),
  ...(knot ? [poly([[cx - 5 * k, cy - 62 * k], [cx - 18 * k, cy - 92 * k], [cx, cy - 84 * k], [cx + 18 * k, cy - 92 * k], [cx + 5 * k, cy - 62 * k]], { fill: C.film, stroke: C.filmLine }), ell([cx, cy - 63 * k], 10 * k, 7 * k, { fill: C.film, stroke: C.filmLine, sw: 2.4 })] : [])];
const ring = (cx: number, cy: number, rx: number, ry: number, color: string): El => ell([cx, cy], rx, ry, { stroke: color, sw: 9 });
const strandC = [C.filmLine, "#F0A24B", "#E8D9B4"];
const braid = (x: number, y0: number, n: number, step: number): El[] => Array.from({ length: n }, (_, i): El[] => {
  const y = y0 + i * step, L = i % 2 === 0;
  return [poly([[x + (L ? -15 : 15), y], [x + (L ? 12 : -12), y + step * 1.35]], { open: true, stroke: "#9C7A3C", sw: 17 }), poly([[x + (L ? -15 : 15), y], [x + (L ? 12 : -12), y + step * 1.35]], { open: true, stroke: strandC[i % 3], sw: 13 })];
}).flat();
/* البيت المحمي: 5.6 بكسل لكل سم، حافة الأصيص عند y=212 */
const potBase = (els: El[] = []) => obj("pot", 180, 278, 6, {}, els);
const sticks = (): El[] => [[-5, 20], [0, 20], [5, 20]].map(([x, h]) => poly([[180 + x * 6, 278 - 66 - h * 6], [180 + x * 6, 278 - 62]], { open: true, stroke: C.wood, sw: 5 }));
const cover = (): El => poly([[136, 238], [134, 150], [140, 96], [152, 78], [180, 74], [208, 78], [220, 96], [226, 150], [224, 238]], { fill: C.film, stroke: C.filmLine, sw: 2.4, op: 0.72 });
const tieRope = (): El => poly([[139, 230], [160, 234], [180, 235], [200, 234], [221, 230]], { open: true, stroke: C.rope, sw: 7 });

export const IDEAS_BAG: Idea[] = [
  {
    ...base, slug: "bag-scraps", title: "كيس قشور للمطبخ", benefit: "تقشّر وتقطّع وكل البقايا في مكان واحد جنبك، وترميها مرة وحدة.",
    minutes: 3, difficulty: "easy", tools: [], extras: ["وعاء عميق"], tags: ["kitchen"], storage: false,
    search: { ar: "إعادة استخدام كيس الخبز في المطبخ", en: "reuse bread bag kitchen scraps" }, notes: ["للقشور والبقايا اللي بترميها، مو لحفظ الأكل."],
    steps: [
      shake,
      { text: "حط الكيس داخل وعاء عميق، وفتحته لفوق.", scene: [poly([[116, 128], [104, 70], [126, 56], [152, 66], [180, 54], [208, 66], [234, 56], [256, 70], [244, 128]], { fill: C.film, stroke: C.filmLine, sw: 2.4 }), ...bowl(false), arrow([180, 14], [180, 98])] },
      { text: "اثنِ حافة الكيس 8 سم لبرّا فوق حافة الوعاء عشان يثبت.", measure: "ثنية 8 سم", scene: [...bowl(true), fold([[92, 121], [112, 131], [146, 136], [180, 137], [214, 136], [248, 131], [268, 121]]), arrow([64, 104], [44, 130], [64, 166]), dim([288, 184], [288, 122], 1, "8 سم")] },
      { text: "قشّر فوقه مباشرة. إذا امتلأ ارفع الحافة واربطه وارمه.", scene: [...bowl(true, [icon("peel", 146, 112, 1.1), icon("peel", 206, 114, 1.1, 40, "#8DBB5E"), icon("peel", 178, 106, 1.1, -20, "#D4573B")]), icon("peel", 180, 52, 1.1, 20, "#8DBB5E"), arrow([222, 34], [222, 82])] },
    ],
    result: bowl(true, [icon("peel", 146, 112, 1.1), icon("peel", 206, 114, 1.1, 40, "#8DBB5E"), icon("peel", 178, 106, 1.1, -20, "#D4573B")]),
  },
  {
    ...base, slug: "bag-cushion", title: "وسادة هوا للأغراض القابلة للكسر", benefit: "بدل الفقاعات البلاستيكية وقت التخزين أو النقل.",
    minutes: 3, difficulty: "easy", tools: [], extras: ["كرتون تخزين"], tags: ["storage"], storage: false,
    search: { ar: "حشوة تغليف من أكياس البلاستيك", en: "reuse plastic bags packing cushion" }, notes: ["لا تنفخ الكيس بفمك، ولا تقربه من الوجه."],
    steps: [
      shake,
      { text: "امسك الفتحة بيديك الثنتين وحرّك الكيس في الهوا لين يمتلي.", scene: [obj("bag", 236, 150, 5.4, { rot: -90 }), arrow([340, 90], [282, 78]), arrow([344, 150], [284, 150]), arrow([340, 210], [282, 222]), lab([318, 262], "هوا", 15)] },
      { text: "لف آخر 6 سم من الكيس، واربطه عقدة قوية.", measure: "6 سم للعقدة", scene: [...pillow(180, 176, 1.4), dim([232, 88], [232, 46], 1, "6 سم"), arrow([146, 60], [120, 78], [148, 96])] },
      { text: "سوّ 3 أو 4 وسادات وحطها حول الغرض داخل الكرتون.", scene: [poly(box(50, 70, 310, 274), { fill: C.kraftLight, stroke: C.kraftDark, sw: 3 }), ...pillow(108, 214, 0.72), ...pillow(252, 214, 0.72), ...pillow(108, 122, 0.6), ...pillow(252, 122, 0.6), obj("jar", 180, 250, 11)] },
    ],
    result: [poly(box(50, 40, 310, 274), { fill: C.kraftLight, stroke: C.kraftDark, sw: 3 }), ...pillow(108, 214, 0.72), ...pillow(252, 214, 0.72), ...pillow(108, 112, 0.6), ...pillow(252, 112, 0.6), obj("jar", 180, 250, 11)],
  },
  {
    ...base, slug: "bag-rope", title: "حبل مجدول", benefit: "حبل ما يتأثر بالماء لربط أغصان الزرع أو لمّ الأسلاك.",
    minutes: 25, difficulty: "medium", tools: ["scissors"], extras: [], tags: ["garden", "storage"], storage: false,
    search: { ar: "حبل مجدول من أكياس البلاستيك", en: "plarn plastic bag braided rope" }, notes: ["للربط الخفيف فقط، ما يتحمل أوزان ولا أشخاص."],
    steps: [
      shake,
      { text: "افرد الكيس، وقص شرائط بالعرض من طرف لطرف، عرض كل شريط 4 سم. يطلع لك 9 حلقات.", measure: "عرض الشريط 4 سم", scene: [BAG([...[1, 5, 9, 13, 17, 21, 25, 29, 33, 37].map((h) => cut([[-12.2, h], [12.2, h]])), dim([-14, 17], [-14, 21], -1)]), icon("scissors", 288, 137, 1.2)] },
      { text: "دخّل حلقة في حلقة واسحب لين تنعقد. وصّل كل 3 حلقات عشان يصير عندك 3 خيوط.", scene: [
        ring(108, 84, 66, 26, strandC[0]), ring(222, 84, 66, 26, strandC[1]), arrow([292, 84], [338, 84]), arrow([40, 84], [12, 84]), lab([180, 134], "بعد السحب", 14),
        ...[0, 1, 2].flatMap((i): El[] => [0, 1, 2].flatMap((j): El[] => [poly([[36 + j * 98, 172 + i * 42], [128 + j * 98, 172 + i * 42]], { open: true, stroke: strandC[(i + j) % 3], sw: 9 }), ...(j ? [ell([33 + j * 98, 172 + i * 42], 8, 8, { fill: strandC[(i + j) % 3], stroke: "#9C7A3C" })] : [])]))] },
      { text: "اربط الخيوط الثلاثة من فوق وجدّلها: اليمين فوق النص، وبعدها اليسار فوق النص.", scene: [
        ...braid(180, 56, 5, 22), ell([180, 46], 20, 14, { fill: strandC[1], stroke: "#9C7A3C" }),
        ...[[-1, 0], [0, 1], [1, 2]].map(([d, i]): El => poly([[180 + d * 8, 176], [180 + d * 70, 268]], { open: true, stroke: strandC[i], sw: 11 })), arrow([262, 218], [226, 176], [186, 208]), arrow([98, 232], [130, 184], [172, 232])] },
      { text: "اعقد النهاية وقص الزايد. يطلع لك حبل طوله تقريبًا 50 سم.", measure: "الطول تقريبًا 50 سم", scene: [
        poly([[40, 118], [320, 118]], { open: true, stroke: "#9C7A3C", sw: 26 }), ...Array.from({ length: 16 }, (_, i): El => poly([[46 + i * 17, i % 2 ? 126 : 110], [62 + i * 17, i % 2 ? 110 : 126]], { open: true, stroke: strandC[i % 3], sw: 12 })),
        ell([38, 118], 15, 18, { fill: strandC[1], stroke: "#9C7A3C" }), ell([322, 118], 15, 18, { fill: strandC[1], stroke: "#9C7A3C" }), cut([[344, 88], [344, 148]]), icon("scissors", 326, 190, 1.1, 90), dim([38, 160], [300, 160], 1, "تقريبًا 50 سم")] },
    ],
    result: [...[0, 1, 2].flatMap((r): El[] => [poly([[50, 80 + r * 66], [310, 80 + r * 66]], { open: true, stroke: "#9C7A3C", sw: 34 }), ...Array.from({ length: 13 }, (_, i): El => poly([[58 + i * 19.5, 80 + r * 66 + (i % 2 ? 11 : -11)], [76 + i * 19.5, 80 + r * 66 + (i % 2 ? -11 : 11)]], { open: true, stroke: strandC[(i + r) % 3], sw: 15 })), ell([46, 80 + r * 66], 17, 22, { fill: strandC[1], stroke: "#9C7A3C" }), ell([314, 80 + r * 66], 17, 22, { fill: strandC[1], stroke: "#9C7A3C" })])],
  },
  {
    ...base, slug: "bag-greenhouse", title: "بيت محمي للشتلة", benefit: "يحفظ الرطوبة حول البذور والشتلات الصغيرة أول أسبوعين.",
    minutes: 8, difficulty: "easy", tools: ["rope"], extras: ["أصيص مزروع", "3 أعواد خشب طولها 25 سم"], tags: ["garden"], storage: false,
    search: { ar: "بيت محمي صغير من كيس بلاستيك", en: "plastic bag mini greenhouse seedling" }, notes: ["لا تحطه في شمس الظهر المباشرة، الحرارة داخله تطلع بسرعة."],
    steps: [
      shake,
      { text: "اغرز 3 أعواد طولها 25 سم على أطراف الأصيص، وخل 5 سم منها داخل التربة.", measure: "5 سم داخل التربة، و20 سم فوقها", scene: [...sticks(), icon("plant", 194, 196, 0.8), potBase(), dim([254, 212], [254, 92], 1, "20 سم"), dim([106, 242], [106, 212], -1, "5 سم"), arrow([120, 60], [120, 120])] },
      { text: "اقلب الكيس ونزّله على الأعواد لين يغطي حافة الأصيص.", scene: [...sticks(), icon("plant", 194, 196, 0.8), potBase(), cover(), arrow([180, 14], [180, 62]), arrow([262, 120], [262, 210])] },
      { text: "لف حبل طوله 60 سم حول الكيس تحت حافة الأصيص، واربطه بفيونكة سهلة الفتح.", measure: "حبل 60 سم", scene: [...sticks(), icon("plant", 194, 196, 0.8), potBase(), cover(), tieRope(), ell([172, 240], 9, 6, { stroke: C.rope, sw: 5 }), ell([192, 240], 9, 6, { stroke: C.rope, sw: 5 }), arrow([272, 210], [292, 236], [250, 244]), lab([300, 196], "حبل 60 سم", 14)] },
      { text: "حطه في مكان مضيء، وارفع الكيس 5 دقايق كل يوم للتهوية.", scene: [...sticks(), icon("plant", 188, 190, 1), potBase(), obj("card", 0, 0, 1, { w: 0.01, h: 0.01 }), poly([[136, 178], [134, 100], [140, 56], [152, 42], [180, 38], [208, 42], [220, 56], [226, 100], [224, 178]], { fill: C.film, stroke: C.filmLine, sw: 2.4, op: 0.72 }), arrow([262, 170], [262, 96]), icon("sun", 62, 58, 1.4)] },
    ],
    result: [...sticks(), icon("plant", 188, 192, 1.1), potBase(), cover(), tieRope(), ell([172, 240], 9, 6, { stroke: C.rope, sw: 5 }), ell([192, 240], 9, 6, { stroke: C.rope, sw: 5 })],
  },
];
