import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, mix} from './kit';
import {Sun} from './parts';

// topic accent: under-eye vein blue; pigment = warm brown; structure = deep shadow
const VEIN = '#8FA6FF';
const PIG = '#A86A4C';
const SHD = '#2B1620';
const SvgD: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={VEIN} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// ---------- crescent path under the eye ----------
const crescent = (cx: number, cy: number, w: number, d: number, inner = 0.35) =>
  `M${cx - w} ${cy} C ${cx - w * 0.6} ${cy + d} ${cx + w * 0.6} ${cy + d} ${cx + w} ${cy} C ${cx + w * 0.55} ${cy + d * inner} ${cx - w * 0.55} ${cy + d * inner} ${cx - w} ${cy} Z`;

// ---------- the eye close-up (opening + loop image) ----------
const EyeMacro: React.FC<{s: number; cx?: number; cy?: number; circ: number; split?: number; scan?: number; glow?: number}> = ({s, cx = 540, cy = 1000, circ, split = 0, scan = 0, glow = 0}) => {
  const blink = (s * 0.31 + 0.2) % 1 > 0.955 ? 0.1 : 1;
  const look = Math.sin(s * 0.7) * 14;
  const eye = `M${cx - 240} ${cy + 10} C ${cx - 150} ${cy - 120} ${cx + 110} ${cy - 140} ${cx + 240} ${cy - 10} C ${cx + 140} ${cy + 90} ${cx - 120} ${cy + 100} ${cx - 240} ${cy + 10} Z`;
  return (
    <g>
      <defs>
        <clipPath id="eyeClip">
          <path d={eye} />
        </clipPath>
        <radialGradient id="irisG" cx="0.45" cy="0.4">
          <stop offset="0" stopColor="#C99A62" />
          <stop offset="0.55" stopColor="#7A4B2E" />
          <stop offset="1" stopColor="#3B2216" />
        </radialGradient>
        <linearGradient id="skinFade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.plumDeep} stopOpacity="1" />
          <stop offset="1" stopColor={C.plumDeep} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="crescG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A4690" />
          <stop offset="0.55" stopColor="#6E4258" />
          <stop offset="1" stopColor="#7A4A3C" />
        </linearGradient>
      </defs>
      <SkinMacro cx={cx} cy={cy + 260} r={0} shape="rect" w={1300} h={1900} seed={4} rim="rgba(0,0,0,0)" />
      <rect x={-200} y={cy - 760} width={W + 400} height={260} fill="url(#skinFade)" />
      {/* soft form shading: brow bone light, cheek light */}
      <ellipse cx={cx - 40} cy={cy - 330} rx={420} ry={120} fill="#FFF3EC" opacity={0.35} filter="url(#blur30)" />
      <ellipse cx={cx + 60} cy={cy + 470} rx={380} ry={160} fill="#FFF3EC" opacity={0.28} filter="url(#blur30)" />
      {/* brow */}
      {Array.from({length: 46}).map((_, i) => {
        const u = i / 45;
        const x = cx - 300 + u * 600;
        const y = cy - 330 - Math.sin(u * Math.PI) * 70 + u * 20;
        return <path key={i} d={`M${x} ${y + 18} q ${18 + u * 14} -18 ${40 + u * 10} -26`} stroke="#4A2A24" strokeWidth={6 - 2 * Math.abs(u - 0.4)} strokeLinecap="round" fill="none" opacity={0.75} />;
      })}
      {/* lid crease + upper lid shadow */}
      <path d={`M${cx - 250} ${cy - 30} C ${cx - 140} ${cy - 200} ${cx + 120} ${cy - 220} ${cx + 260} ${cy - 60}`} stroke="#B07076" strokeWidth={7} fill="none" opacity={0.6} strokeLinecap="round" />
      <ellipse cx={cx} cy={cy - 120} rx={250} ry={70} fill="#B97B80" opacity={0.25} filter="url(#blur12)" />
      {/* the dark circle */}
      <g opacity={circ * (1 - split)}>
        <path d={crescent(cx - 10, cy + 40, 290, 230, 0.4)} fill="url(#crescG)" opacity={1} filter="url(#blur30)" />
        <path d={crescent(cx - 10, cy + 40, 250, 170, 0.45)} fill="url(#crescG)" opacity={0.75} filter="url(#blur12)" />
      </g>
      {/* the three layers of the circle, pulled apart */}
      {split > 0.01 &&
        [
          [VEIN, 0],
          [PIG, 1],
          [SHD, 2],
        ].map(([col, i]) => (
          <path key={i as number} d={crescent(cx - 10, cy + 40 + (i as number) * 70 * split, 260, 170, 0.45)} fill={col as string} opacity={0.6 * split} filter="url(#blur12)" />
        ))}
      {/* eye */}
      <g transform={`translate(0 ${cy}) scale(1 ${blink}) translate(0 ${-cy})`}>
        <path d={eye} fill="#FBF4F2" />
        <g clipPath="url(#eyeClip)">
          <ellipse cx={cx} cy={cy - 60} rx={260} ry={60} fill="#C9A6A6" opacity={0.5} filter="url(#blur12)" />
          <circle cx={cx + look} cy={cy - 20} r={98} fill="url(#irisG)" />
          {Array.from({length: 28}).map((_, i) => {
            const a = (i / 28) * Math.PI * 2;
            return <line key={i} x1={cx + look + Math.cos(a) * 44} y1={cy - 20 + Math.sin(a) * 44} x2={cx + look + Math.cos(a) * 92} y2={cy - 20 + Math.sin(a) * 92} stroke="#E8C48A" strokeWidth={2.5} opacity={0.35} />;
          })}
          <circle cx={cx + look} cy={cy - 20} r={98} fill="none" stroke="#2A1610" strokeWidth={7} />
          <circle cx={cx + look} cy={cy - 20} r={40} fill="#140A08" />
          <circle cx={cx + look - 30} cy={cy - 52} r={16} fill="#fff" opacity={0.92} />
          <circle cx={cx + look + 34} cy={cy + 8} r={7} fill="#fff" opacity={0.6} />
        </g>
        {/* upper lid line + lashes */}
        <path d={`M${cx - 244} ${cy + 12} C ${cx - 150} ${cy - 124} ${cx + 110} ${cy - 144} ${cx + 246} ${cy - 10}`} stroke="#2A1414" strokeWidth={12} fill="none" strokeLinecap="round" />
        {Array.from({length: 22}).map((_, i) => {
          const u = 0.08 + (i / 21) * 0.86;
          const x = cx - 240 + u * 485;
          const y = cy + 10 - Math.sin(u * Math.PI) * 120 - u * 18;
          const ang = -100 + u * 70;
          const r = (ang * Math.PI) / 180;
          return <path key={i} d={`M${x} ${y} q ${Math.cos(r) * 20} ${Math.sin(r) * 30} ${Math.cos(r) * 34 + 10} ${Math.sin(r) * 44}`} stroke="#2A1414" strokeWidth={4.5} fill="none" strokeLinecap="round" />;
        })}
        {/* lower lid rim */}
        <path d={`M${cx - 236} ${cy + 14} C ${cx - 120} ${cy + 96} ${cx + 140} ${cy + 86} ${cx + 238} ${cy - 8}`} stroke="#C58088" strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />
      </g>
      {glow > 0 && <path d={crescent(cx - 10, cy + 40, 290, 230, 0.4)} fill="#FFF4EC" opacity={0.25 * glow} filter="url(#blur30)" />}
      {scan > 0 && scan < 1 && (
        <g>
          <rect x={-60} y={500 + 1150 * scan - 3} width={W + 120} height={6} fill={C.blush} />
          <rect x={-60} y={500 + 1150 * scan - 60} width={W + 120} height={120} fill={C.blush} opacity={0.3} filter="url(#blur12)" />
        </g>
      )}
    </g>
  );
};

// small sleep badge: moon → sun, 8h ✓
const SleepBadge: React.FC<{x: number; y: number; k: number; s: number; day: number}> = ({x, y, k, s, day}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${0.85 + 0.15 * k})`} opacity={k}>
      <rect x={-200} y={-70} width={400} height={140} rx={70} fill="rgba(23,10,16,0.78)" stroke={C.goldHot} strokeWidth={3} />
      <g transform="translate(-122 0)">
        <circle r={38} fill={C.goldHot} opacity={day} />
        <g opacity={1 - day}>
          <circle r={34} fill={C.moon} />
          <circle cx={14} cy={-10} r={30} fill="#2A1A24" />
        </g>
      </g>
      <text x={-58} y={18} fontFamily="Poppins" fontWeight={700} fontSize={52} fill={C.white}>
        8h
      </text>
      <text x={40} y={16} fontFamily="Poppins" fontWeight={600} fontSize={26} fill={C.blush} letterSpacing={3}>
        SLEEP
      </text>
      <path d="M150 -4 l 14 16 l 26 -32" stroke="#9BE3A8" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={day} />
    </g>
  ) : null;

// =============== A: hook — a full night's sleep, the circles stay ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSl = cue('sleep?');
  const push = 1.0 + 0.08 * ease(prog(s, 0, 3.8));
  const day = ease(prog(s, tSl - 0.8, tSl + 0.2));
  return (
    <SvgD cam={camZoom(push, 540, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <EyeMacro s={s} circ={0.85 + 0.15 * Math.sin(s * 3)} />
      <SleepBadge x={540} y={1560} k={ease(prog(s, 1.6, 2.4))} s={s} day={day} />
    </SvgD>
  );
};

// =============== B: sleep is a small part — three other things ===============
// donut of causes (illustrative proportions): sleep shrinks to a small slice, three others light up
const arcSeg = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const p = (a: number, r: number) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  const [x0, y0] = p(a0, r1);
  const [x1, y1] = p(a1, r1);
  const [x2, y2] = p(a1, r0);
  const [x3, y3] = p(a0, r0);
  const big = a1 - a0 > Math.PI ? 1 : 0;
  return `M${x0} ${y0} A ${r1} ${r1} 0 ${big} 1 ${x1} ${y1} L ${x2} ${y2} A ${r0} ${r0} 0 ${big} 0 ${x3} ${y3} Z`;
};
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSm = cue('small');
  const tTh = cue('three');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.5, t0 + 0.4));
  const small = ease(prog(s, tSm - 0.3, tSm + 0.6));
  const cx = 540;
  const cy = 1060;
  const sleepFrac = mix(1, 0.1, small);
  const TAU = Math.PI * 2;
  const start = -Math.PI / 2;
  const sleepEnd = start + TAU * sleepFrac;
  const rest = (TAU * (1 - sleepFrac)) / 3;
  const segs = [
    {col: VEIN, label: 'THIN SKIN', i: 0},
    {col: PIG, label: 'PIGMENT', i: 1},
    {col: '#8A6A7C', label: 'FACE SHAPE', i: 2},
  ];
  return (
    <SvgD cam={camZoom(push, 540, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      {/* the eye from the hook, pushed back and blurred */}
      <g opacity={0.35} filter="url(#blur12)" transform="translate(540 1000) scale(1.25) translate(-540 -1000)">
        <EyeMacro s={s} circ={1} />
      </g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.55} />
      <circle cx={cx} cy={cy} r={520} fill={VEIN} opacity={0.12} filter="url(#blur30)" />
      <g opacity={inK} transform={`translate(${cx} ${cy}) scale(${0.9 + 0.1 * inK}) rotate(${s * 4}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={300} fill="rgba(23,10,16,0.6)" />
        <path d={arcSeg(cx, cy, 190, 330, start + 0.02, sleepEnd - 0.02)} fill={C.moon} opacity={0.9} />
        {segs.map((g) => {
          const lit = ease(prog(s, tTh - 0.2 + g.i * 0.22, tTh + 0.25 + g.i * 0.22));
          const a0 = sleepEnd + rest * g.i;
          return small > 0.05 ? <path key={g.i} d={arcSeg(cx, cy, 190, 330 + 16 * lit, a0 + 0.02, a0 + rest - 0.02)} fill={lit > 0.02 ? g.col : 'rgba(238,221,226,0.32)'} opacity={0.35 + 0.65 * lit} stroke="rgba(255,255,255,0.4)" strokeWidth={2} /> : null;
        })}
      </g>
      {/* centre: moon + SLEEP */}
      <g opacity={inK} transform={`translate(${cx} ${cy})`}>
        <circle r={60} fill={C.moon} />
        <circle cx={24} cy={-16} r={54} fill="#2A1A24" />
      </g>
      {/* labels */}
      {segs.map((g) => {
        const lit = ease(prog(s, tTh - 0.2 + g.i * 0.22, tTh + 0.25 + g.i * 0.22));
        const y = 1530 + g.i * 72;
        return (
          <g key={g.i} opacity={lit}>
            <circle cx={330} cy={y - 12} r={20} fill={g.col} />
            <text x={370} y={y} fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.white} letterSpacing={3}>
              {g.label}
            </text>
          </g>
        );
      })}
      <Chip x={540} y={640} k={inK * (1 - small)} text="SLEEP" color={C.moon} size={34} />
      <Chip x={540} y={640} k={small} text="SLEEP: ONLY A SMALL PART" color={C.goldHot} size={32} />
      <Chip x={540} y={1610} k={small * (1 - ease(prog(s, tTh - 0.4, tTh - 0.1)))} text="ILLUSTRATIVE" color={C.blush} size={24} />
    </SvgD>
  );
};


// vein network for the "thin skin" windows
const veins = (x0: number, y0: number, w: number, h: number, seed: number) => {
  const out: string[] = [];
  for (let i = 0; i < 4; i++) {
    let x = x0 - 20;
    let y = y0 + h * (0.2 + 0.2 * i) + (rand(i + seed) - 0.5) * 40;
    let d = `M${x} ${y}`;
    for (let k = 0; k < 7; k++) {
      x += w / 6;
      y += (rand(i * 13 + k + seed) - 0.5) * 90;
      d += ` Q ${x - w / 12} ${y + (rand(k + i * 3 + seed) - 0.5) * 60} ${x} ${y}`;
    }
    out.push(d);
  }
  return out;
};

const Window: React.FC<{s: number; x: number; y: number; w: number; h: number; cover: number; label: string; seed: number; flow: number; k: number}> = ({s, x, y, w, h, cover, label, seed, flow, k}) => {
  const id = `win${seed}`;
  const vs = veins(x - w / 2, y - h / 2, w, h, seed);
  return (
    <g opacity={k}>
      <defs>
        <clipPath id={id}>
          <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={32} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id})`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="#E3A9A9" />
        {vs.map((d, i) => (
          <g key={i}>
            <path d={d} stroke="#4E5FB8" strokeWidth={26 - i * 3} fill="none" strokeLinecap="round" />
            <path d={d} stroke={VEIN} strokeWidth={12 - i * 1.5} fill="none" strokeLinecap="round" opacity={0.9} />
            <path d={d} stroke="#E4EAFF" strokeWidth={3} fill="none" strokeDasharray="10 40" strokeDashoffset={-s * 90 * flow} opacity={0.8 * flow} />
          </g>
        ))}
        <g opacity={cover}>
          <SkinMacro cx={x} cy={y} r={0} shape="rect" w={w} h={h} seed={seed} rim="rgba(0,0,0,0)" />
        </g>
      </g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={32} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth={4} />
      <text x={x} y={y + h / 2 + 64} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.white} letterSpacing={4}>
        {label}
      </text>
    </g>
  );
};

// =============== C: thin skin — vessels show through, ink under tissue paper ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tTh = cue('thin', 2, 1);
  const tBl = cue('blood');
  const tInk = cue('ink');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const thin = ease(prog(s, tTh - 0.4, tTh + 0.6));
  const flow = ease(prog(s, tBl - 0.3, tBl + 0.4));
  const winOut = ease(prog(s, tInk - 0.6, tInk - 0.15));
  const ink = ease(prog(s, tInk - 0.2, tInk + 0.35));
  const paper = ease(prog(s, tInk + 0.3, tInk + 1.0));
  return (
    <SvgD cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={22} glow={0.35 + 0.2 * thin} bokeh={VEIN} />
      <g opacity={1 - winOut}>
        <Window s={s} x={290} y={1000} w={400} h={560} cover={0.95} label="CHEEK" seed={7} flow={flow} k={inK} />
        <Window s={s} x={790} y={1000} w={400} h={560} cover={0.95 - 0.62 * thin} label="UNDER-EYE" seed={8} flow={flow} k={inK} />
        {/* thickness bars */}
        <g opacity={inK}>
          <rect x={130} y={1380} width={320} height={64} rx={12} fill="url(#epi)" />
          <rect x={630} y={1380 + 44 * thin} width={320} height={64 - 44 * thin} rx={8} fill="url(#epi)" />
          <text x={540} y={1530} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={30} fill={C.blush} letterSpacing={3} opacity={0.9}>
            SKIN THICKNESS (ILLUSTRATIVE)
          </text>
        </g>
      </g>
      {/* ink under tissue paper: blue ink lines, a sheet of tissue that thins */}
      {ink > 0.01 && (
        <g opacity={ink * (1 - ease(prog(s, S(3) - 0.45, S(3) - 0.1)))} transform={`translate(540 1040) scale(${0.92 + 0.08 * ink}) rotate(-3)`}>
          <rect x={-360} y={-330} width={720} height={660} rx={30} fill="#F7EFEA" />
          {Array.from({length: 7}).map((_, i) => {
            let d = `M-290 ${-240 + i * 80}`;
            for (let k = 1; k <= 12; k++) d += ` q 12 ${-30 + rand(i * 9 + k) * 20} 24 ${(rand(i * 5 + k) - 0.5) * 16} t 24 0`;
            return <path key={i} d={d} stroke="#3E57C8" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />;
          })}
          <g transform={`translate(0 ${(1 - paper) * -60})`} opacity={paper}>
            <rect x={-380} y={-350} width={760} height={700} rx={20} fill="#FFFFFF" opacity={mix(0.96, 0.62, ease(prog(s, tInk + 0.4, tInk + 1.2)))} />
            {Array.from({length: 30}).map((_, i) => (
              <path key={i} d={`M${-360 + rand(i) * 720} ${-330 + rand(i * 3) * 660} q ${rand(i * 5) * 120 - 60} ${rand(i * 7) * 120 - 60} ${rand(i * 9) * 200 - 100} ${rand(i * 11) * 40}`} stroke="#E2D4DA" strokeWidth={2.5} fill="none" />
            ))}
          </g>
        </g>
      )}
      <Chip x={540} y={600} k={at(s, tTh, 0.4, 0.3) * (1 - flow)} text="THINNEST SKIN ON YOUR FACE" color={C.white} size={30} />
      <Chip x={540} y={600} k={flow * (1 - ink)} text="BLOOD VESSELS SHOW THROUGH" color={VEIN} size={30} />
      <Chip x={540} y={600} k={paper} text="LIKE INK UNDER TISSUE PAPER" color={C.white} size={30} />
    </SvgD>
  );
};

// =============== D: pigment — melanin settles; sun and rubbing make it darker ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tMe = cue('melanin');
  const tBr = cue('brown');
  const tSun = cue('sun');
  const tRu = cue('rubbing', 3);
  const tDa = cue('darker.');
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, t0 + 1.4));
  const wake = ease(prog(s, tMe - 0.4, tMe + 0.6));
  const mel = 0.25 + 0.45 * ease(prog(s, tMe - 0.2, tBr + 0.4)) + 0.3 * ease(prog(s, tSun, tDa + 0.4));
  const sunK = ease(prog(s, tSun - 0.3, tSun + 0.3));
  const rubK = ease(prog(s, tRu - 0.3, tRu + 0.3));
  const brownK = ease(prog(s, tBr - 0.25, tBr + 0.15));
  const brown = brownK * (0.7 + 0.3 * ease(prog(s, tSun, tDa + 0.4)));
  const TOP = 1000;
  const fx = 640 + Math.cos(s * 6) * 70;
  const fy = TOP - 120 + Math.sin(s * 6) * 26;
  return (
    <SvgD cam={camZoom(push, 540, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={540} cy={760} r={600} fill={C.plum} opacity={0.7} filter="url(#blur30)" />
      <SkinSection s={s} top={TOP} epi={200} seed={5} melanocytes={[150, 330, 520, 720, 900]} wake={wake} melanin={mel} spotX={540} spotK={1} />
      {/* the under-eye circle above, turning brown */}
      <g opacity={ease(prog(s, t0 - 0.3, t0 + 0.4)) * (1 - sunK)}>
        <path d={crescent(540, 700, 230, 170, 0.45)} fill="#7E5A78" opacity={0.85} />
        <path d={crescent(540, 700, 230, 170, 0.45)} fill={PIG} opacity={brown} />
        <path d={crescent(540, 700, 230, 170, 0.45)} fill="none" stroke="rgba(255,255,255,0.45)" strokeWidth={3} />
      </g>
      {/* brown haze at the surface */}
      <ellipse cx={540} cy={TOP + 40} rx={480} ry={70} fill={PIG} opacity={0.45 * brown} filter="url(#blur30)" />
      <text x={56} y={TOP + 290} fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white} letterSpacing={4} opacity={0.9 * wake}>
        MELANIN · PIGMENT CELLS
      </text>
      {/* sun */}
      <g opacity={sunK}>
        <Sun x={190} y={640} s={s} k={1} />
        {[0, 1, 2].map((i) => (
          <line key={i} x1={240 + i * 30} y1={700 + i * 10} x2={420 + i * 160} y2={TOP - 20} stroke={C.goldHot} strokeWidth={7} strokeLinecap="round" opacity={0.7} strokeDasharray="22 18" strokeDashoffset={-s * 120} />
        ))}
      </g>
      {/* fingertip rubbing */}
      {rubK > 0.01 && (
        <g opacity={rubK}>
          <ellipse cx={640} cy={TOP - 120} rx={110} ry={40} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="20 16" strokeDashoffset={-s * 80} opacity={0.75} />
          <g transform={`translate(${fx} ${fy}) rotate(-20)`}>
            <path d="M-46 -260 L -46 -20 Q -46 34 0 34 Q 46 34 46 -20 L 46 -260 Z" fill="#E9B3AA" stroke="#B9737F" strokeWidth={4} />
            <path d="M-30 -40 Q 0 -70 30 -40 Q 30 10 0 14 Q -30 10 -30 -40 Z" fill="#F7D9D2" stroke="#C98892" strokeWidth={3} />
          </g>
        </g>
      )}
      <Chip x={540} y={900} k={wake * (1 - brownK)} text="EXTRA MELANIN" color="#E0A27F" size={32} />
      <Chip x={540} y={900} k={brownK * (1 - sunK)} text="A BROWN SHADOW" color="#E0A27F" size={32} />
      <Chip x={540} y={600} k={sunK} text="SUN + RUBBING = DARKER" color={C.goldHot} size={32} />
    </SvgD>
  );
};

// =============== E: face shape — a hollow catches a shadow, like a dent in a pillow ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSh = cue('shape');
  const tHo = cue('hollow');
  const tSd = cue('shadow,', 4);
  const tPi = cue('pillow.');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const hol = ease(prog(s, tHo - 0.4, tHo + 0.6));
  const shad = ease(prog(s, tSd - 0.6, tSd + 0.4));
  const pil = ease(prog(s, tPi - 0.9, tPi + 0.1));
  // lit surface seen at a low angle: light comes from above
  const surf = (u: number) => {
    const dip = Math.exp(-Math.pow((u - 0.5) / 0.12, 2)) * 150 * (0.35 + 0.65 * hol);
    return 980 + dip - 40 * Math.sin(u * Math.PI);
  };
  let d = `M -60 1500 L -60 ${surf(0)}`;
  for (let i = 0; i <= 80; i++) d += ` L ${-60 + (1200 * i) / 80} ${surf(i / 80).toFixed(1)}`;
  d += ` L 1140 1500 Z`;
  const lightX = 860;
  return (
    <SvgD cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={41} glow={0.3} bokeh={C.goldHot} />
      <g opacity={inK * (1 - pil)}>
        {/* light source */}
        <circle cx={lightX} cy={560} r={160} fill={C.goldHot} opacity={0.35} filter="url(#blur30)" />
        <circle cx={lightX} cy={560} r={46} fill={C.goldHot} />
        {[0.22, 0.34, 0.46, 0.62, 0.78].map((u, i) => (
          <line key={i} x1={lightX} y1={600} x2={-60 + 1200 * u} y2={surf(u) - 10} stroke={C.goldHot} strokeWidth={4} opacity={0.35} strokeDasharray="14 14" strokeDashoffset={-s * 60} />
        ))}
        <path d={d} fill="url(#epi)" />
        <path d={d} fill="#C27E84" opacity={0.25} />
        {/* shadow in the hollow */}
        <ellipse cx={490} cy={surf(0.46) - 10} rx={170} ry={70} fill={SHD} opacity={0.85 * shad} filter="url(#blur12)" />
        <ellipse cx={490} cy={surf(0.46)} rx={260} ry={110} fill={SHD} opacity={0.4 * shad} filter="url(#blur30)" />
        <ellipse cx={720} cy={surf(0.7) - 20} rx={160} ry={40} fill="#FFF4EC" opacity={0.5} filter="url(#blur12)" />
        <text x={150} y={surf(0.1) - 60} fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={3}>
          LOWER LID
        </text>
        <text x={940} y={surf(0.92) - 60} textAnchor="end" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={3}>
          CHEEK
        </text>
      </g>
      {/* pillow with a dent */}
      {pil > 0.01 && (
        <g opacity={pil} transform={`translate(540 ${mix(1180, 1060, pil)})`}>
          <circle cx={300} cy={-420} r={150} fill={C.goldHot} opacity={0.3} filter="url(#blur30)" />
          <circle cx={300} cy={-420} r={40} fill={C.goldHot} />
          <path d="M-400 -120 C -420 -260 -300 -300 0 -280 C 300 -300 420 -260 400 -120 C 430 40 420 180 380 230 C 200 270 -200 270 -380 230 C -420 180 -430 40 -400 -120 Z" fill="#F4EAF0" stroke="#CBB4C0" strokeWidth={4} />
          <path d="M-400 -120 C -420 -260 -300 -300 0 -280 C 300 -300 420 -260 400 -120" stroke="#fff" strokeWidth={10} fill="none" opacity={0.7} />
          <ellipse cx={-30} cy={-10} rx={200} ry={110} fill={SHD} opacity={0.5} filter="url(#blur30)" />
          <ellipse cx={-50} cy={-30} rx={150} ry={70} fill="#7A5A68" opacity={0.55} filter="url(#blur12)" />
        </g>
      )}
      <Chip x={540} y={600} k={at(s, tSh, 0.3, 0.3) * (1 - hol)} text="FACE SHAPE" color={C.white} size={32} />
      <Chip x={540} y={600} k={hol * (1 - shad)} text="A SMALL HOLLOW" color={C.blush} size={32} />
      <Chip x={540} y={600} k={shad * (1 - pil)} text="LIGHT FROM ABOVE → SHADOW" color={C.goldHot} size={30} />
      <Chip x={540} y={600} k={pil} text="LIKE A DENT IN A PILLOW" color={C.blush} size={30} />
    </SvgD>
  );
};

// =============== F: the study — 483 women, 72% family history, sleep: no link ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tN = cue('483');
  const t72 = cue('72%');
  const tFa = cue('family,');
  const tSl = cue('sleep', 5);
  const tNo = cue('no');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const nK = at(s, tN, 0.3, 0.3);
  const lit = easeOut(prog(s, t72 - 0.1, t72 + 1.1));
  const v = Math.round(72 * lit);
  const famK = at(s, tFa, 0.3, 0.4);
  const plot = ease(prog(s, tSl - 0.4, tSl + 0.4));
  const noK = at(s, tNo, 0.3, 0.3);
  const gy = mix(1060, 860, plot);
  const sc = mix(1, 0.66, plot);
  return (
    <SvgD cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} glow={0.35 + 0.2 * lit} bokeh={VEIN} />
      <Chip x={540} y={560} k={nK} text="483 WOMEN" color={VEIN} size={34} />
      <g opacity={inK} transform={`translate(540 ${gy}) scale(${sc})`}>
        {Array.from({length: 100}).map((_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const on = i < v;
          const x = -405 + c * 90;
          const y = -360 + r * 80;
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle cy={-14} r={13} fill={on ? VEIN : 'rgba(238,221,226,0.25)'} />
              <path d="M-20 22 Q -20 2 0 2 Q 20 2 20 22 Z" fill={on ? VEIN : 'rgba(238,221,226,0.25)'} />
            </g>
          );
        })}
        <g transform="translate(0 500)" opacity={ease(prog(s, t72 - 0.2, t72 + 0.2))}>
          <rect x={-200} y={-80} width={400} height={130} rx={65} fill={C.blush} />
          <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={84} fill={C.plum}>
            {v}%
          </text>
        </g>
      </g>
      <Chip x={540} y={mix(1665, 1290, plot)} k={famK} text="DARK CIRCLES RUN IN THE FAMILY" color={VEIN} size={28} />
      {/* sleep vs darkness: flat */}
      {plot > 0.01 && (
        <g opacity={plot}>
          <line x1={200} y1={1600} x2={900} y2={1600} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
          <line x1={200} y1={1600} x2={200} y2={1380} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
          <text x={550} y={1645} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.blush} letterSpacing={3}>
            SLEEP HABITS →
          </text>
          <text x={180} y={1490} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.blush} letterSpacing={3} transform="rotate(-90 180 1490)">
            DARKNESS
          </text>
          {Array.from({length: 26}).map((_, i) => (
            <circle key={i} cx={230 + rand(i * 3) * 640} cy={1490 + (rand(i * 7) - 0.5) * 120} r={8} fill={C.blush} opacity={0.6} />
          ))}
          <line x1={230} y1={1490} x2={230 + 640 * ease(prog(s, tNo - 0.3, tNo + 0.5))} y2={1490} stroke={C.goldHot} strokeWidth={8} strokeLinecap="round" />
          <Pill x={720} y={1400} k={noK} text="NO LINK" color={C.plum} fill={C.goldHot} size={30} />
        </g>
      )}
      <CiteB text="Matsui et al., An Bras Dermatol, 2015 · illustrative plot" k={inK} y={1720} />
    </SvgD>
  );
};

// =============== G: what helps — on the same under-eye ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tGu = cue('guilt.');
  const tSu = cue('sunscreen');
  const tRu = cue('rubbing', 6);
  const tDa = cue('damp');
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(7)));
  const guilt = at(s, tGu, 0.3, 0.3);
  const drop = ease(prog(s, tGu + 0.2, tSu - 0.1));
  const spf = ease(prog(s, tSu - 0.2, tSu + 0.7));
  const ru = ease(prog(s, tRu - 0.5, tRu + 0.1));
  const block = at(s, tRu + 0.1, 0.1, 0.3);
  const ruOut = ease(prog(s, tDa - 0.9, tDa - 0.4));
  const cloth = ease(prog(s, tDa - 0.3, tDa + 0.5));
  const cx = 540;
  const cy = 1000;
  // swipe of sunscreen along the under-eye arc
  let swipe = '';
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    if (u > spf) break;
    const x = cx - 250 + 500 * u;
    const y = cy + 120 + Math.sin(u * Math.PI) * 70;
    swipe += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  return (
    <SvgD cam={camZoom(push, 540, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <EyeMacro s={s} cy={cy} circ={0.9 - 0.25 * cloth} />
      {/* 8h pill crossed out and dropped */}
      <g transform={`translate(0 ${drop * 500})`} opacity={1 - drop}>
        <SleepBadge x={540} y={1560} k={1} s={s} day={1} />
        <line x1={330} y1={1620} x2={330 + 420 * guilt} y2={1500} stroke={C.uvb} strokeWidth={12} strokeLinecap="round" opacity={guilt > 0.03 ? 1 : 0} />
      </g>
      {/* sunscreen swipe */}
      {spf > 0.01 && (
        <g opacity={1 - 0.6 * cloth}>
          <path d={swipe} stroke="#FFFFFF" strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.65} filter="url(#blur4)" />
          <path d={swipe} stroke="#FFF8F0" strokeWidth={18} fill="none" strokeLinecap="round" opacity={0.85} />
        </g>
      )}
      {/* finger comes in to rub — blocked */}
      {ru * (1 - ruOut) > 0.01 && (
        <g opacity={ru * (1 - ruOut)}>
          <g transform={`translate(${mix(1100, 820, ru)} ${mix(1500, 1230, ru)}) rotate(-40)`}>
            <path d="M-50 -20 L -50 300 L 50 300 L 50 -20 Q 50 -70 0 -70 Q -50 -70 -50 -20 Z" fill="#E9B3AA" stroke="#B9737F" strokeWidth={4} />
            <path d="M-32 -24 Q 0 -60 32 -24 L 32 16 Q 0 28 -32 16 Z" fill="#F7D9D2" stroke="#C98892" strokeWidth={3} />
          </g>
          <g transform="translate(760 1160)" opacity={block}>
            <circle r={70} fill="rgba(23,10,16,0.8)" stroke={C.uvb} strokeWidth={8} />
            <line x1={-50} y1={50} x2={50} y2={-50} stroke={C.uvb} strokeWidth={12} strokeLinecap="round" />
          </g>
        </g>
      )}
      {/* cool damp cloth */}
      {cloth > 0.01 && (
        <g opacity={cloth} transform={`translate(${cx} ${mix(1400, 1240, cloth)})`}>
          <ellipse rx={330} ry={150} fill="#BFD8FF" opacity={0.35} filter="url(#blur30)" />
          <path d="M-280 -60 Q -140 -110 0 -70 Q 140 -110 280 -60 Q 300 20 280 90 Q 140 50 0 90 Q -140 50 -280 90 Q -300 20 -280 -60 Z" fill="#E4EEFF" stroke="#9FB8E8" strokeWidth={4} />
          {Array.from({length: 7}).map((_, i) => (
            <path key={i} d={`M${-240 + i * 80} -50 Q ${-220 + i * 80} 10 ${-240 + i * 80} 70`} stroke="#B6C9EE" strokeWidth={4} fill="none" opacity={0.7} />
          ))}
          {Array.from({length: 10}).map((_, i) => {
            const ph = (s * 0.5 + rand(i)) % 1;
            return <circle key={i} cx={-260 + rand(i * 3) * 520} cy={-80 - ph * 140} r={5 + rand(i * 5) * 5} fill="#fff" opacity={0.8 * (1 - ph)} />;
          })}
        </g>
      )}
      <Chip x={540} y={1700} k={guilt * (1 - spf)} text="NO SLEEP GUILT" color={C.white} size={32} />
      <Chip x={540} y={1700} k={spf * (1 - ru)} text="SUNSCREEN AROUND THE EYES" color={C.goldHot} size={30} />
      <Chip x={540} y={1700} k={ru * (1 - cloth)} text="STOP RUBBING" color={C.uvb} size={32} />
      <Chip x={540} y={1700} k={cloth} text="COOL, DAMP CLOTH" color={VEIN} size={32} />
      <CiteB text="Mayo Clinic, 2025 · Sarkar et al., J Clin Aesthet Dermatol, 2016" k={spf} y={1785} />
    </SvgD>
  );
};

// =============== H: loop — the same eye, not a sleep score; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tSc = cue('score.');
  const tSk = cue('skin,', 7);
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const split = ease(prog(s, tSk - 0.5, tSk + 0.4)) * 0.7;
  const scan = prog(s, tSk + 0.2, tGlowi + 0.7);
  return (
    <>
      <SvgD cam={camZoom(push, 540, 1050)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
        <EyeMacro s={s} circ={0.9} split={split} scan={scan} glow={scan} />
        <SleepBadge x={540} y={1560} k={1 - at(s, tSc, 0.3, 0.4)} s={s} day={1} />
        <Chip x={540} y={1560} k={at(s, tSc, 0.3, 0.4) * (1 - at(s, tSk, 0.4, 0.3))} text="NOT A SLEEP SCORE" color={C.white} size={34} />
        <Chip x={540} y={1560} k={at(s, tSk, 0.4, 0.3) * (1 - cardK)} text="MOSTLY YOUR SKIN" color={VEIN} size={34} />
      </SvgD>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};


export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
