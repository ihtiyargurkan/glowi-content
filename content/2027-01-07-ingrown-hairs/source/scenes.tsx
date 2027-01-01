import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, Tile, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, mix} from './kit';

// topic accent: razor steel-periwinkle; hair dark; bump red
const STEEL = '#AFC3F0';
const HAIR = '#3A1D20';
const SvgI: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={STEEL} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));
const on = (s: number, t: number) => ease(prog(s, t - 0.5, t - 0.1)); // label fully on by the word

const IDefs = () => (
  <defs>
    <linearGradient id="bladeG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#8E9BB8" />
      <stop offset="0.4" stopColor="#F4F7FF" />
      <stop offset="1" stopColor="#7C88A6" />
    </linearGradient>
    <linearGradient id="handleG" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#5B4A6E" />
      <stop offset="0.5" stopColor="#9B86B8" />
      <stop offset="1" stopColor="#4B3A5E" />
    </linearGradient>
    <radialGradient id="bumpG">
      <stop offset="0" stopColor="#E8364F" stopOpacity="0.9" />
      <stop offset="0.6" stopColor="#E8364F" stopOpacity="0.45" />
      <stop offset="1" stopColor="#E8364F" stopOpacity="0" />
    </radialGradient>
    <linearGradient id="hairCyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#1E0E10" />
      <stop offset="0.35" stopColor="#6A3E38" />
      <stop offset="0.55" stopColor="#4A2A2A" />
      <stop offset="1" stopColor="#1A0B0D" />
    </linearGradient>
    <linearGradient id="strawCyl" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#D99AAE" />
      <stop offset="0.4" stopColor="#FBE3EA" />
      <stop offset="1" stopColor="#C9859A" />
    </linearGradient>
    <linearGradient id="topFadeI" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.plumDeep} stopOpacity="1" />
      <stop offset="1" stopColor={C.plumDeep} stopOpacity="0" />
    </linearGradient>
  </defs>
);

// razor seen from the side/top; head centred at 0,0
const Razor: React.FC<{x: number; y: number; rot?: number; sc?: number; o?: number}> = ({x, y, rot = 0, sc = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={30} rx={170} ry={24} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <rect x={-22} y={-10} width={44} height={420} rx={22} fill="url(#handleG)" />
    <rect x={-160} y={-50} width={320} height={70} rx={20} fill="#3E2F4C" />
    <rect x={-150} y={-42} width={300} height={22} rx={6} fill="url(#bladeG)" />
    <rect x={-150} y={-14} width={300} height={22} rx={6} fill="url(#bladeG)" opacity={0.85} />
    <rect x={-150} y={-42} width={300} height={5} rx={2} fill="#fff" opacity={0.8} />
  </g>
);

// skin close-up with bumps (opening + loop). bumps 0..1, stubble 0..1
const bumpPts = [
  [300, 1080], [520, 1180], [720, 1040], [420, 1380], [650, 1420], [820, 1300], [260, 1560], [560, 1620],
] as const;
const Closeup: React.FC<{s: number; bumps: number; scan?: number; stubble?: number}> = ({s, bumps, scan = 0, stubble = 1}) => (
  <g>
    <SkinMacro cx={540} cy={1200} r={0} shape="rect" w={1300} h={1600} seed={17} rim="rgba(0,0,0,0)" />
    <rect x={-200} y={380} width={W + 400} height={240} fill="url(#topFadeI)" />
    <ellipse cx={700} cy={900} rx={420} ry={200} fill="#FFF3EC" opacity={0.25} filter="url(#blur30)" />
    {/* stubble dots */}
    <g opacity={stubble}>
      {Array.from({length: 90}).map((_, i) => {
        const x = 60 + rand(i * 3 + 7) * 960;
        const y = 760 + rand(i * 5 + 7) * 1100;
        return <path key={i} d={`M${x} ${y} l ${6 + rand(i) * 6} ${-4 - rand(i * 2) * 4}`} stroke={HAIR} strokeWidth={4} strokeLinecap="round" opacity={0.55} />;
      })}
    </g>
    {bumpPts.map(([x, y], i) => {
      const k = clamp(bumps * 1.5 - i * 0.06);
      if (k < 0.01) return null;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
          <circle r={70} fill="url(#bumpG)" />
          <circle r={26} fill="#E25A6C" opacity={0.85} />
          <circle cx={-8} cy={-9} r={8} fill="#fff" opacity={0.5} />
          {/* trapped curl under the surface */}
          <path d="M-30 10 C -30 -30 30 -30 26 6 C 22 30 -6 26 -8 6" stroke={HAIR} strokeWidth={4} fill="none" opacity={0.7} />
        </g>
      );
    })}
    {scan > 0 && scan < 1 && (
      <g>
        <rect x={-60} y={560 + 1150 * scan - 3} width={W + 120} height={6} fill={C.blush} />
        <rect x={-60} y={560 + 1150 * scan - 60} width={W + 120} height={120} fill={C.blush} opacity={0.3} filter="url(#blur12)" />
      </g>
    )}
  </g>
);

// =============== A: hook — razor glides, bumps pop up ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tIn = cue('ingrown');
  const push = 1.0 + 0.08 * ease(prog(s, 0, 2.8));
  const sweep = prog(s, -0.9, 1.6);
  const bumps = 0.3 + 0.7 * ease(prog(s, tIn - 0.3, tIn + 0.7));
  return (
    <SvgI cam={camZoom(push, 540, 1200)}>
      <IDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <Closeup s={s} bumps={bumps} />
      <Razor x={mix(-120, 1180, ease(sweep))} y={mix(900, 1500, ease(sweep))} rot={-60} sc={0.9} o={1 - prog(s, 1.6, 2.0)} />
      <Chip x={540} y={1770} k={ease(prog(s, tIn - 0.3, tIn + 0.2))} text="INGROWN HAIRS" color="#FF8A9A" size={32} />
    </SvgI>
  );
};

// follicle + hair in a cross-section: hair path drawn from the bulb
const Follicle: React.FC<{x: number; top: number; depth?: number; glow?: number}> = ({x, top, depth = 520, glow = 0}) => (
  <g>
    <path d={`M${x - 34} ${top} C ${x - 40} ${top + depth * 0.5} ${x - 70} ${top + depth * 0.8} ${x - 80} ${top + depth} L ${x - 20} ${top + depth} C ${x - 10} ${top + depth * 0.8} ${x + 20} ${top + depth * 0.5} ${x + 26} ${top} Z`} fill="#6E2B3C" opacity={0.8} />
    <ellipse cx={x - 50} cy={top + depth + 10} rx={48} ry={36} fill="#8E4257" />
    {glow > 0.01 && <ellipse cx={x} cy={top + 80} rx={160} ry={120} fill="url(#bumpG)" opacity={glow} />}
  </g>
);

// =============== B: closer isn't always better ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tCl = cue('closer');
  const tPr = cue('problem.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const TOP = 920;
  const hx = 540;
  const cut = ease(prog(s, tCl - 0.2, tCl + 1.2)); // blade moves down to the skin
  const bladeY = mix(TOP - 250, TOP - 6, cut);
  const prob = ease(prog(s, tPr - 0.4, tPr + 0.3));
  const hairTop = Math.max(bladeY, TOP - 250);
  return (
    <SvgI cam={camZoom(push, 540, 1150)}>
      <IDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={540} cy={700} r={480} fill={C.plum} opacity={0.6} filter="url(#blur30)" />
      <SkinSection s={s} top={TOP} epi={200} seed={7} />
      <Follicle x={hx} top={TOP} glow={prob} />
      {/* hair shaft */}
      <path d={`M${hx - 50} ${TOP + 520} C ${hx - 30} ${TOP + 300} ${hx - 6} ${TOP + 120} ${hx} ${TOP}`} stroke={HAIR} strokeWidth={22} fill="none" strokeLinecap="round" />
      <line x1={hx} y1={TOP} x2={hx + 4} y2={hairTop} stroke={HAIR} strokeWidth={22} strokeLinecap="butt" />
      {/* cut-off part falling */}
      {cut > 0.05 && <line x1={hx + 30 + 60 * cut} y1={TOP - 250 + 200 * cut} x2={hx + 40 + 60 * cut} y2={TOP - 250 + 200 * cut - (bladeY - (TOP - 250))} stroke={HAIR} strokeWidth={22} opacity={1 - cut} />}
      {/* blade */}
      <g transform={`translate(${hx - 280} ${bladeY})`}>
        <path d="M0 -18 L 300 -18 L 330 0 L 300 18 L 0 18 Z" fill="url(#bladeG)" stroke="#5B667E" strokeWidth={3} />
        <rect x={-260} y={-34} width={270} height={68} rx={16} fill="url(#handleG)" />
      </g>
      {/* closeness gauge */}
      <g transform="translate(900 820)">
        <rect x={-24} y={-200} width={48} height={400} rx={24} fill="rgba(23,10,16,0.7)" stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        <rect x={-16} y={192 - 384 * cut} width={32} height={384 * cut} rx={16} fill={prob > 0.5 ? C.uvb : STEEL} />
        <rect x={-110} y={212} width={220} height={54} rx={27} fill="rgba(23,10,16,0.85)" />
        <text x={0} y={250} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.white} letterSpacing={2}>
          CLOSENESS
        </text>
      </g>
      <Chip x={540} y={600} k={on(s, tCl) * (1 - prob)} text="A CLOSER SHAVE…" color={C.white} size={34} />
      <Chip x={540} y={600} k={prob} text="…CAN BE THE PROBLEM" color={C.uvb} size={32} />
    </SvgI>
  );
};

// =============== C: razor cuts at an angle — sharp tip like a cut straw ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tAn = cue('angle,');
  const tSh = cue('sharp', 2);
  const tSt = cue('straw.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const slash = ease(prog(s, tAn - 0.5, tAn + 0.1));
  const sep = ease(prog(s, tAn, tAn + 0.6));
  const shine = ease(prog(s, tSh - 0.3, tSh + 0.3));
  const straw = ease(prog(s, tSt - 0.5, tSt - 0.05));
  // big hair cylinder, vertical, cut on a diagonal at y=900
  const hx = straw > 0 ? mix(540, 340, straw) : 540;
  const cyl = (x: number, col: string, hi: string, label?: string, lk = 1) => (
    <g transform={`translate(${x} 0)`}>
      <path d={`M-70 1650 L -70 ${980 + 0} L 70 ${860} L 70 1650 Z`} fill={col} />
      <path d={`M-70 1650 L -70 980 L -40 955`} stroke={hi} strokeWidth={10} fill="none" opacity={0.5} />
      {label === 'HAIR' || col.includes('hair')
        ? Array.from({length: 12}).map((_, i) => <path key={i} d={`M-70 ${1040 + i * 50} Q 0 ${1020 + i * 50} 70 ${1040 + i * 50 - 10}`} stroke="#A0705F" strokeWidth={3} fill="none" opacity={0.35} />)
        : null}
      <ellipse cx={0} cy={920} rx={78} ry={24} transform={`rotate(-40 0 920)`} fill={hi} opacity={0.55} />
      {label && (
        <text y={1730} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={3} opacity={lk}>
          {label}
        </text>
      )}
    </g>
  );
  return (
    <SvgI cam={camZoom(push, 540, 1150)}>
      <IDefs />
      <Bg s={s} seed={31} cy={1100} glow={0.35} bokeh={STEEL} />
      <g opacity={inK}>
        {/* cut-off top sliding away */}
        <g transform={`translate(${hx + 160 * sep} ${-120 * sep})`} opacity={1 - sep}>
          <path d="M-70 980 L 70 860 L 70 640 L -70 640 Z" fill={HAIR} />
        </g>
        {cyl(hx, 'url(#hairCyl)', '#8A5A50', straw > 0.3 ? 'HAIR' : undefined, straw)}
        {/* sharp tip glint */}
        <g opacity={shine} transform={`translate(${hx + 70} 860)`}>
          <circle r={40 + 8 * Math.sin(s * 6)} fill="#fff" opacity={0.5} filter="url(#blur12)" />
          <path d="M-30 0 L 30 0 M0 -30 L 0 30" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
        </g>
        {/* blade slash */}
        {slash > 0.01 && slash < 1 && <line x1={hx - 200} y1={1100 - 0} x2={mix(hx - 200, hx + 220, slash)} y2={mix(1100, 748, slash)} stroke="#fff" strokeWidth={8} strokeLinecap="round" opacity={1 - slash * 0.3} />}
        {/* straw */}
        {straw > 0.01 && <g opacity={straw}>{cyl(760, 'url(#strawCyl)', '#FFFFFF', 'CUT STRAW', 1)}</g>}
      </g>
      <Chip x={540} y={600} k={on(s, tAn) * (1 - on(s, tSh))} text="CUT AT AN ANGLE" color={C.white} size={34} />
      <Chip x={540} y={600} k={on(s, tSh) * (1 - straw)} text="SHARP TIP" color={STEEL} size={36} />
      <Chip x={540} y={600} k={straw} text="LIKE A CUT STRAW" color={STEEL} size={34} />
    </SvgI>
  );
};

// =============== D: curly hair curves back and pierces the skin ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tCu = cue('curve,');
  const tPi = cue('pierces');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const TOP = 920;
  const hx = 430;
  const grow = ease(prog(s, t0 - 0.2, tPi + 0.1));
  const hit = ease(prog(s, tPi - 0.15, tPi + 0.3));
  const hairD = `M${hx - 50} ${TOP + 520} C ${hx - 30} ${TOP + 300} ${hx - 6} ${TOP + 120} ${hx} ${TOP} C ${hx + 20} ${TOP - 220} ${hx + 300} ${TOP - 260} ${hx + 300} ${TOP - 80} C ${hx + 300} ${TOP - 20} ${hx + 270} ${TOP + 30} ${hx + 250} ${TOP + 70}`;
  const tipX = hx + 250;
  const tipY = TOP + 70;
  return (
    <SvgI cam={camZoom(push, 560, 1100)}>
      <IDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={560} cy={700} r={480} fill={C.plum} opacity={0.6} filter="url(#blur30)" />
      <SkinSection s={s} top={TOP} epi={200} seed={9} />
      <Follicle x={hx} top={TOP} />
      <path d={hairD} stroke={HAIR} strokeWidth={22} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - (0.38 + 0.62 * grow)} />
      <path d={hairD} stroke="#8A5A50" strokeWidth={6} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - (0.38 + 0.62 * grow)} opacity={0.6} transform="translate(-4 -4)" />
      {hit > 0.01 && (
        <g opacity={hit}>
          <circle cx={tipX} cy={tipY - 20} r={80 + 10 * Math.sin(s * 5)} fill="url(#bumpG)" />
          <path d={`M${tipX - 40} ${TOP - 30} l -30 -30 M${tipX + 40} ${TOP - 30} l 30 -30 M${tipX} ${TOP - 50} l 0 -40`} stroke="#fff" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
      {/* curve guide */}
      <Chip x={540} y={600} k={on(s, tCu) * (1 - hit)} text="CURLY HAIR GROWS IN A CURVE" color={C.white} size={30} />
      <Chip x={540} y={600} k={hit} text="THE TIP PIERCES THE SKIN" color="#FF8A9A" size={32} />
    </SvgI>
  );
};

// =============== E1: too close / stretched — tip slips below and grows into the pore wall ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSt = cue('stretch', 4);
  const tSl = cue('slip');
  const tPo = cue('pore');
  const push = 1.04 + 0.05 * ease(prog(s, t0, cue('Your', 4, 1)));
  const TOP = 920;
  const hx = 540;
  const stretch = ease(prog(s, tSt - 0.4, tSt + 0.3)) * (1 - ease(prog(s, tSl - 0.6, tSl - 0.1)));
  const cut = ease(prog(s, t0, tSt));
  const sink = ease(prog(s, tSl - 0.5, tSl + 0.4));
  const wall = ease(prog(s, tPo - 0.6, tPo + 0.3));
  const stubY = TOP - 10 * (1 - sink) + 90 * sink; // tip end
  const sx = 1 + 0.12 * stretch;
  return (
    <SvgI cam={camZoom(push, 540, 1150)}>
      <IDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={540} cy={700} r={480} fill={C.plum} opacity={0.6} filter="url(#blur30)" />
      <g transform={`translate(${540 * (1 - sx)} 0) scale(${sx} 1)`}>
        <SkinSection s={s} top={TOP} epi={200} seed={11} />
        <Follicle x={hx} top={TOP} glow={wall} />
        <path d={`M${hx - 50} ${TOP + 520} C ${hx - 30} ${TOP + 300} ${hx - 6} ${TOP + 160} ${hx - 2} ${stubY + 40}`} stroke={HAIR} strokeWidth={22} fill="none" strokeLinecap="round" />
        {/* sharp tip grows sideways into the wall */}
        {wall > 0.01 && <path d={`M${hx - 2} ${stubY + 40} C ${hx + 10} ${stubY + 10} ${hx + 60} ${stubY + 20} ${hx + 60 + 90 * wall} ${stubY + 50 + 20 * wall}`} stroke={HAIR} strokeWidth={18} fill="none" strokeLinecap="round" />}
      </g>
      {/* stretching hands-arrows */}
      {[-1, 1].map((m) => (
        <g key={m} opacity={stretch} transform={`translate(${540 + m * 380} 1000)`}>
          <path d={`M${-m * 40} 0 L ${m * 60} 0`} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${m * 30} -32 L ${m * 66} 0 L ${m * 30} 32`} stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {/* blade skimming the surface */}
      <g transform={`translate(${mix(-300, 1400, cut)} ${TOP - 20})`} opacity={1 - cut}>
        <path d="M0 -14 L 260 -14 L 290 0 L 260 14 L 0 14 Z" fill="url(#bladeG)" />
      </g>
      <Chip x={540} y={600} k={on(s, t0 + 0.5) * (1 - stretch) * (1 - sink)} text="SHAVED TOO CLOSE" color={C.white} size={34} />
      <Chip x={540} y={600} k={stretch} text="SKIN STRETCHED" color={STEEL} size={34} />
      <Chip x={540} y={600} k={sink * (1 - wall)} text="TIP SLIPS BELOW" color={C.white} size={34} />
      <Chip x={540} y={600} k={wall} text="GROWS INTO THE PORE WALL" color="#FF8A9A" size={30} />
    </SvgI>
  );
};

// =============== E2: skin treats it like a splinter — red, itchy bump ===============
export const SceneE2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('Your', 4, 1);
  const tSp = cue('splinter.');
  const tBu = cue('bump.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const spl = ease(prog(s, tSp - 0.5, tSp - 0.1));
  const bump = ease(prog(s, tBu - 0.8, tBu + 0.2));
  return (
    <SvgI cam={camZoom(push, 540, 1150)}>
      <IDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <g transform="translate(540 1150) scale(1.9) translate(-540 -1150)">
        <SkinMacro cx={540} cy={1150} r={330} seed={23} />
        <g transform={`translate(540 1150) scale(${0.5 + 0.9 * bump})`} opacity={0.3 + 0.7 * bump}>
          <circle r={120} fill="url(#bumpG)" />
          <circle r={48} fill="#E25A6C" opacity={0.9} />
          <circle cx={-14} cy={-16} r={14} fill="#fff" opacity={0.45} />
        </g>
        <path d="M480 1170 C 470 1110 560 1090 580 1140 C 594 1180 540 1200 520 1170" stroke={HAIR} strokeWidth={6} fill="none" opacity={0.8} />
      </g>
      {/* splinter inset */}
      <g transform={`translate(840 860) scale(${0.8 + 0.2 * spl})`} opacity={spl}>
        <circle r={150} fill="rgba(23,10,16,0.85)" stroke={C.blush} strokeWidth={4} />
        <rect x={-100} y={20} width={200} height={70} fill="#F0C9C6" />
        <path d="M-90 -60 L 40 40 L 30 52 L -96 -48 Z" fill="#B98852" stroke="#7A5530" strokeWidth={3} />
        <circle cx={30} cy={44} r={40} fill="url(#bumpG)" />
      </g>
      <Chip x={540} y={600} k={inK * (1 - spl)} text="TREATED AS A FOREIGN BODY" color={C.white} size={30} />
      <Chip x={540} y={600} k={spl * (1 - on(s, tBu))} text="LIKE A SPLINTER" color={C.white} size={34} />
      <Chip x={540} y={600} k={on(s, tBu)} text="RED, ITCHY BUMP" color="#FF8A9A" size={34} />
    </SvgI>
  );
};

// =============== F: curly hair most at risk — 45–83% in US army studies ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tRi = cue('risk.');
  const tSt = cue('studies,');
  const t45 = cue('45');
  const t83 = cue('83%');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const typesK = 1 - ease(prog(s, tSt - 0.5, tSt));
  const curlyHi = at(s, tRi, 0.5, 0.2);
  const barK = ease(prog(s, tSt - 0.3, tSt + 0.2));
  const a = ease(prog(s, t45 - 0.15, t45 + 0.3));
  const b = ease(prog(s, t83 - 0.15, t83 + 0.4));
  const x0 = 140;
  const x1 = 940;
  const X = (v: number) => mix(x0, x1, v);
  const hairIcon = (kind: number) => {
    const d = kind === 0 ? 'M0 80 L 0 -80' : kind === 1 ? 'M0 80 C 30 40 -30 0 0 -40 C 30 -70 -10 -90 0 -90' : 'M0 80 C 60 60 60 20 0 20 C -60 20 -60 -20 0 -20 C 60 -20 60 -60 0 -70';
    return <path d={d} stroke={HAIR} strokeWidth={14} fill="none" strokeLinecap="round" />;
  };
  return (
    <SvgI cam={camZoom(push, 540, 1100)}>
      <IDefs />
      <Bg s={s} seed={51} cy={1050} glow={0.4} bokeh={STEEL} />
      <g opacity={inK * typesK}>
        {['STRAIGHT', 'WAVY', 'CURLY'].map((lab, i) => {
          const hi = i === 2 ? curlyHi : 0;
          return (
            <g key={i} transform={`translate(${230 + i * 310} 1100) scale(${1 + 0.15 * hi})`}>
              <circle r={130} fill={hi > 0.5 ? 'rgba(255,116,104,0.18)' : 'rgba(23,10,16,0.6)'} stroke={hi > 0.5 ? C.uvb : 'rgba(238,221,226,0.4)'} strokeWidth={hi > 0.5 ? 6 : 3} />
              <circle r={112} fill="#F0C9C6" opacity={0.9} />
              {hairIcon(i)}
              <text y={190} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={hi > 0.5 ? C.uvb : C.blush} letterSpacing={3}>
                {lab}
              </text>
            </g>
          );
        })}
      </g>
      {barK > 0.01 && (
        <g opacity={barK}>
          <text x={540} y={880} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.blush} letterSpacing={3}>
            GOT RAZOR BUMPS
          </text>
          <rect x={x0} y={1060} width={x1 - x0} height={60} rx={30} fill="rgba(238,221,226,0.12)" stroke="rgba(238,221,226,0.4)" strokeWidth={3} />
          {a > 0.01 && <rect x={X(0.45)} y={1060} width={Math.max(0, (X(0.83) - X(0.45)) * b)} height={60} fill={C.uvb} opacity={0.9} />}
          {[0, 0.45, 0.83, 1].map((v, i) => {
            const k = v === 0.45 ? a : v === 0.83 ? b : 1;
            return (
              <g key={i} opacity={k}>
                <line x1={X(v)} y1={1040} x2={X(v)} y2={1140} stroke={v === 0 || v === 1 ? 'rgba(238,221,226,0.5)' : C.white} strokeWidth={v === 0 || v === 1 ? 3 : 6} />
                <text x={X(v)} y={v === 0 || v === 1 ? 1190 : 1010} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={v === 0 || v === 1 ? 28 : 60} fill={v === 0 || v === 1 ? C.blush : C.white}>
                  {Math.round(v * 100)}%
                </text>
              </g>
            );
          })}
          <text x={540} y={1300} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={2} opacity={b}>
            BLACK SOLDIERS REQUIRED TO SHAVE
          </text>
          {/* row of soldiers' helmets as people icons */}
          {Array.from({length: 10}).map((_, i) => {
            const lit = i < Math.round(4.5 * a) ? 1 : i < Math.round(8.3 * b) ? 0.5 : 0;
            return (
              <g key={i} transform={`translate(${180 + i * 80} 1450)`} opacity={0.5 + 0.5 * barK}>
                <circle cy={-22} r={17} fill={lit === 1 ? C.uvb : lit ? '#FFB3AB' : 'rgba(238,221,226,0.55)'} />
                <path d="M-26 30 C -26 0 26 0 26 30 Z" fill={lit === 1 ? C.uvb : lit ? '#FFB3AB' : 'rgba(238,221,226,0.55)'} />
              </g>
            );
          })}
          <text x={540} y={1540} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={30} fill={C.blush} opacity={0.85 * b}>
            about 4–8 in 10 · illustrative icons
          </text>
        </g>
      )}
      <Chip x={540} y={600} k={on(s, tRi) * typesK} text="CURLY HAIR: MOST AT RISK" color={C.uvb} size={32} />
      <Chip x={540} y={600} k={barK} text="EARLIER US ARMY STUDIES" color={C.white} size={32} />
      <CiteB text="Ogunbiyi, Clin Cosmet Investig Dermatol, 2019 (review)" k={inK} y={1700} />
    </SvgI>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tGr = cue('grain,');
  const tSt = cue('stretch', 6);
  const tDr = cue('dry.');
  const tBl = cue('blade,');
  const tMm = cue('millimetre.');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const k = (t: number) => ease(prog(s, t - 0.5, t - 0.05));
  const pos = [
    [540, 860],
    [210, 860],
    [870, 860],
    [340, 1280],
    [740, 1280],
  ];
  const tiles = [
    {
      t: tGr,
      label: 'WITH THE GRAIN',
      icon: (
        <g>
          {[-30, 0, 30].map((x) => (
            <path key={x} d={`M${x - 14} 50 L ${x + 14} -20`} stroke={HAIR} strokeWidth={7} strokeLinecap="round" />
          ))}
          <path d={`M-60 ${60 - 20 * Math.sin(s * 2)} L 50 -50`} stroke={STEEL} strokeWidth={8} strokeLinecap="round" />
          <path d="M30 -56 L 52 -52 L 48 -30" stroke={STEEL} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ),
    },
    {
      t: tSt,
      label: "DON'T STRETCH",
      icon: (
        <g>
          <rect x={-50} y={-16} width={100} height={32} rx={16} fill="#F0C9C6" />
          <path d="M-86 0 L -60 0 M86 0 L 60 0" stroke={C.white} strokeWidth={8} strokeLinecap="round" />
          <path d="M-70 60 L 70 -60" stroke={C.uvb} strokeWidth={9} strokeLinecap="round" />
        </g>
      ),
    },
    {
      t: tDr,
      label: 'NEVER DRY',
      icon: (
        <g>
          <path d="M0 -60 C 20 -30 40 -6 40 18 a 40 40 0 0 1 -80 0 c 0 -24 20 -48 40 -78 Z" fill={C.water} />
          <ellipse cx={-10} cy={10} rx={10} ry={16} fill="#fff" opacity={0.6} />
        </g>
      ),
    },
    {
      t: tBl,
      label: 'SHARP BLADE',
      icon: (
        <g>
          <rect x={-66} y={-18} width={132} height={36} rx={6} fill="url(#bladeG)" stroke="#5B667E" strokeWidth={3} />
          <path d="M-60 -18 L 60 -18" stroke="#fff" strokeWidth={4} />
          <circle cx={56} cy={-30} r={6 + 3 * Math.sin(s * 6)} fill="#fff" />
        </g>
      ),
    },
    {
      t: tMm,
      label: 'OR TRIM, LEAVE 1 MM+',
      icon: (
        <g>
          <rect x={-70} y={20} width={140} height={30} fill="#F0C9C6" />
          {[-40, -10, 20, 50].map((x) => (
            <line key={x} x1={x} y1={20} x2={x} y2={0} stroke={HAIR} strokeWidth={7} strokeLinecap="round" />
          ))}
          <path d="M84 0 L 84 20" stroke={C.white} strokeWidth={4} />
          <text x={84} y={-10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.white}>
            1mm
          </text>
        </g>
      ),
    },
  ];
  return (
    <SvgI cam={camZoom(push, 540, 1100)}>
      <IDefs />
      <Bg s={s} seed={61} cy={1050} glow={0.35} bokeh={STEEL} />
      {/* razor resting at the bottom */}
      <g opacity={inK * 0.9}>
        <Razor x={540} y={1610} rot={90} sc={0.75} />
      </g>
      {tiles.map((it, i) => (
        <Tile key={i} x={pos[i][0]} y={pos[i][1]} k={k(it.t)} base={0} label={it.label} sc={1.0}>
          {it.icon}
        </Tile>
      ))}
      <Chip x={540} y={600} k={inK} text="SHAVE SMARTER" color={C.white} size={34} />
      <CiteB text="Ogunbiyi, Clin Cosmet Investig Dermatol, 2019" k={inK} y={1790} />
    </SvgI>
  );
};

// =============== H: loop — the same skin, smooth; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tCl = cue('closest');
  const tTip = cue('tip', 7);
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const tWh = cue('where');
  const calm = ease(prog(s, tWh - 0.3, tTip + 0.1));
  const scan = prog(s, tTip, tGlowi + 0.4);
  return (
    <>
      <SvgI cam={camZoom(push, 540, 1200)}>
        <IDefs />
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
        <Closeup s={s} bumps={1 - calm} scan={scan} />
        <Chip x={540} y={1770} k={on(s, tCl) * (1 - calm)} text="CLOSEST ≠ SMOOTHEST" color={C.white} size={32} />
        <Chip x={540} y={1770} k={calm} text="TIPS ABOVE THE SKIN" color={STEEL} size={32} />
      </SvgI>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneE2, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), cue('Your', 4, 1), S(5), S(6), S(7), end];
