import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {camZoom, Pill, Label, Cite, Tile, EndCard} from './common';

// accent for this topic: cherry lip
const CHERRY = '#E0566B';
const MINT = '#9EE6D0';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <linearGradient id="upperG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#C9606F" />
        <stop offset="1" stopColor="#A9495A" />
      </linearGradient>
      <linearGradient id="lowerG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#B85466" />
        <stop offset="0.45" stopColor="#D97483" />
        <stop offset="1" stopColor="#B65566" />
      </linearGradient>
      <radialGradient id="faceSkin" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#E9B7B2" stopOpacity="0.85" />
        <stop offset="0.45" stopColor="#B9737F" stopOpacity="0.55" />
        <stop offset="0.8" stopColor="#6A3A4A" stopOpacity="0.25" />
        <stop offset="1" stopColor="#4B2E39" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="cherryGlow">
        <stop offset="0" stopColor={CHERRY} stopOpacity="0.4" />
        <stop offset="1" stopColor={CHERRY} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="dropW" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor={C.water} />
        <stop offset="1" stopColor={C.waterDeep} />
      </radialGradient>
      <linearGradient id="tubeG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3A1F2B" />
        <stop offset="0.45" stopColor="#6A3A4A" />
        <stop offset="1" stopColor="#2A141E" />
      </linearGradient>
      <clipPath id="lipsClip">
        <path d="M-300 0 C -220 -40, -140 -110, -60 -100 C -30 -96, -10 -70, 0 -70 C 10 -70, 30 -96, 60 -100 C 140 -110, 220 -40, 300 0 C 240 90, 130 150, 0 150 C -130 150, -240 90, -300 0 Z" />
      </clipPath>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const UPPER = 'M-300 0 C -220 -40, -140 -110, -60 -100 C -30 -96, -10 -70, 0 -70 C 10 -70, 30 -96, 60 -100 C 140 -110, 220 -40, 300 0 C 200 8, 100 16, 0 14 C -100 16, -200 8, -300 0 Z';
const LOWER = 'M-300 0 C -200 14, -100 24, 0 22 C 100 24, 200 14, 300 0 C 240 90, 130 150, 0 150 C -130 150, -240 90, -300 0 Z';

// stylised lips; dry 0..1 cracks + flakes, red 0..1 irritation, gloss 0..1 sealed film
const Lips: React.FC<{x: number; y: number; sc?: number; s: number; dry?: number; red?: number; gloss?: number; wet?: number}> = ({x, y, sc = 1, s, dry = 0, red = 0, gloss = 0, wet = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={30} rx={460} ry={300} fill="url(#cherryGlow)" />
    <path d={UPPER} fill="url(#upperG)" />
    <path d={LOWER} fill="url(#lowerG)" />
    <g clipPath="url(#lipsClip)">
      {Array.from({length: 30}).map((_, i) => {
        const xx = -270 + i * 18 + (rand(i * 5) - 0.5) * 10;
        const lower = i % 2 === 0;
        const y0 = lower ? 30 + rand(i) * 20 : -60 + rand(i) * 30;
        const len = 40 + rand(i * 3) * 60;
        return <path key={i} d={`M${xx} ${y0} q ${(rand(i * 7) - 0.5) * 16} ${len / 2} ${(rand(i * 3) - 0.5) * 12} ${len}`} stroke="#8E3A4C" strokeWidth={1.2 + 2.2 * dry} fill="none" strokeLinecap="round" opacity={0.15 + 0.4 * dry} />;
      })}
      <ellipse cx={0} cy={30} rx={300} ry={120} fill="#FF3B55" opacity={0.35 * red} filter="url(#blur12)" />
      {dry > 0.05 &&
        [-190, -70, 60, 170].map((cx, i) => (
          <path key={i} d={`M${cx} 40 l 12 30 l -10 26 l 14 34`} stroke="#6E2234" strokeWidth={5 * dry} fill="none" strokeLinejoin="round" opacity={dry} />
        ))}
      <ellipse cx={-60} cy={70} rx={120} ry={22} fill="#FFFFFF" opacity={0.18 + 0.22 * gloss} filter="url(#blur4)" />
      <ellipse cx={90} cy={-50} rx={70} ry={12} fill="#FFFFFF" opacity={0.12 + 0.18 * gloss} filter="url(#blur4)" />
      {gloss > 0 && <rect x={-600 + 1400 * ((s * 0.35) % 1)} y={-150} width={120} height={320} fill="#FFFFFF" opacity={0.25 * gloss} transform="skewX(-25)" filter="url(#blur12)" />}
      {wet > 0 && <path d={LOWER} fill="#E8F6FF" opacity={0.4 * wet} />}
    </g>
    {dry > 0.05 &&
      Array.from({length: 14}).map((_, i) => {
        const fx = -250 + rand(i * 7) * 500;
        const fy = -60 + rand(i * 11) * 180;
        const lift = dry * (4 + 6 * Math.sin(s * 2 + i));
        return <path key={i} d={`M${fx} ${fy} l 22 ${-4 - lift} l 14 ${8} z`} fill="#F6DCDD" opacity={0.85 * dry} />;
      })}
    <path d="M-300 0 C -200 8, -100 16, 0 14 C 100 16, 200 8, 300 0" stroke="#6E2234" strokeWidth={5} fill="none" opacity={0.6} />
  </g>
);

const Balm: React.FC<{x: number; y: number; rot?: number; sc?: number; label?: string; o?: number; xray?: number; children?: React.ReactNode}> = ({x, y, rot = 0, sc = 1, label = 'LIP BALM', o = 1, xray = 0, children}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={250} rx={80} ry={16} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <path d="M-44 -170 C -44 -230, 44 -230, 44 -170 L 44 -120 L -44 -120 Z" fill="#F0B2BB" />
    <path d="M-30 -200 C -26 -222, 0 -226, 12 -214" stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.5} strokeLinecap="round" />
    <rect x={-56} y={-124} width={112} height={44} rx={8} fill="#E9D3CF" />
    <rect x={-62} y={-84} width={124} height={330} rx={18} fill="url(#tubeG)" />
    <rect x={-46} y={-70} width={16} height={300} rx={8} fill="#FFFFFF" opacity={0.18} />
    <g opacity={1 - xray}>
      <rect x={-46} y={0} width={92} height={150} rx={10} fill={C.blush} />
      <text x={75} y={-2} transform="rotate(90)" textAnchor="middle" dominantBaseline="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.plum} letterSpacing={3}>
        {label}
      </text>
    </g>
    {xray > 0 && (
      <g opacity={xray}>
        <rect x={-54} y={-76} width={108} height={314} rx={14} fill="#120810" opacity={0.75} />
        {children}
      </g>
    )}
  </g>
);

const Drop: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <path d={`M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`} fill="url(#dropW)" opacity={o} />
);

const Spark: React.FC<{x: number; y: number; k: number; s: number; i: number}> = ({x, y, k, s, i}) => {
  const fl = 0.6 + 0.4 * Math.sin(s * 14 + i * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${Math.max(0.001, 1.9 * k * fl)})`} opacity={k}>
      <circle r={40} fill={CHERRY} opacity={0.35} filter="url(#blur4)" />
      <path d="M-26 -10 L -8 -20 L 0 -4 L 14 -22 L 26 -6" stroke="#FF3B55" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-22 14 L -6 4 L 4 18 L 20 6" stroke="#FF3B55" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const FaceBg: React.FC<{s: number; seed?: number; bokeh?: string}> = ({s, seed = 5, bokeh = C.goldHot}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
    <ellipse cx={W / 2} cy={1100} rx={900} ry={900} fill="url(#faceSkin)" />
    <Bokeh s={s} seed={seed} o={0.5} color={bokeh} />
  </g>
);

// =============== A: hook — balm swipe after swipe, lips still flaky ===============
const LipsHero: React.FC<{s: number; dry: number; red?: number; gloss?: number; swipe: number; n: number; balmO?: number; scan?: number; mesh?: number; jar?: number}> = ({s, dry, red = 0, gloss = 0, swipe, n, balmO = 1, scan = 0, mesh = 0, jar = 0}) => {
  const bx = 240 + 600 * (0.5 - 0.5 * Math.cos(swipe * Math.PI * 2));
  return (
    <g>
      <FaceBg s={s} />
      <Lips x={W / 2} y={1080} sc={1.45} s={s} dry={dry} red={red} gloss={gloss} />
      {scan > 0 && scan < 1 && (
        <g>
          <rect x={60} y={860 + 440 * scan - 70} width={W - 120} height={140} rx={70} fill={C.blush} opacity={0.22} filter="url(#blur12)" />
          <rect x={90} y={860 + 440 * scan - 2} width={W - 180} height={4} rx={2} fill={C.blush} opacity={0.75} />
          <path d={`M90 ${860 + 440 * scan - 40} l 0 -20 l 30 0 M${W - 90} ${860 + 440 * scan - 40} l 0 -20 l -30 0`} stroke={C.blush} strokeWidth={4} fill="none" opacity={0.8} />
        </g>
      )}
      <g opacity={mesh}>
        {Array.from({length: 16}).map((_, i) => {
          const j = (i * 5 + 3) % 16;
          const a = {x: W / 2 + (rand(i * 3 + 1) - 0.5) * 760, y: 1080 + (rand(i * 7 + 2) - 0.5) * 300};
          const b = {x: W / 2 + (rand(j * 3 + 1) - 0.5) * 760, y: 1080 + (rand(j * 7 + 2) - 0.5) * 300};
          return (
            <g key={i}>
              <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.blush} strokeWidth={1.5} opacity={0.55} />
              <circle cx={a.x} cy={a.y} r={7} fill={C.blush} opacity={a.y < 760 + 640 * scan ? 1 : 0.2} />
            </g>
          );
        })}
      </g>
      <Balm x={bx} y={840} rot={-62} sc={0.9} o={balmO} />
      {jar > 0 && (
        <g transform={`translate(${W / 2} ${700 + 30 * (1 - jar)}) scale(${0.9 + 0.1 * jar})`} opacity={jar}>
          <ellipse cx={0} cy={86} rx={150} ry={18} fill="#000" opacity={0.3} filter="url(#blur12)" />
          <rect x={-130} y={-40} width={260} height={120} rx={26} fill="#FFF7EE" />
          <rect x={-138} y={-86} width={276} height={54} rx={16} fill={C.water} />
          <ellipse cx={0} cy={-36} rx={110} ry={12} fill="#FFFFFF" opacity={0.6} />
          <text y={34} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.plum} letterSpacing={2}>
            PLAIN OINTMENT
          </text>
          <text y={64} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={18} fill={C.roseDeep} letterSpacing={2}>
            FRAGRANCE-FREE
          </text>
        </g>
      )}
      <g transform={`translate(${W / 2} 560)`} opacity={balmO}>
        <rect x={-210} y={-56} width={420} height={100} rx={50} fill="rgba(23,10,16,0.6)" stroke={C.blush} strokeWidth={2.5} />
        <text x={0} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.white}>
          balm #{n} today
        </text>
      </g>
    </g>
  );
};

export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tDry = cue('drier,');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const dry = 0.35 + 0.65 * ease(prog(s, tDry - 0.3, tDry + 1.2));
  const n = 1 + Math.min(4, Math.floor(s / 1.1 + 0.5));
  return (
    <Svg cam={camZoom(push, W / 2, 1080)}>
      <LipsHero s={s} dry={dry} swipe={s / 1.1} n={n} />
    </Svg>
  );
};

// =============== B: not addiction — x-ray the tube ===============
const MOLS: [number, number, string][] = [
  [-22, -30, MINT],
  [20, 30, C.goldHot],
  [-18, 100, CHERRY],
  [22, 170, MINT],
];
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tAdd = cue('addiction.');
  const tTube = cue('tube.');
  const tReact = cue('reacting');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const strike = ease(prog(s, tAdd - 0.2, tAdd + 0.3));
  const xray = ease(prog(s, tReact - 0.3, tTube + 0.2));
  const scanY = -80 + 330 * xray;
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <FaceBg s={s} seed={21} />
      <g opacity={inK}>
        <Lips x={W / 2} y={1520} sc={0.9} s={s} dry={0.8} />
        <Balm x={W / 2} y={960} rot={0} sc={1.35} xray={xray}>
          {MOLS.map(([dx, dy, col], i) => (
            <g key={i} transform={`translate(${dx} ${dy + 6 * Math.sin(s * 2 + i)}) rotate(${s * 40 + i * 30})`}>
              <circle r={26} fill={col} opacity={0.3} filter="url(#blur4)" />
              {Array.from({length: 6}).map((__, j) => {
                const a = (j / 6) * Math.PI * 2;
                return <circle key={j} cx={Math.cos(a) * 14} cy={Math.sin(a) * 14} r={6} fill={col} />;
              })}
            </g>
          ))}
        </Balm>
        {xray > 0 && xray < 1 && <rect x={W / 2 - 110} y={960 + scanY * 1.35 - 3} width={220} height={6} fill={C.blush} opacity={0.9} />}
      </g>
      <g opacity={ease(prog(s, t0 - 0.1, t0 + 0.4))}>
        <Pill x={W / 2} y={560} k={1} text="ADDICTED?" color={C.blush} size={36} />
        {strike > 0 && <line x1={W / 2 - 150} y1={560} x2={W / 2 - 150 + 300 * strike} y2={560} stroke={CHERRY} strokeWidth={9} strokeLinecap="round" />}
      </g>
      <Pill x={W / 2} y={1300} k={ease(prog(s, tTube - 0.4, tTube + 0.2))} text="IT'S WHAT'S INSIDE" color={C.gold} size={28} />
    </Svg>
  );
};

// =============== C: lip vs cheek barrier — ~3x water loss ===============
const Barrier: React.FC<{x: number; y: number; s: number; label: string; gaps: number; rate: number; k: number; leak: number; sc?: number}> = ({x, y, s, label, gaps, rate, k, leak, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={k}>
    <rect x={-200} y={-40} width={400} height={560} rx={36} fill="rgba(238,221,226,0.07)" stroke="rgba(238,221,226,0.3)" strokeWidth={2.5} />
    <text y={470} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={C.white} letterSpacing={3}>
      {label}
    </text>
    <rect x={-170} y={260} width={340} height={150} rx={16} fill="#C9707F" opacity={0.85} />
    {Array.from({length: 7}).map((_, i) => (
      <Drop key={i} x={-130 + i * 44} y={330 + 14 * Math.sin(s * 2 + i)} r={13} o={0.9} />
    ))}
    {Array.from({length: gaps > 0 ? 2 : 5}).map((_, r) =>
      Array.from({length: 4}).map((__, c) => {
        const missing = gaps > 0 && (r * 4 + c) % 3 === 1;
        if (missing) return null;
        const bx = -168 + c * 86 + (r % 2) * 20;
        return <rect key={`${r}-${c}`} x={bx} y={230 - (r + 1) * 30} width={76} height={24} rx={8} fill={gaps > 0 ? '#F2C0C4' : '#F8DCDC'} stroke="#C98892" strokeWidth={2} />;
      }),
    )}
    {Array.from({length: Math.round(4 * rate)}).map((_, i) => {
      const ph = (s * 0.45 * (0.8 + 0.3 * rate) + i / (4 * rate)) % 1;
      const xx = -140 + rand(i * 5 + rate) * 280;
      const yy = 220 - ph * 230;
      return <Drop key={i} x={xx + Math.sin(ph * 7 + i) * 10} y={yy} r={12 * (1 - 0.5 * ph)} o={leak * (1 - ph)} />;
    })}
  </g>
);
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tForms = cue('mature,');
  const t3 = cue('3');
  const tDiff = cue('different.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const lipK = ease(prog(s, t0 - 0.2, t0 + 0.5));
  const cheekK = ease(prog(s, t3 - 0.6, t3));
  const leak = ease(prog(s, cue('loses') - 0.3, cue('loses') + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={31} o={0.5} color={C.water} />
      <g opacity={inK}>
        <Barrier x={W / 2 - 255 * cheekK} y={740 - 20 * cheekK} s={s} label="LIP" gaps={1} rate={3} k={lipK} leak={leak} sc={1.65 - 0.5 * cheekK} />
        <Barrier x={W / 2 + 255} y={720} s={s} label="CHEEK" gaps={0} rate={1} k={cheekK} leak={leak} sc={1.15} />
        <Label x={W / 2} y={650} text="OUTER CELLS NEVER FULLY MATURE" k={ease(prog(s, tForms - 0.8, tForms)) * (1 - cheekK)} size={28} />
      </g>
      <Pill x={W / 2} y={1500} k={ease(prog(s, t3 - 0.3, t3 + 0.3))} text="~3× WATER LOSS" color={C.water} size={38} />
      <Cite text="Kobayashi & Tagami, Br J Dermatol, 2004 · 303 women, measured in winter" k={ease(prog(s, t3 - 0.3, t3 + 0.3))} y={1660} />
      <Pill x={W / 2} y={560} k={ease(prog(s, tDiff - 0.3, tDiff + 0.3))} text="LIP SKIN ≠ FACE SKIN" color={C.blush} size={30} />
    </Svg>
  );
};

// =============== D: the sting — menthol, camphor, mint, fragrance = irritation ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tSting = cue('sting.');
  const tWork = cue('work,');
  const items = [
    {t: cue('Menthol,'), label: 'MENTHOL', x: 260, y: 700, col: C.blush},
    {t: cue('camphor,'), label: 'CAMPHOR', x: 820, y: 720, col: C.blush},
    {t: cue('mint'), label: 'MINT', x: 300, y: 860, col: C.blush},
    {t: cue('fragrance'), label: 'FRAGRANCE', x: 780, y: 860, col: CHERRY},
  ];
  const tIrr = cue('irritation.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const red = ease(prog(s, tIrr - 0.4, tIrr + 0.5));
  const tingle = ease(prog(s, cue('work,') + 0.2, cue('work,') + 0.9));
  const hit = ease(prog(s, tWork - 0.2, tWork + 0.8));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <FaceBg s={s} seed={41} bokeh={CHERRY} />
      <Lips x={W / 2} y={1320} sc={1.25} s={s} dry={0.5 + 0.5 * tingle} red={Math.max(red, 0.6 * tingle, 0.7 * Math.sin(Math.PI * prog(s, tSting - 0.15, tSting + 0.7)))} />
      <Balm x={W / 2} y={1010} rot={-90} sc={1.05 + 0.08 * ease(prog(s, t0, tSting + 1))} o={ease(prog(s, t0 - 0.3, t0 + 0.3))} />
      {items.map((it, i) => {
        const k = ease(prog(s, it.t - 0.3, it.t + 0.3));
        const x = it.x + (W / 2 + (i - 1.5) * 150 - it.x) * hit;
        const y = it.y + (1300 - it.y) * hit;
        return (
          <g key={i} opacity={k * (1 - hit)}>
            <Pill x={x} y={y} k={1} text={it.label} color={it.col} size={28} />
          </g>
        );
      })}
      {Array.from({length: 9}).map((_, i) => (
        <Spark key={i} x={260 + (i % 5) * 140 + (rand(i) - 0.5) * 40} y={1240 + Math.floor(i / 5) * 140 + (rand(i * 3) - 0.5) * 40} k={tingle * (0.6 + 0.4 * rand(i))} s={s} i={i} />
      ))}
      <Pill x={W / 2} y={1620} k={red} text="TINGLE = IRRITATION" color="#FF8A96" fill="rgba(23,10,16,0.88)" size={34} />
      <Cite text="American Academy of Dermatology · dry, chapped lips" k={red} y={1720} />
    </Svg>
  );
};

// =============== E: licking — saliva evaporates and pulls water out ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tLick = cue('lick');
  const tEvap = cue('evaporates');
  const push = 1 + 0.06 * ease(prog(s, t0, S(5)));
  const lick = prog(s, tLick - 0.3, tLick + 0.9);
  const tongueK = Math.sin(clamp(lick) * Math.PI);
  const wet = ease(prog(s, tLick, tLick + 0.5)) * (1 - ease(prog(s, tEvap, tEvap + 1.4)));
  const evap = prog(s, tEvap - 0.2, S(5));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <FaceBg s={s} seed={51} bokeh={C.water} />
      <Lips x={W / 2} y={1150} sc={1.45} s={s} dry={0.4 + 0.4 * ease(evap)} wet={wet} />
      {tongueK > 0 && (
        <g transform={`translate(${W / 2 - 420 + 840 * clamp(lick)} ${1215}) rotate(-10)`} opacity={tongueK}>
          <path d="M-110 -40 C -110 70, 110 70, 110 -40 Z" fill="#E8697C" stroke="#A8455A" strokeWidth={5} />
          <path d="M0 -36 L 0 30" stroke="#B9505F" strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={-40} cy={0} rx={28} ry={12} fill="#FFFFFF" opacity={0.45} />
          <ellipse cx={45} cy={10} rx={16} ry={8} fill="#FFFFFF" opacity={0.3} />
        </g>
      )}
      {Array.from({length: 12}).map((_, i) => (
        <circle key={i} cx={W / 2 - 360 + i * 65} cy={1230 + 20 * Math.sin(i)} r={7} fill="#FFFFFF" opacity={0.8 * wet} />
      ))}
      {evap > 0 &&
        Array.from({length: 18}).map((_, i) => {
          const ph = clamp(evap * 1.4 - (i / 18) * 0.4);
          const x = W / 2 - 380 + rand(i * 3) * 760 + Math.sin(ph * 6 + i) * 24;
          const y = 1180 - ph * 560;
          return i % 3 === 0 ? (
            <circle key={i} cx={x} cy={y} r={26 + 30 * ph} fill="#FFFFFF" opacity={0.25 * (1 - ph)} filter="url(#blur12)" />
          ) : (
            <Drop key={i} x={x} y={y} r={14 * (1 - 0.4 * ph)} o={(1 - ph) * Math.min(1, ph * 6)} />
          );
        })}
      <Pill x={W / 2} y={560} k={ease(prog(s, tLick - 0.2, tLick + 0.3))} text="LICK → DRIER" color={C.water} size={34} />
      <Pill x={W / 2} y={1600} k={ease(prog(s, cue('takes') - 0.3, cue('takes') + 0.3))} text="SALIVA TAKES WATER WITH IT" color={C.blush} size={26} />
    </Svg>
  );
};

// =============== F: the study — 91 people, 17% allergic, often own products ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t91 = cue('91');
  const t17 = cue('17%');
  const tProd = cue('products.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const dots = ease(prog(s, t0 - 0.2, t91 + 0.2));
  const pct = ease(prog(s, t17 - 0.2, t17 + 0.3));
  const prodK = (i: number) => ease(prog(s, tProd - 0.6 + i * 0.15, tProd - 0.1 + i * 0.15));
  const cx = W / 2;
  const cy = 980;
  const R = 300;
  return (
    <Svg cam={camZoom(push, W / 2, 1000)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={950} r={800} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={61} o={0.5} color={CHERRY} />
      <g opacity={inK}>
        <Label x={W / 2} y={570} text="PATCH-TESTED FOR INFLAMED LIPS" size={26} color={C.blush} />
        {Array.from({length: 91}).map((_, i) => {
          const a = -Math.PI / 2 + (i / 91) * Math.PI * 2;
          const k = clamp(dots * 1.3 - (i / 91) * 0.3);
          const hot = i / 91 < 0.17 * pct;
          return <circle key={i} cx={cx + Math.cos(a) * R} cy={cy + Math.sin(a) * R} r={11 * k + (hot ? 4 : 0)} fill={hot ? CHERRY : 'rgba(238,221,226,0.55)'} />;
        })}
        <circle cx={cx} cy={cy} r={R - 40} fill="none" stroke={CHERRY} strokeWidth={14} strokeDasharray={`${2 * Math.PI * (R - 40) * 0.17 * pct} 9999`} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" opacity={pct} />
        <text x={cx} y={cy + 10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={130} fill={C.white} opacity={Math.max(dots * (1 - pct), pct)}>
          {pct > 0.02 ? `${Math.round(17 * pct)}%` : '91'}
        </text>
        <text x={cx} y={cy + 70} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={C.blush} letterSpacing={4} opacity={0.85 * dots}>
          {pct > 0.02 ? 'HAD A CONTACT ALLERGY' : 'PEOPLE'}
        </text>
        {[
          {x: 300, label: 'OWN PRODUCTS'},
          {x: 540, label: 'FRAGRANCE'},
          {x: 780, label: 'SUNSCREEN'},
        ].map((p, i) => (
          <g key={i} transform={`translate(${p.x} 1460) scale(${0.85 + 0.15 * prodK(i)})`} opacity={prodK(i)}>
            <circle r={64} fill="rgba(23,10,16,0.6)" stroke={CHERRY} strokeWidth={3} />
            {i === 0 && <Balm x={0} y={-8} rot={20} sc={0.24} />}
            {i === 1 && (
              <g>
                <rect x={-20} y={-14} width={40} height={44} rx={8} fill={C.blush} />
                <rect x={-8} y={-30} width={16} height={16} rx={3} fill={C.gold} />
                <circle cx={22} cy={-30} r={5} fill={C.blush} opacity={0.6} />
                <circle cx={30} cy={-40} r={4} fill={C.blush} opacity={0.4} />
              </g>
            )}
            {i === 2 && (
              <g>
                <circle cx={-6} cy={-6} r={18} fill={C.goldHot} />
                <rect x={4} y={-4} width={26} height={36} rx={6} fill={C.blush} />
              </g>
            )}
            <Label x={0} y={104} text={p.label} size={20} />
          </g>
        ))}
      </g>
      <Cite text="Cheng et al., Dermatitis, 2019 · 91 people with cheilitis, Sydney" k={inK} y={1690} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tFF = cue('fragrance-free');
  const tPet = cue('petroleum');
  const tSpf = cue('SPF');
  const tStop = cue('licking.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.18 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const seal = ease(prog(s, tPet - 0.3, tStop + 0.5));
  const heal = 0.25 * (k(tFF) + k(tPet) + k(tSpf) + k(tStop));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <FaceBg s={s} seed={71} />
      <Lips x={W / 2} y={1300} sc={1.0} s={s} dry={0.8 * (1 - heal)} red={0.3 * (1 - heal)} gloss={0.7 * seal} />
      <Tile x={300} y={640} k={k(tFF)} base={base} label="FRAGRANCE-FREE">
        <g>
          {Array.from({length: 5}).map((_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * 20} cy={Math.sin(a) * 20} r={14} fill={CHERRY} opacity={0.75} />;
          })}
          <circle r={58} fill="none" stroke={C.blush} strokeWidth={7} />
          <line x1={-40} y1={-40} x2={40} y2={40} stroke={C.blush} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={780} y={640} k={k(tPet)} base={base} label="PETROLEUM JELLY">
        <g>
          <rect x={-56} y={-20} width={112} height={64} rx={14} fill="#FFF7EE" />
          <rect x={-60} y={-44} width={120} height={28} rx={10} fill={C.water} />
          <ellipse cx={0} cy={-6} rx={44} ry={8} fill="#FFFFFF" opacity={0.7} />
        </g>
      </Tile>
      <Tile x={300} y={1000} k={k(tSpf)} base={base} label="SPF 30 OUTSIDE">
        <g>
          <circle cx={-22} cy={-16} r={26} fill={C.goldHot} />
          <rect x={2} y={-30} width={40} height={72} rx={10} fill={C.blush} />
          <text x={22} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={15} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
      <Tile x={780} y={1000} k={k(tStop)} base={base} label="STOP LICKING">
        <g>
          <ellipse cx={0} cy={6} rx={40} ry={24} fill="#E27A88" />
          <circle r={58} fill="none" stroke={C.blush} strokeWidth={7} />
          <line x1={-40} y1={-40} x2={40} y2={40} stroke={C.blush} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Tile>
      <Cite text="American Academy of Dermatology · tips for dry, chapped lips" k={k(tFF)} y={1680} />
    </Svg>
  );
};

// =============== H: loop (balm over lips) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRight = cue('right');
  const tGlowi = cue('Glowi');
  const scan = prog(s, tRight - 0.4, tGlowi - 0.1);
  const push = 1 + 0.12 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fix = ease(prog(s, cue('They') - 0.3, tRight + 0.2));
  const mesh = ease(prog(s, tRight - 0.2, tRight + 0.6)) * (1 - cardK);
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1080)}>
        <g opacity={fade}>
          <LipsHero s={s} dry={0.9 * (1 - fix)} gloss={0.7 * fix} swipe={(s - t0) / 1.1} n={5} balmO={1 - fix} scan={scan} mesh={mesh} jar={fix} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
