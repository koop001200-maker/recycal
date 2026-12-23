import { useId, type ReactNode } from "react";
import { C, H, W, cmLabel, type El, type IconName, type ObjKind, type P, type Scene as SceneT } from "@/lib/scene";

type Map = { f: (p: P) => P; k: number };
type ObjEl = Extract<El, { t: "obj" }>;
const id0: Map = { f: (p) => p, k: 1 };
const pt = (p: P) => `${+p[0].toFixed(2)},${+p[1].toFixed(2)}`;

const vs = { vectorEffect: "non-scaling-stroke" as const, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

/* ───── أشكال الأغراض: سنتيمتر، القاعدة عند y=0 والارتفاع سالب ───── */
function Shape({ e }: { e: ObjEl }): ReactNode {
  const w = e.w ?? 10, h = e.h ?? 10;
  const s: Record<ObjKind, () => ReactNode> = {
    jug: () => (
      <>
        <path d="M-7,0 H7 Q8,0 8,-1 V-20.5 C8,-24.5 2.4,-25.5 2.3,-28 V-30 H-2.3 V-28 C-2.4,-25.5 -8,-24.5 -8,-20.5 V-1 Q-8,0 -7,0Z" fill={e.fill ?? C.plastic} stroke={C.plasticLine} strokeWidth={2.2} {...vs} />
        {[-5, -10, -17].map((y) => <path key={y} d={`M-8,${y} Q0,${y + 1.1} 8,${y}`} fill="none" stroke={C.plasticLine} strokeWidth={1.4} opacity={0.55} {...vs} />)}
        <path d="M-6,-3 V-20" stroke="#fff" strokeWidth={5} opacity={0.65} fill="none" {...vs} />
        <path d="M2.3,-28.6 H6.2 Q8.4,-28.4 8,-26 L7.2,-23.2" fill="none" stroke={C.cap} strokeWidth={5} {...vs} />
        {!e.noCap && <rect x={-2.7} y={-32} width={5.4} height={2.6} rx={0.5} fill={C.cap} />}
      </>
    ),
    bottle: () => (
      <>
        <path d="M-2.2,0 Q-1.1,-0.7 0,0 Q1.1,-0.7 2.2,0 Q3,-0.1 3,-1 V-11.5 C3,-14 1.3,-14.6 1.25,-16 V-16.6 H-1.25 V-16 C-1.3,-14.6 -3,-14 -3,-11.5 V-1 Q-3,-0.1 -2.2,0Z" fill={e.fill ?? C.plastic} stroke={C.plasticLine} strokeWidth={2.2} {...vs} />
        {[-3.2, -6, -10].map((y) => <path key={y} d={`M-3,${y} Q0,${y + 0.45} 3,${y}`} fill="none" stroke={C.plasticLine} strokeWidth={1.4} opacity={0.55} {...vs} />)}
        <path d="M-2.1,-1.6 V-11" stroke="#fff" strokeWidth={4} opacity={0.65} fill="none" {...vs} />
        {!e.noCap && <rect x={-1.6} y={-18} width={3.2} height={1.7} rx={0.3} fill={C.cap} />}
      </>
    ),
    can: () => (
      <>
        <path d="M-3.75,-10.6 V-0.3 A3.75,0.6 0 0 0 3.75,-0.3 V-10.6Z" fill={e.fill ?? C.metal} stroke={C.metalLine} strokeWidth={2.2} {...vs} />
        {[-3, -4.2, -5.4, -6.6, -7.8].map((y) => <path key={y} d={`M-3.75,${y} Q0,${y + 0.9} 3.75,${y}`} fill="none" stroke={C.metalLine} strokeWidth={1.3} opacity={0.6} {...vs} />)}
        <path d="M-2.6,-1 V-9.6" stroke="#fff" strokeWidth={6} opacity={0.6} fill="none" {...vs} />
        <ellipse cx={0} cy={-10.6} rx={3.75} ry={0.65} fill="#8E96A3" stroke={C.metalLine} strokeWidth={2.2} {...vs} />
      </>
    ),
    jar: () => (
      <>
        <path d="M-3.2,0 H3.2 Q4,0 4,-0.8 V-9 Q4,-10.4 3.2,-10.8 V-11.6 H-3.2 V-10.8 Q-4,-10.4 -4,-9 V-0.8 Q-4,0 -3.2,0Z" fill={e.fill ?? C.glass} stroke={C.glassLine} strokeWidth={2.2} {...vs} />
        <path d="M-2.9,-1.4 V-9" stroke="#fff" strokeWidth={5} opacity={0.8} fill="none" {...vs} />
        {e.noLid
          ? <ellipse cx={0} cy={-11.6} rx={3.2} ry={0.5} fill="#EEF7F5" stroke={C.glassLine} strokeWidth={2} {...vs} />
          : <rect x={-3.5} y={-13} width={7} height={1.6} rx={0.3} fill={C.coral} stroke="#C4603F" strokeWidth={1.6} {...vs} />}
      </>
    ),
    bag: () => (
      <>
        <path d="M-11.4,0 H11.4 Q12.2,-10 11.8,-20 T12,-37 L9,-38 L5,-37.2 L1,-38 L-4,-37.2 L-8,-38 L-12,-37 Q-11.6,-28 -12,-20 T-11.4,0Z" fill={e.fill ?? C.film} stroke={C.filmLine} strokeWidth={2.2} {...vs} />
        <path d="M-11.9,-13 Q0,-12 11.9,-13 L11.8,-21 Q0,-20 -11.9,-21Z" fill="#F0A24B" opacity={0.85} />
        <path d="M-11.9,-15.2 Q0,-14.2 11.9,-15.2" fill="none" stroke="#fff" strokeWidth={2.5} {...vs} />
        <path d="M-8.5,-3 Q-7.6,-18 -8.8,-34 M7.5,-24 Q8.6,-29 7.6,-34 M4,-3 Q5,-7 4.2,-11" stroke="#fff" strokeWidth={3} fill="none" opacity={0.9} {...vs} />
      </>
    ),
    pizzaOpen: () => (
      <>
        <path d="M-16.5,-9 V-42 H16.5 V-9Z" fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={2.2} {...vs} />
        <path d="M-18.5,-1.5 L-16.5,-9 H16.5 L18.5,-1.5Z" fill={C.kraft} stroke={C.kraftDark} strokeWidth={2.2} {...vs} />
        <path d="M-18.5,-1.5 H18.5 V1.5 H-18.5Z" fill="#C48F52" stroke={C.kraftDark} strokeWidth={2.2} {...vs} />
        {e.oily !== false && <g fill={C.oil} opacity={0.75}><ellipse cx={-6} cy={-5} rx={4.5} ry={1.7} /><ellipse cx={5} cy={-6.3} rx={3} ry={1} /><ellipse cx={8} cy={-3.6} rx={3.4} ry={1.2} /></g>}
      </>
    ),
    pizzaClosed: () => (
      <>
        <path d="M-16.5,-4 L-12,-17 H12 L16.5,-4Z" fill={C.kraftLight} stroke={C.kraftDark} strokeWidth={2.2} {...vs} />
        <path d="M-16.5,-4 H16.5 V0 H-16.5Z" fill={C.kraft} stroke={C.kraftDark} strokeWidth={2.2} {...vs} />
        <path d="M-7,-7 L7,-7.6 L0.6,-14.4Z" fill="#F6CE6B" stroke={C.kraftDark} strokeWidth={2} {...vs} />
        <path d="M-7,-7 L7,-7.6" stroke="#C98237" strokeWidth={6} {...vs} />
        <g fill="#D4573B"><ellipse cx={-1.8} cy={-9} rx={1.1} ry={0.6} /><ellipse cx={2.4} cy={-9.4} rx={1} ry={0.55} /><ellipse cx={0.4} cy={-11.7} rx={0.8} ry={0.45} /></g>
        <path d="M-3,-2 H3" stroke={C.kraftDark} strokeWidth={2} {...vs} />
      </>
    ),
    card: () => w < 0.1 ? null : <rect x={-w / 2} y={-h} width={w} height={h} fill={e.fill ?? C.kraftLight} stroke={C.kraftDark} strokeWidth={2} {...vs} />,
    pot: () => (
      <>
        <path d="M-6,-9 L-4.6,0 H4.6 L6,-9Z" fill={e.fill ?? "#D77E57"} stroke="#A6552F" strokeWidth={2.2} {...vs} />
        <rect x={-6.8} y={-11} width={13.6} height={2.6} rx={0.5} fill={e.fill ?? "#E08E68"} stroke="#A6552F" strokeWidth={2.2} {...vs} />
      </>
    ),
    blob: () => <rect x={-w / 2} y={-h} width={w} height={h} rx={Math.min(w, h) * 0.14} fill={e.fill ?? "#D5D3E4"} stroke="#8C88A8" strokeWidth={2.2} {...vs} />,
  };
  return s[e.kind]();
}

/* ───── أيقونات الأدوات والمواد: حوالي 40 × 40 حول الصفر ───── */
const ICONS: Record<IconName, (c?: string) => ReactNode> = {
  scissors: () => <g stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round"><path d="M-20,-7 L8,5 M-20,7 L8,-5" /><circle cx={14} cy={9} r={6} stroke="#E07A2C" strokeWidth={4} /><circle cx={14} cy={-9} r={6} stroke="#E07A2C" strokeWidth={4} /></g>,
  cutter: () => <g><path d="M-22,3 L-14,-5 H-4 V5 H-22Z" fill="#DDE2EA" stroke={C.ink} strokeWidth={2} /><rect x={-6} y={-6.5} width={28} height={13} rx={4} fill={C.yellow} stroke={C.ink} strokeWidth={2} /><path d="M2,0 H12" stroke={C.ink} strokeWidth={3} strokeLinecap="round" /></g>,
  nail: () => <g><path d="M-3,-16 H3 L2,14 L0,20 L-2,14Z" fill="#AEB5C0" stroke={C.ink} strokeWidth={1.8} /><rect x={-8} y={-20} width={16} height={5} rx={2} fill="#8790A0" stroke={C.ink} strokeWidth={1.8} /></g>,
  glue: () => <g><path d="M-3,-20 H3 L5,-9 H-5Z" fill={C.coral} stroke={C.ink} strokeWidth={2} /><rect x={-9} y={-9} width={18} height={28} rx={4} fill="#fff" stroke={C.ink} strokeWidth={2} /><rect x={-9} y={0} width={18} height={9} fill={C.coral} /></g>,
  tape: () => <g><circle r={17} fill={C.tape} stroke={C.ink} strokeWidth={2} /><circle r={8} fill="#fff" stroke={C.ink} strokeWidth={2} /><path d="M0,17 H24 V11 H12" fill={C.tape} stroke={C.ink} strokeWidth={2} /></g>,
  marker: () => <g><path d="M-22,0 L-13,-4 V4Z" fill={C.ink} /><rect x={-13} y={-5.5} width={33} height={11} rx={3} fill="#4B5A82" stroke={C.ink} strokeWidth={2} /></g>,
  brush: (c) => <g><path d="M-22,0 Q-16,-8 -8,-5 V5 Q-16,8 -22,0Z" fill={c ?? C.coral} stroke={C.ink} strokeWidth={2} /><rect x={-8} y={-5} width={7} height={10} fill="#C3C9D3" stroke={C.ink} strokeWidth={2} /><path d="M-1,-3.5 L22,-2 V2 L-1,3.5Z" fill={C.wood} stroke={C.ink} strokeWidth={2} /></g>,
  drop: (c) => <path d="M0,-12 C6,-3 8,0 8,4 A8,8 0 0 1 -8,4 C-8,0 -6,-3 0,-12Z" fill={c ?? C.water} stroke="#3C89BA" strokeWidth={1.8} />,
  plant: () => <g stroke="#3D7338" strokeWidth={2} strokeLinejoin="round"><path d="M0,20 V-14" fill="none" strokeWidth={3} /><path d="M0,6 C-18,8 -24,-4 -24,-10 C-10,-12 -1,-6 0,6Z" fill={C.leaf} /><path d="M0,0 C16,2 23,-9 23,-17 C10,-18 0,-12 0,0Z" fill="#77B66B" /><path d="M0,-12 C-9,-16 -9,-26 -3,-32 C5,-27 6,-18 0,-12Z" fill={C.leaf} /></g>,
  flower: (c) => <g stroke={C.ink} strokeWidth={1.8}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-15} rx={9} ry={12} transform={`rotate(${a})`} fill={c ?? C.coral} />)}<circle r={7} fill={C.yellow} /></g>,
  phone: () => <g><rect x={-15} y={-28} width={30} height={56} rx={5} fill={C.ink} /><rect x={-12} y={-23} width={24} height={44} rx={2} fill="#9ED3EE" /><circle cy={24.5} r={1.8} fill="#fff" /></g>,
  ball: (c) => <g><circle r={12} fill={c ?? C.coral} stroke={C.ink} strokeWidth={2} /><path d="M-7,-4 Q-4,-8 0,-8" stroke="#fff" strokeWidth={2.5} fill="none" strokeLinecap="round" /></g>,
  led: () => <g><circle cy={-16} r={21} fill={C.yellow} opacity={0.35} /><path d="M-6,-4 C-6,-9 -12,-11 -12,-19 A12,12 0 0 1 12,-19 C12,-11 6,-9 6,-4Z" fill="#FFE08A" stroke="#D08A12" strokeWidth={1.8} /><path d="M-4,-6 V-15 L0,-11 L4,-15 V-6" fill="none" stroke="#D08A12" strokeWidth={1.6} /><rect x={-16} y={-4} width={32} height={13} rx={3} fill="#fff" stroke={C.ink} strokeWidth={2} /><text y={3} textAnchor="middle" dominantBaseline="central" fontSize={9} fontWeight={700} fill={C.ink}>LED</text></g>,
  spool: (c) => <g><rect x={-9} y={-9} width={18} height={18} fill={c ?? C.lilac} stroke={C.ink} strokeWidth={2} /><path d="M-9,-3 H9 M-9,3 H9" stroke={C.ink} strokeWidth={1} opacity={0.5} /><rect x={-12} y={-14} width={24} height={5} rx={2} fill={C.wood} stroke={C.ink} strokeWidth={2} /><rect x={-12} y={9} width={24} height={5} rx={2} fill={C.wood} stroke={C.ink} strokeWidth={2} /></g>,
  pencil: (c) => <g><rect x={-5} y={-24} width={10} height={48} fill={c ?? C.yellow} stroke={C.ink} strokeWidth={2} /><path d="M-5,-24 L0,-36 L5,-24Z" fill="#F4DDB8" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" /><path d="M-1.8,-31.5 L0,-36 L1.8,-31.5Z" fill={C.ink} /></g>,
  hammer: () => <g><rect x={-3.5} y={-12} width={7} height={46} rx={2} fill={C.wood} stroke={C.ink} strokeWidth={2} /><path d="M-16,-24 H9 Q17,-24 19,-15 L9,-12 H-16Z" fill="#8790A0" stroke={C.ink} strokeWidth={2} strokeLinejoin="round" /></g>,
  screwdriver: (c) => <g><rect x={-6} y={-34} width={12} height={27} rx={5} fill={c ?? "#E07A2C"} stroke={C.ink} strokeWidth={2} /><path d="M-2,-7 H2 V26 L3,33 H-3 L-2,26Z" fill="#AEB5C0" stroke={C.ink} strokeWidth={1.8} /></g>,
  check: () => <g><circle r={14} fill="#2E9E62" /><path d="M-7,0 L-2,6 L7,-6" stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>,
  cross: () => <g><circle r={14} fill={C.ink} /><path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#fff" strokeWidth={4} strokeLinecap="round" /></g>,
  bubble: () => <g fill="#fff" stroke="#8FC4DD" strokeWidth={2}><circle r={9} /><circle cx={14} cy={-9} r={5} /><circle cx={-11} cy={-12} r={4} /></g>,
  spark: () => <path d="M0,-12 L3,-3 L12,0 L3,3 L0,12 L-3,3 L-12,0 L-3,-3Z" fill={C.yellow} stroke="#D08A12" strokeWidth={1.4} />,
  sock: (c) => <path d="M-9,-20 H7 V3 L18,11 Q21,20 11,20 H2 Q-3,19 -9,8Z" fill={c ?? C.lilac} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />,
  cable: () => <g fill="none" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round"><path d="M-14,8 C-20,-14 14,-16 13,2 C12,16 -10,14 -8,1 C-6,-8 8,-7 7,1" /><path d="M7,1 V9" strokeWidth={8} stroke="#6B7280" /></g>,
  peel: (c) => <path d="M-15,-3 Q-8,-14 4,-10 Q17,-5 14,6 Q4,-3 -6,3 Q-11,8 -15,-3Z" fill={c ?? "#F0A24B"} stroke="#A9682A" strokeWidth={2} strokeLinejoin="round" />,
  sun: () => <g stroke="#D08A12" strokeWidth={3} strokeLinecap="round"><circle r={10} fill={C.yellow} strokeWidth={2} />{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <path key={a} d="M0,-15 V-20" transform={`rotate(${a})`} />)}</g>,
  button: (c) => <g><circle r={8} fill={c ?? C.coral} stroke={C.ink} strokeWidth={1.8} /><circle cx={-2.6} r={1.4} fill={C.ink} /><circle cx={2.6} r={1.4} fill={C.ink} /></g>,
  photo: () => <g><rect x={-20} y={-30} width={40} height={60} fill="#fff" stroke={C.ink} strokeWidth={2} /><rect x={-16} y={-26} width={32} height={52} fill="#9ED3EE" /><path d="M-16,26 V6 L-5,-6 L5,8 L10,2 L16,10 V26Z" fill="#E3A469" /><circle cx={7} cy={-14} r={5} fill={C.yellow} /></g>,
};

/* ───── الحروف فوق الرسم: نص SVG حقيقي بحدّ أبيض ليبقى مقروءًا ───── */
function Label({ p, text, size = 15, color = C.ink }: { p: P; text: string; size?: number; color?: string }) {
  return (
    <text x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="central" direction="rtl" fontSize={size} fontWeight={700}
      fill={color} stroke="#fff" strokeWidth={5} strokeLinejoin="round" paintOrder="stroke" style={{ fontFamily: "inherit" }}>
      {text}
    </text>
  );
}

function head(from: P, to: P, len: number, spread = 0.45): string {
  const a = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const l = (d: number): P => [to[0] - len * Math.cos(a + d), to[1] - len * Math.sin(a + d)];
  return `M${pt(l(spread))} L${pt(to)} L${pt(l(-spread))}`;
}

function smoothPath(q: P[], closed: boolean): string {
  const n = q.length, at = (i: number) => (closed ? q[(i + n) % n] : q[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${pt(q[0])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C${pt([b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6])} ${pt([c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6])} ${pt(c)}`;
  }
  return d + (closed ? "Z" : "");
}

function Draw({ e, m, uid }: { e: El; m: Map; uid: string }): ReactNode {
  const F = m.f, k = m.k;
  switch (e.t) {
    case "obj": {
      const rot = ((e.rot ?? 0) * Math.PI) / 180, s = e.s;
      const child: Map = {
        k: s,
        f: ([x, h]) => {
          const px = x * s, py = -h * s;
          return [e.x + px * Math.cos(rot) - py * Math.sin(rot), e.y + px * Math.sin(rot) + py * Math.cos(rot)];
        },
      };
      const g = (
        <g transform={`translate(${e.x} ${e.y}) rotate(${e.rot ?? 0}) scale(${s})`}>
          {e.clip && <clipPath id={uid}><polygon points={e.clip.map(([x, h]) => pt([x, -h])).join(" ")} /></clipPath>}
          <g clipPath={e.clip ? `url(#${uid})` : undefined}><Shape e={e} /></g>
        </g>
      );
      return <>{g}{e.els?.map((c, i) => <Draw key={i} e={c} m={child} uid={`${uid}-${i}`} />)}</>;
    }
    case "poly": {
      const q = e.pts.map(F);
      const p = { fill: e.open ? "none" : e.fill ?? "none", stroke: e.stroke ?? "none", strokeWidth: e.sw ?? 2, opacity: e.op, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
      return <path d={e.smooth ? smoothPath(q, !e.open) : `M${q.map(pt).join(" L")}${e.open ? "" : "Z"}`} {...p} />;
    }
    case "ell": {
      const c = F(e.c);
      return <ellipse cx={c[0]} cy={c[1]} rx={e.rx * k} ry={e.ry * k} fill={e.fill ?? "none"} stroke={e.stroke} strokeWidth={e.sw ?? 2} opacity={e.op} />;
    }
    case "rim": {
      const a = F(e.a), b = F(e.b), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
      return <ellipse rx={len / 2} ry={len * (e.flat ?? 0.09)} transform={`translate(${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2}) rotate(${ang})`}
        fill={e.fill ?? "#E6F5FB"} stroke={e.tape ? C.tape : C.plasticLine} strokeWidth={e.tape ? 8 : 2.2} />;
    }
    case "cut": case "fold": case "mark": {
      const d = `M${e.pts.map((p) => pt(F(p))).join(" L")}${e.close ? "Z" : ""}`;
      return (
        <g data-line={e.t}>
          {e.t !== "mark" && <path d={d} fill="none" stroke="#fff" strokeWidth={6} opacity={0.75} />}
          <path d={d} fill="none" stroke={e.t === "cut" ? C.cut : e.t === "fold" ? C.fold : C.mark}
            strokeWidth={e.t === "mark" ? 2.2 : 3.4} strokeDasharray={e.t === "mark" ? undefined : e.t === "cut" ? "9 6" : "4 5"} />
        </g>
      );
    }
    case "arrow": {
      const q = e.pts.map(F), n = q.length;
      const d = n === 3 ? `M${pt(q[0])} Q${pt(q[1])} ${pt(q[2])}` : `M${q.map(pt).join(" L")}`;
      const hd = head(q[n - 2], q[n - 1], 12);
      return <g fill="none" strokeLinecap="round" strokeLinejoin="round" data-line="arrow"><path d={`${d} ${hd}`} stroke="#fff" strokeWidth={8} opacity={0.8} /><path d={`${d} ${hd}`} stroke={C.arrow} strokeWidth={3.6} /></g>;
    }
    case "dim": {
      const a = F(e.a), b = F(e.b), len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const u: P = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], n: P = [-u[1] * (e.side ?? 1), u[0] * (e.side ?? 1)];
      const text = e.label ?? cmLabel(Math.hypot(e.a[0] - e.b[0], e.a[1] - e.b[1]));
      const off = 13 + Math.abs(n[0]) * (text.length * 3.9);
      const tick = (p: P) => `M${pt([p[0] - n[0] * 6, p[1] - n[1] * 6])} L${pt([p[0] + n[0] * 6, p[1] + n[1] * 6])}`;
      const d = `M${pt(a)} L${pt(b)} ${tick(a)} ${tick(b)}`;
      const mid: P = [(a[0] + b[0]) / 2 + n[0] * off, (a[1] + b[1]) / 2 + n[1] * off];
      return <g data-dim={text}><path d={d} stroke="#fff" strokeWidth={5} fill="none" opacity={0.8} /><path d={d} stroke={C.dim} strokeWidth={1.8} fill="none" /><Label p={mid} text={text} /></g>;
    }
    case "lab": return <Label p={F(e.p)} text={e.text} size={e.size} color={e.color} />;
    case "holes": return <g>{e.pts.map((p, i) => { const c = F(p); return <circle key={i} cx={c[0]} cy={c[1]} r={e.r ?? 4} fill={C.ink} stroke="#fff" strokeWidth={1.5} />; })}</g>;
    case "icon": {
      const c = F(e.p);
      return <g transform={`translate(${pt(c)}) rotate(${e.rot ?? 0}) scale(${e.s ?? 1})`}>{ICONS[e.name](e.color)}</g>;
    }
  }
}

export function Scene({ scene, title, className, crop }: { scene: SceneT; title: string; className?: string; crop?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <svg viewBox={crop ?? `0 0 ${W} ${H}`} role="img" aria-label={title} className={className} xmlns="http://www.w3.org/2000/svg">
      {scene.map((e, i) => <Draw key={i} e={e} m={id0} uid={`${uid}-${i}`} />)}
    </svg>
  );
}
