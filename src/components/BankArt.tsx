/** رسم تقريبي لخطوات البنك: شكل القطعة، وفوقه علامة الحركة. أحمر متقطع = قص، أزرق = طي. */
import type { ReactNode } from "react";

const INK = "#1F2A44", CUT = "#E02B2B", FOLD = "#1C6BE0", PLASTIC = "#BFE3F2", PL = "#5AA3C2", KRAFT = "#D8A468", KD = "#A97638",
  WHITE = "#fff", LEAF = "#5B9A54", SOIL = "#7A5236", WATER = "#6DB9E8", SAND = "#E8CF9A", METAL = "#C6CBD3", ML = "#838B98", DENIM = "#5B7DB1", ROPE = "#C89B5C";

/** كل شكل مرسوم حول (180,160) داخل مربع 200×180 تقريبًا */
const s = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const dots = (pts: [number, number][], r: number, fill: string) => pts.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill={fill} {...s} strokeWidth={2} />);
export const SHAPE_ART: Record<string, ReactNode> = {
  bottle: <><rect x={165} y={52} width={30} height={16} rx={3} fill="#2F6FB0" {...s} /><path d="M165 68h30v14c0 14 25 18 25 40v118q0 10-10 10h-60q-10 0-10-10V122c0-22 25-26 25-40Z" fill={PLASTIC} {...s} /><path d="M140 150q40 10 80 0M140 196q40 10 80 0" fill="none" stroke={PL} strokeWidth={2} /></>,
  caps: <>{dots([[125, 130], [180, 115], [235, 135]], 26, "#2F6FB0")}{dots([[150, 190], [212, 195]], 26, "#F08A6B")}{dots([[125, 130], [180, 115], [235, 135], [150, 190], [212, 195]], 12, WHITE)}</>,
  shampoo: <><path d="M168 55h24v22h-24z" fill={INK} /><path d="M192 60h22" {...s} fill="none" /><path d="M158 77h44c22 8 22 26 22 44v105q0 14-14 14h-60q-14 0-14-14V121c0-18 0-36 22-44Z" fill="#B9A5DB" {...s} /><rect x={150} y={140} width={60} height={55} rx={8} fill={WHITE} {...s} strokeWidth={2} /></>,
  cup: <><path d="M115 100h130l-18 135q-1 6-8 6h-78q-7 0-8-6Z" fill={WHITE} {...s} /><ellipse cx={180} cy={100} rx={70} ry={13} fill="#EEF2F6" {...s} /><path d="M122 155h116l-5 40H127Z" fill="#9ED3EE" /></>,
  sack: <><path d="M118 75l20 12 20-12 22 12 22-12 20 12 20-12q-8 80 8 160q-60 14-140 0q16-80 8-160Z" fill="#F4EBD0" {...s} /><rect x={140} y={130} width={80} height={55} fill="#3D9B6E" opacity={0.85} /><path d="M130 110h100M130 210h100" stroke={ROPE} strokeWidth={2} /></>,
  bag: <><path d="M130 105c0-60 30-60 35-10h30c5-50 35-50 35 10l14 120q-64 22-128 0Z" fill="#EAF1F7" {...s} /><path d="M135 140q20 40 5 75M222 130q-14 40 0 85" stroke={ML} strokeWidth={2} fill="none" /></>,
  roll: <><path d="M135 90v140q45 22 90 0V90" fill={KRAFT} {...s} /><ellipse cx={180} cy={90} rx={45} ry={18} fill="#EBC695" {...s} /><ellipse cx={180} cy={90} rx={26} ry={9} fill={KD} {...s} strokeWidth={2} /></>,
  eggs: <><path d="M75 160h210l-14 62H89Z" fill="#C9BFA8" {...s} />{[105, 155, 205, 255].map((x) => <path key={x} d={`M${x - 24} 160q0 40 24 40t24-40Z`} fill="#B3A78C" {...s} strokeWidth={2} />)}<path d="M75 160l20-55h170l20 55" fill="#D8CFB9" {...s} /></>,
  paper: <><path d="M115 75h130v165H115z" fill={WHITE} {...s} /><path d="M132 100h96M132 120h40M132 135h40M132 150h40M132 180h96M132 196h96M132 212h70" stroke={ML} strokeWidth={4} /><rect x={182} y={115} width={46} height={45} fill="#9ED3EE" /></>,
  shoebox: <><path d="M95 130h170v90H95z" fill="#F08A6B" {...s} /><path d="M85 105h190v30H85z" fill="#F6A58C" {...s} /><rect x={145} y={160} width={70} height={30} rx={5} fill={WHITE} {...s} strokeWidth={2} /></>,
  box: <><path d="M100 120h160v115H100z" fill={KRAFT} {...s} /><path d="M100 120l-20-35h75l25 35M260 120l20-35h-75l-25 35" fill="#EBC695" {...s} /><path d="M170 120h20v45h-20z" fill="#F2D27A" /></>,
  milk: <><path d="M135 105h90v135h-90z" fill={WHITE} {...s} /><path d="M135 105l22-42h46l22 42Z" fill="#DCEBFA" {...s} /><path d="M160 50h40v13h-40z" fill="#DCEBFA" {...s} /><path d="M136 160q45-25 88 0v45q-45-22-88 0Z" fill="#6DB9E8" /></>,
  tshirt: <path d="M145 70l-55 30 18 45 27-10v105h90V135l27 10 18-45-55-30q-35 30-70 0Z" fill="#8CCFC2" {...s} />,
  jeans: <><path d="M128 65h104l14 180h-48l-18-120-18 120h-48Z" fill={DENIM} {...s} /><path d="M128 88h104M140 100q4 30 30 22M220 100q-4 30-30 22" fill="none" stroke={ROPE} strokeWidth={3} /></>,
  towel: <><path d="M110 70h140v170H110z" fill="#F2D27A" {...s} /><path d="M110 95h140M110 215h140" stroke={WHITE} strokeWidth={9} /><path d="M118 240v12M138 240v12M158 240v12M178 240v12M198 240v12M218 240v12M238 240v12" {...s} /></>,
  sock: <><path d="M145 60h60v100l48 38q22 22-2 40q-20 14-44-4l-62-52Z" fill="#B9A5DB" {...s} /><path d="M145 82h60M145 96h60" stroke={WHITE} strokeWidth={5} /></>,
  shemagh: <><path d="M180 60l100 100-100 90L80 160Z" fill={WHITE} {...s} /><path d="M125 115l105 95M150 92l105 95M105 137l95 90M235 115l-105 95M210 92l-105 95M255 137l-95 90" stroke="#C9362F" strokeWidth={2} /></>,
  can: <><path d="M130 90v135q50 24 100 0V90" fill={METAL} {...s} /><ellipse cx={180} cy={90} rx={50} ry={16} fill="#9AA2AF" {...s} /><path d="M130 125q50 22 100 0M130 190q50 22 100 0" fill="none" stroke={ML} strokeWidth={3} /></>,
  jar: <><rect x={140} y={65} width={80} height={24} rx={5} fill="#F08A6B" {...s} /><path d="M145 89h70q18 8 18 30v108q0 15-15 15h-76q-15 0-15-15V119q0-22 18-30Z" fill="#D9ECE8" {...s} /><path d="M142 125v95" stroke={WHITE} strokeWidth={8} /></>,
  hanger: <path d="M180 120v-18q0-10 10-14q14-8 6-22q-12-14-28 0M180 120L85 200q-8 12 8 14h174q16-2 8-14Z" fill="none" {...s} strokeWidth={7} />,
  grounds: <><path d="M85 230q30-95 95-105q65 10 95 105Z" fill="#6B4630" {...s} />{dots([[150, 195], [190, 165], [215, 205], [170, 215], [230, 222]], 4, "#3E2718")}</>,
  shell: <><path d="M105 160l18 14 16-18 18 18 14-16q4 65-30 68q-38-6-36-66Z" fill="#F6E7CF" {...s} /><path d="M195 185l14-16 18 16 16-18 16 14q4 55-32 57q-32-2-32-53Z" fill="#F6E7CF" {...s} /></>,
  pits: <>{[[135, 135, -20], [200, 125, 30], [240, 175, -35], [160, 185, 15], [205, 210, -5], [115, 210, 40]].map(([x, y, r]) => <g key={x} transform={`rotate(${r} ${x} ${y})`}><ellipse cx={x} cy={y} rx={30} ry={13} fill="#A9744F" {...s} /><path d={`M${x - 22} ${y}h44`} stroke={INK} strokeWidth={1.5} /></g>)}</>,
  frond: <><path d="M80 235Q180 180 285 75" fill="none" stroke={ROPE} strokeWidth={9} strokeLinecap="round" />{[0, 1, 2, 3, 4, 5, 6].map((i) => { const x = 105 + i * 25, y = 220 - i * 21; return <path key={i} d={`M${x} ${y}q-45-10-55-45q40 8 55 45q30 20 62 12q-25-28-62-12Z`} fill={LEAF} {...s} strokeWidth={2} />; })}</>,
  ac: <><rect x={95} y={55} width={170} height={65} rx={12} fill={WHITE} {...s} /><path d="M112 102h136M112 90h136" stroke={ML} strokeWidth={3} /><path d="M245 120v45h-55v12" fill="none" {...s} stroke={ML} strokeWidth={7} /><path d="M190 183q10 14 0 18q-10-4 0-18Z" fill={WATER} {...s} strokeWidth={2} /><path d="M145 205h90l-10 45h-70Z" fill="#9ED3EE" {...s} /></>,
  tire: <><circle cx={180} cy={160} r={90} fill="#2D3340" {...s} /><circle cx={180} cy={160} r={50} fill="#F4F1EA" {...s} /><circle cx={180} cy={160} r={70} fill="none" stroke="#5A6378" strokeWidth={7} strokeDasharray="12 10" /></>,
  pallet: <>{[100, 140, 180].map((y) => <rect key={y} x={80} y={y} width={200} height={22} fill="#C99A66" {...s} />)}{[88, 169, 250].map((x) => <rect key={x} x={x} y={202} width={22} height={28} fill={KD} {...s} />)}</>,
  sunshade: <><path d="M70 110l37-15 37 15 36-15 36 15 37-15 37 15v110l-37-15-37 15-36-15-36 15-37-15-37 15Z" fill="#D9DEE6" {...s} /><path d="M107 95v110M144 110v110M180 95v110M216 110v110M253 95v110" stroke={ML} strokeWidth={2} /></>,
};

const line = (y: number, c: string, dash: string) => <><path d={`M70 ${y}h220`} stroke={WHITE} strokeWidth={9} /><path d={`M70 ${y}h220`} stroke={c} strokeWidth={4} strokeDasharray={dash} /></>;
const arrow = (d: string) => <><path d={d} fill="none" stroke={WHITE} strokeWidth={10} strokeLinecap="round" /><path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></>;
const drop = (x: number, y: number) => <path key={`${x}-${y}`} d={`M${x} ${y}q12 16 0 22q-12-6 0-22Z`} fill={WATER} {...s} strokeWidth={2} />;
const sprout = <g transform="translate(305 200)"><path d="M0 45V5" stroke={LEAF} strokeWidth={6} /><path d="M0 20q-34 4-40-24q30-6 40 24ZM0 8q30 0 38-30q-32-2-38 30Z" fill={LEAF} {...s} strokeWidth={2} /></g>;
const pile = (c: string) => <><path d="M270 262q10-34 35-36q28 2 40 36Z" fill={c} {...s} strokeWidth={2} />{arrow("M315 195q-5-70-70-90m0 0l20-4m-20 4l12 17")}</>;
const scissors = <g transform="translate(312 160)" fill="none" {...s}><path d="M-26-10L8 8M-26 10L8-8" /><circle cx={17} cy={12} r={9} stroke="#E07A2C" strokeWidth={5} /><circle cx={17} cy={-12} r={9} stroke="#E07A2C" strokeWidth={5} /></g>;

const ACTION: Record<string, ReactNode> = {
  clean: <>{dots([[55, 105], [72, 75], [40, 70]], 11, WHITE)}{drop(52, 160)}{drop(305, 110)}{drop(322, 165)}</>,
  cut: <>{line(160, CUT, "10 7")}{scissors}</>,
  "cut-top": <>{line(112, CUT, "10 7")}<g transform="translate(0 -48)">{scissors}</g></>,
  "cut-bottom": <>{line(212, CUT, "10 7")}<g transform="translate(0 52)">{scissors}</g></>,
  fold: <>{line(160, FOLD, "5 7")}{arrow("M305 95q40 55 0 115m0 0l-1-20m1 20l19-6")}</>,
  mark: <><path d="M80 160h200" stroke={ML} strokeWidth={4} /><g transform="translate(310 150) rotate(-40)"><path d="M-30 0l12-7v14Z" fill={INK} /><rect x={-18} y={-8} width={45} height={16} rx={4} fill="#4B5A82" {...s} strokeWidth={2} /></g></>,
  write: <><path d="M135 165q10-20 20 0t20 0t20 0t20 0" fill="none" stroke={INK} strokeWidth={4} /><g transform="translate(250 140) rotate(-40)"><path d="M-30 0l12-7v14Z" fill={INK} /><rect x={-18} y={-8} width={45} height={16} rx={4} fill="#FFC233" {...s} strokeWidth={2} /></g></>,
  punch: <>{dots([[145, 190], [180, 190], [215, 190]], 7, INK)}<g transform="translate(305 120)"><path d="M-4 0h8v45l-4 9-4-9Z" fill={METAL} {...s} strokeWidth={2} /><rect x={-13} y={-9} width={26} height={9} rx={3} fill={ML} {...s} strokeWidth={2} /></g>{arrow("M290 170l-60 18m0 0l13-13m-13 13l18 6")}</>,
  glue: <><path d="M115 165h130" stroke="#FFC233" strokeWidth={11} strokeLinecap="round" /><g transform="translate(312 135) rotate(30)"><path d="M-4-30h8l3 15h-14Z" fill="#F08A6B" {...s} strokeWidth={2} /><rect x={-13} y={-15} width={26} height={45} rx={6} fill={WHITE} {...s} /></g></>,
  tape: <><path d="M105 165h150" stroke="#F2D27A" strokeWidth={18} /><g transform="translate(312 165)"><circle r={28} fill="#F2D27A" {...s} /><circle r={12} fill={WHITE} {...s} /></g></>,
  tie: <><path d="M85 165q95 24 190 0" fill="none" stroke={ROPE} strokeWidth={8} strokeLinecap="round" /><path d="M180 177q-35-30-36-4t36 4q35-30 36-4t-36 4l-18 34m18-34l18 34" fill="none" stroke={ROPE} strokeWidth={6} strokeLinecap="round" /></>,
  braid: <g fill="none" strokeWidth={7} strokeLinecap="round">{[[-14, "#F08A6B"], [0, DENIM], [14, ROPE]].map(([d, c]) => <path key={c} d={`M${313 + Number(d)} 70q-20 25 0 50t0 50t0 50`} stroke={String(c)} />)}</g>,
  sew: <><path d="M90 168h180" stroke={INK} strokeWidth={4} strokeDasharray="14 9" /><path d="M285 185l40-55" stroke={ML} strokeWidth={6} strokeLinecap="round" /><path d="M321 136q20 25-5 45t-45-13" fill="none" stroke={INK} strokeWidth={2} /></>,
  wrap: arrow("M75 205q-40-80 30-125q75-35 150 0q55 35 40 100m0 0l-13-15m13 15l12-18"),
  flip: arrow("M95 95q85-70 170 0m0 0l-24-2m24 2l-6-22"),
  open: <>{arrow("M110 105l-45-40m0 0l4 22m-4-22l22 4")}{arrow("M250 105l45-40m0 0l-22 4m22-4l-4 22")}</>,
  cap: <>{arrow("M145 48q35-35 70 0m0 0l-18-4m18 4l1-19")}<circle cx={305} cy={80} r={18} fill="#2E9E62" /><path d="M296 80l7 8 13-16" fill="none" stroke={WHITE} strokeWidth={5} /></>,
  shake: <>{arrow("M70 110l-22 30 22 30")}{arrow("M290 110l22 30-22 30")}</>,
  stack: <>{arrow("M310 75v75m0 0l-13-16m13 16l13-16")}<path d="M280 180h60M280 200h60M280 220h60" {...s} strokeWidth={8} stroke={ROPE} /></>,
  spread: <><path d="M40 262h280" stroke="#C99A66" strokeWidth={8} />{arrow("M95 275H50m0 0l13-9m-13 9l13 9")}{arrow("M265 275h45m0 0l-13-9m13 9l-13 9")}</>,
  hang: <><path d="M60 38h240" stroke="#C99A66" strokeWidth={10} strokeLinecap="round" /><path d="M180 40v24" stroke={ROPE} strokeWidth={6} /></>,
  dry: <g transform="translate(305 75)" stroke="#D08A12" strokeWidth={4} strokeLinecap="round"><circle r={18} fill="#FFC233" />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0-26v-9" transform={`rotate(${a})`} />)}</g>,
  plant: sprout,
  color: <><path d="M135 185q45-25 90 0v35q-45 18-90 0Z" fill="#F08A6B" opacity={0.9} /><g transform="translate(305 130) rotate(-45)"><path d="M-40 0q10-14 22-9v18q-12 5-22-9Z" fill="#F08A6B" {...s} strokeWidth={2} /><rect x={-18} y={-7} width={55} height={14} rx={4} fill="#C99A66" {...s} strokeWidth={2} /></g></>,
  "fill-soil": pile(SOIL),
  "fill-sand": pile(SAND),
  "fill-water": <>{drop(235, 50)}{drop(262, 68)}{drop(250, 95)}{arrow("M295 40q-20-20-60 0m0 0l18 4m-18-4l8-17")}</>,
  "fill-bits": <>{dots([[292, 55], [318, 72], [286, 85]], 9, "#F08A6B")}{arrow("M295 105q-20 40-60 45m0 0l16-14m-16 14l19 8")}</>,
  "place:plant": <>{sprout}<path d="M40 262h280" stroke={SOIL} strokeWidth={14} />{arrow("M55 90v110m0 0l-13-16m13 16l13-16")}</>,
  "place:soil": <><path d="M40 262h280" stroke={SOIL} strokeWidth={14} />{arrow("M305 110v120m0 0l-13-16m13 16l13-16")}</>,
  "place:table": <><path d="M40 262h280" stroke="#C99A66" strokeWidth={10} />{arrow("M315 110v120m0 0l-13-16m13 16l13-16")}</>,
  "place:box": <><path d="M262 205v55h85v-55" fill="none" {...s} stroke={KD} strokeWidth={7} />{arrow("M255 70q55 10 50 120m0 0l-13-18m13 18l12-19")}</>,
};
export const ACTIONS_DRAWN = Object.keys(ACTION);

export function BankArt({ shape, action, title }: { shape: string; action?: string; title: string }) {
  return (
    <svg viewBox="0 0 360 290" role="img" aria-label={title} className="mx-auto block w-full" data-art={action ?? "item"}>
      {SHAPE_ART[shape]}
      {action && ACTION[action]}
    </svg>
  );
}
