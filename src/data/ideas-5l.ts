import type { Idea } from "@/lib/types";
import { C, arrow, box, cut, dim, ell, holes, icon, lab, mark, obj, poly, rim, type El } from "@/lib/scene";

type O = Parameters<typeof obj>[4];
const J = (els: El[] = [], o: O = {}) => obj("jug", 180, 270, 7.4, o, els);
const low15 = box(-10, -1, 10, 15);
const tray = (els: El[] = [], tape = true) => obj("jug", 180, 246, 8.6, { clip: low15 }, [rim([-8, 15], [8, 15], { tape }), ...els]);
const soil12 = poly([[-7.6, 0.6], [7.6, 0.6], [7.6, 12], [-7.6, 12]], { fill: C.soil, op: 0.92 });

/* المغرفة: الخط يبدأ 14 سم من الغطا في جهة و26 سم في الجهة الثانية */
const scoopClip: [number, number][] = [[-8.6, 18.45], [8.6, 5.55], [12, 5], [12, 34], [-12, 34], [-12, 18]];
const lying = (els: El[] = [], o: O = {}) => obj("jug", 318, 158, 8.6, { rot: -90, ...o }, els);
const windowCut: [number, number][] = [[-9, -1], [-9, 33], [9.5, 33], [9.5, 19], [4.5, 19], [4.5, 3], [9.5, 3], [9.5, -1]];
const edge = poly([[8, 3], [4.5, 3], [4.5, 19], [8, 19]], { open: true, stroke: C.tape, sw: 7 });
const capTop = (els: El[]): El[] => [
  ell([180, 150], 100, 100, { fill: C.cap, stroke: C.ink, sw: 3 }), ell([180, 150], 84, 84, { fill: "#4C8AC8" }),
  obj("card", 180, 150, 40, { w: 0.01, h: 0.01 }, els),
];
const hex: [number, number][] = [[0, 0], ...[0, 60, 120, 180, 240, 300].map((a): [number, number] => [Math.cos((a * Math.PI) / 180), Math.sin((a * Math.PI) / 180)])];

const base = { item: "water-5l", material: "plastic", status: "draft", origin: "library" } as const;

export const IDEAS_5L: Idea[] = [
  {
    ...base, slug: "5l-planter", title: "حوض زرع", benefit: "حوض واسع لصبّار أو نباتات زينة في البلكونة، بدون ما تشتري أصيص.",
    minutes: 20, difficulty: "medium", tools: ["cutter", "scissors", "tape"], extras: ["قلم", "مسمار", "تربة", "شتلة", "صحن"],
    tags: ["garden", "decor"], storage: false, search: { ar: "حوض زرع من علبة ماء 5 لتر", en: "5 liter water bottle planter diy" },
    steps: [
      { text: "فضّ العلبة واغسلها بماء عادي وصابون، وبعدها نشّفها.", scene: [J(), icon("bubble", 88, 150, 1.5), icon("bubble", 276, 200, 1.2), icon("drop", 84, 90, 1.2), icon("drop", 106, 214), icon("drop", 285, 130, 1.2)] },
      { text: "ارسم خط يلف العلبة كلها على ارتفاع 15 سم من القاعدة.", measure: "15 سم من القاعدة", scene: [J([mark([[-8, 15], [8, 15]]), dim([-10.5, 0], [-10.5, 15], -1)]), icon("marker", 268, 159)] },
      { text: "افتح فتحة صغيرة على الخط بالمشرط، وبعدها كمّل القص بالمقص على الخط كله.", measure: "القص على ارتفاع 15 سم", sharp: true, scene: [J([cut([[-8, 15], [8, 15]]), dim([-10.5, 0], [-10.5, 15], -1)]), icon("cutter", 268, 159, 1.1), icon("scissors", 290, 205, 1.1)] },
      { text: "خذ الجزء السفلي، ولف شريط لاصق على الحافة كلها عشان ما تجرحك.", scene: [tray(), icon("tape", 300, 78, 1.2), arrow([282, 88], [262, 92], [252, 108])] },
      { text: "اقلب الحوض واثقب القاعدة 5 ثقوب بالمسمار: واحد بالنص و4 حوله، كل واحد يبعد 4 سم عن النص.", measure: "4 سم بين النص وكل ثقب", sharp: true, scene: [
        obj("card", 180, 268, 15, { w: 0.01, h: 0.01 }, [
          poly([[-6.6, 0.4], [6.6, 0.4], [8, 1.8], [8, 15], [6.6, 16.4], [-6.6, 16.4], [-8, 15], [-8, 1.8]], { fill: C.plastic, stroke: C.plasticLine, sw: 2.5 }),
          ell([0, 8.4], 6.3, 6.3, { stroke: C.plasticLine, sw: 1.5, op: 0.6 }),
          holes([[0, 8.4], [4, 8.4], [-4, 8.4], [0, 12.4], [0, 4.4]], 6), dim([0.5, 8.4], [3.5, 8.4], 1, "4 سم")]),
        icon("nail", 212, 60, 1), lab([180, 278], "القاعدة من تحت", 13)] },
      { text: "حط الحوض على صحن، وعبّه تربة لين 12 سم، وازرع الشتلة وارويها شوي.", measure: "تربة بارتفاع 12 سم", scene: [
        ell([180, 250], 108, 13, { fill: "#E7E3DA", stroke: "#A8A296" }), tray([soil12, dim([-10.2, 0], [-10.2, 12], -1)]), icon("plant", 180, 108, 1.7), icon("drop", 270, 70), icon("drop", 288, 96)] },
    ],
    result: [ell([180, 250], 108, 13, { fill: "#E7E3DA", stroke: "#A8A296" }), tray([soil12]), icon("plant", 146, 112, 1.3), icon("plant", 216, 112, 1.3), icon("plant", 180, 100, 1.9)],
  },
  {
    ...base, slug: "5l-scoop", title: "مغرفة تربة ورمل", benefit: "تغرف التربة أو الرمل أو رمل القطط بسرعة، والعنق يصير مقبض. مو للأكل.",
    minutes: 10, difficulty: "easy", tools: ["scissors", "cutter", "tape"], extras: ["قلم"],
    tags: ["garden"], storage: false, search: { ar: "مغرفة من علبة ماء بلاستيك", en: "plastic jug scoop diy" },
    steps: [
      { text: "اغسل العلبة ونشّفها، وسكّر الغطا بقوة لأنه بيصير طرف المقبض.", scene: [J(), arrow([140, 26], [180, 4], [222, 28]), icon("drop", 84, 200), icon("bubble", 86, 150, 1.3), icon("check", 285, 60, 1.1)] },
      { text: "اقلب العلبة على غطاها. ارسم خط مايل يبدأ 14 سم من طرف الغطا في جهة، ويوصل 26 سم في الجهة الثانية.", measure: "14 سم من جهة و26 سم من الجهة الثانية", scene: [
        obj("jug", 180, 30, 7.4, { rot: 180 }, [mark([[-8, 18], [8, 6]]), dim([-10, 32], [-10, 18], 1), dim([10, 32], [10, 6], -1)])] },
      { text: "افتح فتحة صغيرة بالمشرط، وبعدها قص بالمقص على الخط المايل من الجهتين.", sharp: true, scene: [
        obj("jug", 180, 30, 7.4, { rot: 180 }, [cut([[-8, 18], [8, 6]])]), icon("scissors", 278, 160, 1.2, 0), icon("cutter", 86, 66, 1.1)] },
      { text: "خذ الجزء اللي فيه العنق، ولف شريط لاصق على الحافة المقصوصة.", scene: [
        obj("jug", 180, 0, 7.4, { rot: 180, clip: scoopClip }, [rim([-8, 18], [8, 6], { tape: true, flat: 0.16 })]), icon("tape", 82, 70, 1.2), arrow([100, 78], [126, 74], [142, 86])] },
      { text: "امسكها من العنق واغرف. خلّها للتربة والرمل بس.", scene: [
        poly([[20, 272], [60, 228], [120, 206], [180, 222], [240, 262], [250, 272]], { fill: C.soil, smooth: false }),
        obj("jug", 72, 238, 8, { rot: 58, clip: scoopClip }, [rim([-8, 18], [8, 6], { fill: C.soil, flat: 0.16 })]), arrow([330, 200], [312, 140], [262, 110])] },
    ],
    result: [
      poly([[20, 272], [60, 228], [120, 206], [180, 222], [240, 262], [250, 272]], { fill: C.soil }),
      obj("jug", 72, 238, 8, { rot: 58, clip: scoopClip }, [rim([-8, 18], [8, 6], { fill: C.soil, flat: 0.16 })])],
  },
  {
    ...base, slug: "5l-toolbox", title: "منظم أدوات بمقبض", benefit: "يجمع المفكات والمفاتيح في مكان واحد، وتشيله من عنق العلبة وين ما تبي.",
    minutes: 20, difficulty: "medium", tools: ["cutter", "scissors", "tape"], extras: ["قلم", "مسطرة", "قطعة كرتون"],
    tags: ["storage"], storage: true, search: { ar: "منظم عدة من علبة ماء كبيرة", en: "plastic jug tool organizer diy" },
    steps: [
      { text: "اغسل العلبة ونشّفها زين من جوّا، وسكّر الغطا.", scene: [J(), icon("bubble", 86, 150, 1.4), icon("drop", 88, 206, 1.2), icon("drop", 282, 190, 1.2), icon("check", 285, 60, 1.1)] },
      { text: "نوّم العلبة على جنبها، وارسم على وجهها مستطيل 16 × 9 سم يبدأ بعد 3 سم من القاعدة.", measure: "16 × 9 سم، ويبعد 3 سم عن القاعدة", scene: [
        lying([mark(box(-4.5, 3, 4.5, 19), true), dim([5.6, 19], [5.6, 3], -1), dim([-4.5, 20], [4.5, 20], -1), dim([-6, 3], [-6, 0], 1)]), lab([180, 268], "العلبة نايمة، وأنت تشوفها من فوق", 13)] },
      { text: "ابدأ من زاوية المستطيل بالمشرط، وكمّل القص بالمقص على الخطوط الأربعة، وشيل القطعة.", sharp: true, scene: [
        lying([cut(box(-4.5, 3, 4.5, 19), true)]), icon("cutter", 140, 58, 1.1), icon("scissors", 230, 256, 1.2)] },
      { text: "غطِّ حواف الفتحة الأربع بشريط لاصق.", scene: [
        lying([poly(box(-4.5, 3, 4.5, 19), { fill: "#EAF6FB", stroke: C.tape, sw: 9 })]), icon("tape", 220, 262, 1.1), arrow([210, 244], [205, 214])] },
      { text: "قص قطعتين كرتون 12 × 3 سم، والصقهم بالشريط تحت العلبة عشان ما تتدحرج.", measure: "قطعتين 12 × 3 سم", scene: [
        obj("jug", 290, 120, 7, { rot: -90, clip: windowCut }, [edge]), 
        obj("card", 96, 232, 8.4, { w: 12, h: 3 }, [cut(box(-6, 0, 6, 3), true), dim([-6, -0.6], [6, -0.6], 1)]),
        obj("card", 238, 232, 8.4, { w: 12, h: 3 }, [cut(box(-6, 0, 6, 3), true), dim([6.8, 0], [6.8, 3], 1)]),
        arrow([136, 200], [172, 184]), arrow([246, 200], [232, 184])] },
      { text: "رتّب أدواتك جوّا، وشيل العلبة من عنقها ومن تحتها مع بعض.", scene: [
        icon("screwdriver", 226, 100, 1.3, 180), icon("hammer", 262, 92, 1.3), icon("screwdriver", 186, 104, 1.2, 180, C.lilac), icon("marker", 150, 108, 1.2, 68),
        obj("jug", 300, 178, 8.4, { rot: -90, clip: windowCut }, [edge]), obj("card", 215, 256, 8.4, { w: 12, h: 1.2 }), arrow([44, 120], [40, 80])] },
    ],
    result: [
      icon("screwdriver", 226, 100, 1.3, 180), icon("hammer", 262, 92, 1.3), icon("screwdriver", 186, 104, 1.2, 180, C.lilac), icon("marker", 150, 108, 1.2, 68),
      obj("jug", 300, 178, 8.4, { rot: -90, clip: windowCut }, [edge]), obj("card", 215, 256, 8.4, { w: 12, h: 1.2 })],
  },
  {
    ...base, slug: "5l-watering-can", title: "سقاية نبات", benefit: "رشّة خفيفة ما تحفر التربة، وتكفي أحواض البلكونة كلها بتعبئة وحدة.",
    minutes: 8, difficulty: "easy", tools: [], extras: ["مسمار رفيع", "مطرقة", "قطعة خشب"],
    tags: ["garden"], storage: false, search: { ar: "سقاية زرع من علبة ماء", en: "water jug watering can diy" },
    steps: [
      { text: "فك الغطا، واغسل العلبة والغطا بماء عادي.", scene: [
        J([], { noCap: true }), poly([[238, 36], [276, 36], [276, 56], [238, 56]], { fill: C.cap }), arrow([192, 34], [212, 12], [240, 28]), icon("bubble", 86, 150, 1.4), icon("drop", 88, 206, 1.2)] },
      { text: "حط الغطا على قطعة خشب، واثقبه بالمسمار 7 ثقوب: واحد بالنص و6 حوله، وبين كل ثقب والنص 1 سم.", measure: "1 سم بين النص وكل ثقب", sharp: true, scene: [
        poly([[40, 40], [320, 40], [320, 262], [40, 262]], { fill: "#EBD3B0", stroke: C.wood }), ...capTop([holes(hex, 6), dim([-1, -1.35], [0, -1.35], 1, "1 سم")]), icon("nail", 292, 82, 1.1, 30)] },
      { text: "اثقب ثقب واحد في كتف العلبة جنب المقبض، 4 سم تحت العنق، عشان يدخل الهواء.", measure: "4 سم تحت العنق", sharp: true, scene: [
        J([holes([[4.6, 24]], 6), dim([10, 24], [10, 28], 1), mark([[2.4, 28], [10, 28]]), mark([[5.4, 24], [10, 24]])], { noCap: true }), icon("nail", 236, 62, 1, 40)] },
      { text: "عبّ العلبة ماء عادي لين 18 سم، وسكّر الغطا المثقوب زين.", measure: "ماء لين 18 سم", scene: [
        J([poly([[-7.6, 0.5], [7.6, 0.5], [7.6, 18], [-7.6, 18]], { fill: C.water, op: 0.75 }), holes([[4.6, 24]], 5), dim([-10.5, 0], [-10.5, 18], -1)]), arrow([210, 14], [232, 4], [240, 24])] },
      { text: "امسكها بيديك الثنتين وميّلها فوق الزرع، وينزل الماء رشّ من الغطا.", scene: [
        obj("jug", 312, 46, 6.4, { rot: -118 }, [poly([[-7.4, 14], [-7.4, 1], [2, 1], [-3, 20], [-7, 21]], { fill: C.water, op: 0.75 })]),
        ...[0, 1, 2, 3].map((i) => icon("drop", 82 + i * 17, 172 + (i % 2) * 22, 0.8)), obj("pot", 108, 282, 5.6), icon("plant", 108, 226, 1)] },
    ],
    result: [
      obj("jug", 312, 46, 6.4, { rot: -118 }, [poly([[-7.4, 14], [-7.4, 1], [2, 1], [-3, 20], [-7, 21]], { fill: C.water, op: 0.75 })]),
      ...[0, 1, 2, 3].map((i) => icon("drop", 82 + i * 17, 172 + (i % 2) * 22, 0.8)), obj("pot", 108, 282, 5.6), icon("plant", 108, 226, 1)],
  },
];
