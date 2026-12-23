/**
 * قواعد السلامة الإلزامية. كل فكرة (مكتبة، إدارة، ذكاء اصطناعي) تمر من هنا قبل العرض أو الحفظ.
 * لا تعتمد على ما يكتبه النموذج أو المحرر: التحذيرات والاستبعاد تُحسب من النص والمادة.
 */
import type { Idea, Material, Step } from "./types";
import { normalize, tokens } from "./text";

export type HazardKind = "battery" | "spray" | "chemical";
export type Condition = "clean" | "dirty" | "oily" | "damaged" | "hazardous" | "unknown";

const HAZARD_WORDS: Record<HazardKind, string[]> = {
  battery: ["بطاري", "بطاريه", "بطاريات", "باور بانك", "شاحن متنقل", "battery", "batteries", "power bank", "lithium", "ليثيوم", "فيب", "شيشه الكترونيه", "سيجاره الكترونيه", "vape"],
  spray: ["بخاخ", "بخاخه", "بخاخات", "سبراي", "رشاش مبيد", "بف باف", "بفباف", "طفايه حريق", "ايروسول", "معطر جو", "مثبت شعر", "علبه رش", "عبوه رش", "عبوات رش", "اسطوانه غاز", "علبه غاز", "غاز", "ولاعه", "ولاعات", "spray", "aerosol", "lighter", "gas canister"],
  chemical: ["منظف", "منظفات", "كلوركس", "كلوروكس", "كلوراكس", "كلوريكس", "كلور", "بليتش", "تايد", "برسيل", "هاربيك", "داك", "اسيتون", "مناكير", "زيبق", "نيون", "فلورسنت", "فلوريسنت", "بنادول", "انسولين", "شراب كحه", "مبيض", "فلاش", "ديتول", "معقم", "مطهر", "اسيد", "حمض", "صودا كاويه", "مبيد", "مبيدات", "سم", "تنر", "بنزين", "ديزل", "كاز", "كيروسين", "زيت سياره", "زيت محرك", "بويه", "دهان", "اصباغ", "طلاء", "مزيل", "مذيب", "كيماوي", "كيماويه", "كيميائي", "كيميايي", "كيميائيه", "كيمياييه", "مواد كيميائيه", "سائل جلي", "سائل غسيل", "سايل جلي", "سايل غسيل", "صابون غسيل", "صابون مواعين", "صابون سائل", "مسحوق غسيل", "منعم ملابس", "دواء", "ادويه", "حقنه", "ابره طبيه", "bleach", "clorox", "dettol", "harpic", "persil", "tide", "acetone", "nail polish", "mercury", "fluorescent", "insulin", "detergent", "cleaner", "cleaning", "chemical", "chemicals", "pesticide", "insecticide", "solvent", "thinner", "paint", "acid", "antifreeze", "motor oil", "medicine", "syringe", "disinfectant", "fuel", "gasoline"],
};
const HAZARDS = (Object.entries(HAZARD_WORDS) as [HazardKind, string[]][]).flatMap(([k, ws]) => ws.map((w) => [k, tokens(w)] as const));

/* أجهزة فيها بطارية داخلية. تُعد خطرًا فقط إذا كان الجهاز هو الغرض نفسه، وليس "حامل جوال" أو "كرتون جوال" */
const DEVICES = new Set(tokens("جوال جوالات موبايل هاتف تلفون ايفون ايباد لابتوب تابلت phone smartphone iphone ipad laptop tablet"));
const FILLER = new Set(tokens("قديم قديمه خربان خربانه مكسور مكسوره تالف عطلان جهاز سامسونج samsung old broken dead my"));
const isDevice = (list: string[]) => list.some((t) => DEVICES.has(t)) && list.every((t) => DEVICES.has(t) || FILLER.has(t) || /^\d+$/.test(t));

/** "30 سم" قياس، و"سم فيران" مادة سامة */
const words = (s: string) => tokens(s).filter((t, i, all) => !(t === "سم" && /^\d+$/.test(all[i - 1] ?? "")));

export function detectHazard(...texts: (string | null | undefined)[]): HazardKind | null {
  if (texts.some((t) => t && isDevice(tokens(t)))) return "battery";
  const q = texts.flatMap((t) => (t ? words(t) : [])).map((t) => t.replace(/^[وبل](?=\p{L}{4,})/u, ""));
  const raw = texts.flatMap((t) => (t ? words(t) : []));
  for (const list of [raw, q])
    for (const [kind, w] of HAZARDS)
      for (let i = 0; i + w.length <= list.length; i++) if (w.every((t, j) => list[i + j] === t)) return kind;
  return null;
}

export const DISPOSAL: Record<HazardKind, { title: string; why: string; steps: string[] }> = {
  battery: {
    title: "البطاريات والأجهزة اللي فيها بطارية ما تتحول لشي ثاني", why: "ممكن تسرّب مواد حارقة أو تولّع إذا انضغطت أو انثقبت.",
    steps: ["غطِّ أطراف البطارية بشريط لاصق. إذا هي داخل جهاز، خلّها فيه ولا تفكّه.", "حطها في علبة ناشفة بعيد عن الأطفال والحرارة.", "سلّمها لنقطة تجميع بطاريات أو محل إلكترونيات يستقبلها، واسأل بلدية منطقتك عن أقرب مكان.", "لا ترمها مع زبالة البيت ولا تفتحها ولا تحرقها."],
  },
  spray: {
    title: "عبوات الرش والغاز ما تتحول لشي ثاني", why: "يبقى فيها ضغط حتى لو حسيتها فاضية، وممكن تنفجر مع الحرارة أو الثقب.",
    steps: ["لا تثقبها ولا تقصها ولا تضغطها.", "ابعدها عن الشمس والنار والسيارة الحارة.", "اقرأ تعليمات التخلص المكتوبة على العبوة.", "اسأل بلدية منطقتك عن مكان تسليم النفايات الخطرة."],
  },
  chemical: {
    title: "عبوات المنظفات والمواد الكيميائية ما تتحول لشي ثاني", why: "بقايا المادة تلصق في العبوة حتى بعد الغسيل، وممكن تأذي الجلد أو تتفاعل مع غيرها.",
    steps: ["خلّ الملصق عليها وسكّر الغطا زين.", "لا تخلط البقايا مع أي مادة ثانية ولا تكبها في الزرع.", "اقرأ تعليمات التخلص المكتوبة على العبوة.", "ابعدها عن الأطفال، واسأل بلدية منطقتك عن مكان تسليم النفايات الخطرة."],
  },
};

/* ───── القص الحاد ───── */
const BLADE = /(مشرط|سكين|موس|شفره|كتر|مسمار|مثقاب|دريل|منشار|ثقب|اثقب|ثقوب|خرم|مفك حاد|ابره|اغرز المسمار)/;
const CUT = /(^| )(و|ف)?(قص|اقص|قصي|اقطع|قطع|يقص|تقص|القص|شق|فرغ|فرغها)( |$|ها|ه)/;
const SOFT = /(حبل|حبلين|قماش|ورق|كرتون|شريط|شرائط|خيط|الزايد)/;
const HARD: Material[] = ["plastic", "metal", "glass", "other"];

export function stepIsSharp(step: Pick<Step, "text" | "sharp">, material: Material): boolean {
  if (step.sharp) return true;
  const t = normalize(step.text);
  /* "الغطا المثقوب" وصف وليس فعل ثقب */
  if (BLADE.test(t.replace(/(ال)?مثقوب(ه)?/g, ""))) return true;
  return HARD.includes(material) && CUT.test(t) && !SOFT.test(t);
}
export const hasSharp = (i: Idea) => i.tools.includes("cutter") || i.steps.some((s) => stepIsSharp(s, i.material));
export const usesBlades = (i: Idea) => hasSharp(i) || i.tools.includes("scissors");

/** فلتر الأطفال: لا قص حاد، لا أكياس، لا زجاج، لا حواف معدنية */
export const kidSafe = (i: Idea) =>
  i.tags.includes("kids") && !hasSharp(i) && !["film", "glass", "metal"].includes(i.material);

/* ───── محتوى ممنوع ───── */
const HEAT = /^(سخن\S*|تسخين\S*|احرق\S*|حرق|اصهر\S*|صهر|ذوب\S*|تذويب|ولاعه|شعله|نار|فرن|مايكرويف|مكواه|شمع|شمعه|شموع|حار|حاره|ساخن|ساخنه|مغلي|مغليه|غلي|اغلي|شاي|قهوه)$/;
const FOOD = /^(ل?لاكل|اكل|اكلات|طعام|شرب|للشرب|عصير|بهارات|توابل|رز|حليب|مكسرات|خبز|تمر|تمور|فواكه|خضار|بسكويت|حلويات|معكرونه|طحين|قهوه|شاي|زيتون|مخلل|مربي|سندويتش|وجبه|وجبات|غداء)$/;
const NEG = new Set(["لا", "مو", "بدون", "ممنوع", "ما", "غير", "ولا", "مب", "ليس", "ليست", "تجنب", "ابعده", "ابعدها", "ابعد"]);

function mentions(text: string, re: RegExp): boolean {
  return text.split(/[.!؟?\n؛]/).some((c) => {
    const t = normalize(c).split(" ");
    return t.some((w, i) => (re === FOOD && /^(و|ب)?السكر$/.test(w) || re.test(w.replace(/^(وال|بال|لل|ال)/, ""))) && !t.slice(Math.max(0, i - 5), i).some((x) => NEG.has(x)));
  });
}

export type Violation = "hazard" | "heat" | "food" | "film_kids";
export const VIOLATION_TEXT: Record<Violation, string> = {
  hazard: "الغرض أو الخطوات فيها عبوة منظفات أو مادة كيميائية أو بطارية أو بخاخ. ممنوع تحويلها.",
  heat: "الخطوات فيها تسخين أو نار أو سوائل حارة.",
  food: "الفكرة تستخدم العبوة للأكل أو الشرب.",
  film_kids: "أفكار الأكياس البلاستيكية ما تنحط ضمن أفكار الأطفال.",
};

export function violations(i: Pick<Idea, "title" | "benefit" | "steps" | "material" | "tags" | "extras">, itemText = ""): Violation[] {
  const out: Violation[] = [];
  const body = [i.title, i.benefit, ...i.steps.map((s) => s.text)];
  if (detectHazard(itemText) || detectHazard(i.title)) out.push("hazard");
  if (body.some((t) => mentions(t, HEAT))) out.push("heat");
  if (body.some((t) => mentions(t, FOOD))) out.push("food");
  if (i.material === "film" && i.tags.includes("kids")) out.push("film_kids");
  return out;
}

/** البوابة الوحيدة لعرض الأفكار */
export function guard(ideas: Idea[], ctx: { itemText?: string; condition?: Condition } = {}): Idea[] {
  if (ctx.condition === "hazardous" || detectHazard(ctx.itemText)) return [];
  return ideas.filter((i) =>
    i.status !== "rejected" && violations(i, ctx.itemText).length === 0 &&
    !(ctx.condition === "oily" && i.material === "cardboard" && i.storage));
}

export function warningsFor(i: Idea): string[] {
  const w: string[] = [];
  if (hasSharp(i)) w.push("فيها قص أو ثقب حاد. اشتغل على سطح ثابت، وابعد يدك عن اتجاه القص، ومو للأطفال.");
  if (i.material === "film") w.push("خطر اختناق: ابعد الأكياس عن الأطفال دايمًا.");
  if (i.material === "plastic" || i.material === "film") w.push("لا تسخّن البلاستيك ولا تحرقه ولا تصهره، ولا تحط فيه سوائل حارة.");
  if (i.material === "cardboard") w.push("الجزء اللي عليه زيت ما ينفع للتخزين ولا يلمس الأكل. استخدم النظيف بس.");
  if (["plastic", "metal", "glass"].includes(i.material)) w.push("العلبة بعد إعادة الاستخدام مو لحفظ الأكل أو الشرب.");
  if (i.material === "glass") w.push("الزجاج ينكسر: إذا فيه شرخ لا تستخدمه، ولا تحط فيه شمعة.");
  if (i.material === "metal") w.push("حواف العلبة المعدنية تجرح. غطّها قبل ما تبدأ.");
  return [...w, ...(i.notes ?? [])];
}
export const SHARP_STEP_WARNING = "انتبه، خطوة حادة: ثبّت القطعة، واقطع بعيد عن يدك، ولا تخلي طفل يسويها.";
