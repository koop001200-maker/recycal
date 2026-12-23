import type { Idea, Step } from "@/lib/types";
import { C, arrow, box, cut, dim, ell, fold, icon, lab, mark, obj, poly, type El, type P } from "@/lib/scene";

const base = { item: "pizza-box", material: "cardboard", status: "draft", origin: "library" } as const;
const first: Step = {
  text: "افتح الكرتون وقص الغطا النظيف من خط المفصل. أي جزء عليه زيت لا تستخدمه.",
  scene: [obj("pizzaOpen", 176, 266, 5.8, {}, [cut([[-16.5, 9], [16.5, 9]])]), icon("check", 176, 110, 1.6), icon("cross", 316, 250, 1.1), icon("scissors", 308, 212, 1.2)],
};
type O = Parameters<typeof obj>[4];
const card = (x: number, y: number, s: number, w: number, h: number, els: El[] = [], o: O = {}) => obj("card", x, y, s, { w, h, ...o }, els);

/* حامل الجوال: مقطع جانبي — قاعدة 8، ظهر 10، وجه 10، لسان 2 */
const stand = (cx: number, by: number, s: number, lip: boolean): El[] => {
  const q = (x: number, h: number): P => [cx + x * s, by - h * s];
  const dx = 4.2 * s, dy = -2.4 * s, sh = (p: P): P => [p[0] + dx, p[1] + dy];
  const A = q(-4, 0), B = q(4, 0), T = q(0, 9.17);
  const line = { stroke: C.kraftDark, sw: 2.4 };
  return [
    poly([B, sh(B), sh(T), T], { fill: C.kraft, ...line }), poly([A, B, T], { fill: "#8A6236", ...line }), poly([A, sh(A), sh(T), T], { fill: C.kraftLight, op: 0.35, ...line }),
    ...(lip ? [poly([A, q(-5.8, 0.8), sh(q(-5.8, 0.8)), sh(A)], { fill: C.kraftLight, ...line })] : []),
  ];
};
const wall = (a: P, b: P): El => poly([a, b], { open: true, stroke: C.kraftDark, sw: 9 });
const maze = (extra: El[] = []): El[] => [
  card(180, 276, 10.8, 24, 24, [
    poly(box(-12, 0, 12, 24), { stroke: C.kraftDark, sw: 10 }),
    wall([-12, 19], [0, 19]), wall([0, 14], [12, 14]), wall([-12, 9], [0, 9]), wall([0, 4.5], [12, 4.5]), ...extra])];
const mazeEnds: El[] = [{ t: "lab", p: [-8.6, 21.6], text: "بداية", size: 14 }, { t: "lab", p: [8.6, 2.2], text: "نهاية", size: 14 }];
const divLong = (y: number): El => poly([[30, y], [330, y]], { open: true, stroke: C.kraftDark, sw: 7 });
const divShort = (x: number): El => poly([[x, 45], [x, 255]], { open: true, stroke: C.kraft, sw: 7 });
const drawer = (els: El[]): El[] => [poly(box(20, 34, 340, 266), { fill: "#F4E7D3", stroke: C.wood, sw: 10 }), ...els, divShort(130), divShort(230), divLong(115), divLong(185)];
const drawerStuff: El[] = [icon("sock", 75, 78, 1.1), icon("cable", 180, 78, 1.2), icon("sock", 282, 78, 1.1, 0, C.coral), icon("button", 62, 150), icon("button", 88, 154, 1, 0, C.yellow), icon("spool", 180, 150, 1.2), icon("marker", 284, 150, 1.2, 10), icon("sock", 75, 222, 1.1, 0, C.yellow), icon("tape", 180, 224), icon("cable", 284, 224, 1.2)];
const frame = (cx: number, by: number, s: number, fill: string, photo: boolean, els: El[] = []): El => card(cx, by, s, 16, 21, [
  poly(box(-4.5, 3.5, 4.5, 17.5), { fill: photo ? "#9ED3EE" : "#fff", stroke: C.kraftDark }),
  ...(photo ? [poly([[-4.5, 3.5], [-4.5, 8], [-1.4, 11.5], [1.4, 7.5], [2.8, 9], [4.5, 6.6], [4.5, 3.5]], { fill: "#E3A469" }), ell([2, 14.8], 1.2, 1.2, { fill: C.yellow })] : []), ...els], { fill });

export const IDEAS_PIZZA: Idea[] = [
  {
    ...base, slug: "pizza-phone-stand", title: "حامل جوال", benefit: "يوقف الجوال قدامك وأنت تطبخ أو تكلّم فيديو.",
    minutes: 12, difficulty: "easy", tools: ["scissors", "glue"], extras: ["قلم", "مسطرة"], tags: ["kids", "kitchen"], storage: false,
    search: { ar: "حامل جوال من الكرتون", en: "cardboard phone stand diy" }, notes: ["ابعده عن الفرن والنار، الكرتون يحترق."],
    steps: [
      first,
      { text: "ارسم على الغطا مستطيل 32 × 10 سم وقصه.", measure: "32 × 10 سم", scene: [card(172, 262, 7.4, 33, 33, [cut(box(-16, 11, 16, 21), true), dim([-16, 9.6], [16, 9.6], 1), dim([-12, 11], [-12, 21], 1)]), icon("scissors", 316, 108, 1.2)] },
      { text: "علّم 4 خطوط طي على بعد 2 و10 و20 و30 سم من الطرف اليسار.", measure: "خطوط على 2 و10 و20 و30 سم", scene: [
        card(180, 190, 9.8, 32, 10, [fold([[-14, 0], [-14, 10]]), fold([[-6, 0], [-6, 10]]), fold([[4, 0], [4, 10]]), fold([[14, 0], [14, 10]]),
          ...([[-14, "2"], [-6, "10"], [4, "20"], [14, "30"]] as [number, string][]).map(([x, t]): El => lab([x, -1.6], `${t} سم`, 14))]), arrow([24, 72], [120, 72]), lab([72, 54], "ابدأ القياس من هنا", 13)] },
      { text: "اطوِ على الخطوط الثلاثة الأولى عشان يطلع مثلث، والصق لسان الـ 2 سم من جوّا.", measure: "لسان اللصق 2 سم", scene: [
        ...stand(150, 250, 19, false), fold([[74, 250], [154, 204]]), fold([[226, 250], [306, 204]]), fold([[150, 76], [230, 30]]), icon("glue", 40, 190, 1.2), arrow([48, 218], [56, 244], [82, 242]), lab([170, 272], "اللصق هنا: 2 سم", 14)] },
      { text: "اطوِ الطرف الأخير لفوق عشان يمسك الجوال، وحط جوالك عليه.", scene: [
        ...stand(170, 250, 17, true), poly([[74, 238], [140, 200], [176, 60], [110, 98]], { fill: C.ink, stroke: C.ink, sw: 5 }), poly([[84, 226], [137, 195], [168, 74], [115, 105]], { fill: "#9ED3EE" }), fold([[102, 250], [173, 209]]), arrow([44, 262], [40, 236], [58, 222])] },
    ],
    result: [...stand(178, 250, 17, true), poly([[82, 238], [148, 200], [184, 60], [118, 98]], { fill: C.ink, stroke: C.ink, sw: 5 }), poly([[92, 226], [145, 195], [176, 74], [123, 105]], { fill: "#9ED3EE" })],
  },
  {
    ...base, slug: "pizza-maze", title: "متاهة كورة", benefit: "لعبة تركيز للأطفال: ميّل اللوح ووصّل الكورة للنهاية.",
    minutes: 30, difficulty: "medium", tools: ["scissors", "glue", "colors"], extras: ["قلم", "مسطرة", "كورة صغيرة قطرها 2 سم"], tags: ["kids"], storage: false,
    search: { ar: "متاهة كرة من الكرتون للأطفال", en: "cardboard marble maze kids" }, notes: ["ما تناسب أقل من 3 سنوات لأن الكورة الصغيرة ممكن تنبلع.", "القص على الكبار أو بإشرافهم."],
    steps: [
      first,
      { text: "قص من الغطا مربع 24 × 24 سم. هذا أرض المتاهة.", measure: "24 × 24 سم", scene: [card(172, 262, 7.4, 33, 33, [cut(box(-16.5, 9, 7.5, 33), true), dim([-16.5, 7.6], [7.5, 7.6], 1), dim([9, 9], [9, 33], 1)]), icon("scissors", 318, 60, 1.2)] },
      { text: "من الباقي قص 4 شرائط 24 × 3 سم للأطراف، و4 شرائط 12 × 3 سم للجدران.", measure: "4 شرائط 24 × 3، و4 شرائط 12 × 3 سم", scene: [
        ...[0, 1, 2, 3].map((i) => card(132, 72 + i * 46, 9.2, 24, 3, [cut(box(-12, 0, 12, 3), true), ...(i === 3 ? [dim([-12, -0.7], [12, -0.7], 1)] : []), ...(i === 0 ? [dim([12.7, 0], [12.7, 3], 1)] : [])])),
        ...[0, 1, 2, 3].map((i) => card(306, 118 + i * 34, 7.6, 12, 3, [cut(box(-6, 0, 6, 3), true), ...(i === 3 ? [dim([-6, -0.8], [6, -0.8], 1)] : [])]))] },
      { text: "اطوِ 1 سم بالطول من كل شريط. هذا اللسان اللي بتحط عليه الغراء.", measure: "لسان 1 سم", scene: [
        card(158, 196, 10.8, 24, 3, [fold([[-12, 1], [12, 1]]), dim([12.8, 0], [12.8, 1], 1)]), arrow([110, 214], [92, 240], [126, 252]), icon("glue", 250, 246, 1.1), lab([164, 120], "اطوِ على الخط الأزرق", 14)] },
      { text: "الصق الشرائط الطويلة على الأطراف والقصيرة جوّا، وخل بين الجدار والثاني 4 سم على الأقل.", measure: "ممر 4 سم على الأقل", scene: [...maze([dim([-6, 4.5], [-6, 9], 1, "4 سم فأكثر")]), icon("glue", 336, 40, 1)] },
      { text: "لوّن البداية والنهاية، وحط الكورة وابدأ اللعب.", scene: [...maze(mazeEnds), icon("ball", 238, 72, 0.9), arrow([258, 76], [290, 88], [292, 108])] },
    ],
    result: [...maze([{ t: "poly", pts: box(-11.4, 19.6, -5, 23.4), fill: C.yellow }, { t: "poly", pts: box(5, 0.6, 11.4, 4), fill: C.coral }]), icon("ball", 238, 72, 0.9)],
  },
  {
    ...base, slug: "pizza-drawer-divider", title: "مقسّم أدراج", benefit: "يقسم الدرج 9 خانات للشرابات والأسلاك والأغراض الصغيرة.",
    minutes: 15, difficulty: "easy", tools: ["scissors"], extras: ["قلم", "مسطرة"], tags: ["storage", "kids"], storage: true,
    search: { ar: "مقسم أدراج من الكرتون", en: "cardboard drawer divider diy" }, notes: ["للكرتون النظيف والجاف فقط، ومو لحفظ الأكل."],
    steps: [
      first,
      { text: "قص من الغطا شريطين 30 × 6 سم، وشريطين 21 × 6 سم.", measure: "شريطين 30 × 6، وشريطين 21 × 6 سم", scene: [
        card(172, 270, 7.4, 33, 33, [cut(box(-16, 26, 14, 32), true), cut(box(-16, 19, 14, 25), true), cut(box(-16, 12, 5, 18), true), cut(box(-16, 5, 5, 11), true), dim([-16, 24.9], [14, 24.9], 1), dim([-16, 3.8], [5, 3.8], 1), dim([6.4, 5], [6.4, 11], 1)]), icon("scissors", 322, 70, 1.2)] },
      { text: "في كل شريط طويل قص شقين من فوق على بعد 10 و20 سم، وعمق كل شق 3 سم.", measure: "شقين على 10 و20 سم، بعمق 3 سم", scene: [
        card(180, 180, 9.6, 30, 6, [cut([[-5, 6], [-5, 3]]), cut([[5, 6], [5, 3]]), dim([-15, -0.8], [-5, -0.8], 1), dim([-5, 7.2], [5, 7.2], -1), dim([6.2, 3], [6.2, 6], 1), lab([-5, 1.4], "10 سم", 13), lab([5, 1.4], "20 سم", 13)]), icon("scissors", 100, 60, 1.2, 90)] },
      { text: "في كل شريط قصير قص شقين من تحت على بعد 7 و14 سم، وعمق كل شق 3 سم.", measure: "شقين على 7 و14 سم، بعمق 3 سم", scene: [
        card(180, 190, 12, 21, 6, [cut([[-3.5, 0], [-3.5, 3]]), cut([[3.5, 0], [3.5, 3]]), dim([-10.5, 7], [-3.5, 7], -1), dim([-3.5, 7], [3.5, 7], -1), dim([4.8, 0], [4.8, 3], 1), lab([-3.5, 4.4], "7 سم", 13), lab([3.5, 4.4], "14 سم", 13)]), icon("scissors", 138, 232, 1.2, -90)] },
      { text: "ركّب الشرائط في بعض: شق القصير ينزل في شق الطويل.", scene: [
        poly([[40, 190], [320, 190], [320, 250], [238, 250], [238, 250], [40, 250]], { fill: C.kraftLight, stroke: C.kraftDark }), poly([[128, 188], [138, 188], [138, 220], [128, 220]], { fill: "#fff", stroke: C.kraftDark }), poly([[222, 188], [232, 188], [232, 220], [222, 220]], { fill: "#fff", stroke: C.kraftDark }),
        ...[133, 227].map((x): El => poly([[x - 26, 52], [x + 26, 28], [x + 26, 88], [x + 4, 98], [x + 4, 72], [x - 4, 76], [x - 4, 102], [x - 26, 112]], { fill: C.kraft, stroke: C.kraftDark })), arrow([133, 120], [133, 176]), arrow([227, 120], [227, 176])] },
      { text: "حط المقسّم في الدرج ورتّب أغراضك. إذا الدرج أصغر قص الأطراف الزايدة.", scene: drawer(drawerStuff) },
    ],
    result: drawer(drawerStuff),
  },
  {
    ...base, slug: "pizza-photo-frame", title: "إطار صورة", benefit: "إطار لصورة 10 × 15 سم تعلّقه أو تهديه.",
    minutes: 25, difficulty: "medium", tools: ["scissors", "cutter", "glue", "colors", "rope"], extras: ["قلم", "مسطرة", "صورة 10 × 15 سم"], tags: ["decor"], storage: false,
    search: { ar: "إطار صور من الكرتون", en: "cardboard photo frame diy" },
    steps: [
      first,
      { text: "قص من الغطا مستطيلين متساويين، كل واحد 16 × 21 سم: وجه الإطار وظهره.", measure: "مستطيلين 16 × 21 سم", scene: [card(172, 262, 7.4, 33, 33, [cut(box(-16.2, 10, -0.2, 31), true), cut(box(0.2, 10, 16.2, 31), true), dim([-16.2, 8.6], [-0.2, 8.6], 1), dim([10.5, 10], [10.5, 31], -1)]), icon("scissors", 322, 90, 1.2)] },
      { text: "في وجه الإطار ارسم نافذة 9 × 14 سم تبعد 3.5 سم عن الأطراف، وفرّغها بالمشرط على سطح صلب.", measure: "نافذة 9 × 14 سم، وحافة 3.5 سم", sharp: true, scene: [card(172, 264, 11.4, 16, 21, [cut(box(-4.5, 3.5, 4.5, 17.5), true), dim([-4.5, 16.4], [4.5, 16.4], 1), dim([-3.2, 3.5], [-3.2, 17.5], 1), dim([-8, 1.9], [-4.5, 1.9], 1)]), icon("cutter", 304, 88, 1.2)] },
      { text: "لوّن الوجه وخله ينشف.", scene: [frame(172, 264, 11.4, C.coral, false), icon("brush", 294, 96, 1.4, -30)] },
      { text: "حط غراء على 3 أطراف من الظهر، وخل الطرف اللي فوق مفتوح، والصق الوجه عليه.", scene: [
        card(172, 264, 11.4, 16, 21, [poly([[-7, 19.6], [-7, 1.2], [7, 1.2], [7, 19.6]], { open: true, stroke: C.yellow, sw: 9 })]), icon("glue", 304, 180, 1.3), lab([172, 46], "مفتوح", 14)] },
      { text: "دخّل الصورة من فوق، والصق ورا الإطار حبل طوله 20 سم للتعليق.", measure: "حبل 20 سم", scene: [
        poly([[122, 92], [172, 34], [222, 92]], { open: true, stroke: C.rope, sw: 5 }), frame(172, 280, 9, C.coral, true), arrow([290, 40], [262, 60], [212, 82]), lab([292, 26], "حبل 20 سم", 14)] },
    ],
    result: [poly([[130, 84], [180, 22], [230, 84]], { open: true, stroke: C.rope, sw: 5 }), frame(180, 278, 9.4, C.coral, true)],
  },
];
