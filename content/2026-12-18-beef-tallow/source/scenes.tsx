import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: butter (the tallow balm)
const BUTTER = '#F9E2A6';
const BUTTER_DEEP = '#E2B85C';
const CORAL = C.uvb;

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="butterGlow">
        <stop offset="0" stopColor={BUTTER} stopOpacity="0.7" />
        <stop offset="1" stopColor={BUTTER} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8A4B1C" />
        <stop offset="0.3" stopColor="#C8843D" />
        <stop offset="0.55" stopColor="#E3A75B" />
        <stop offset="1" stopColor="#7A3F16" />
      </linearGradient>
      <radialGradient id="balmG" cx="0.4" cy="0.3">
        <stop offset="0" stopColor="#FFFDF4" />
        <stop offset="0.6" stopColor="#FBF0D2" />
        <stop offset="1" stopColor="#EBD6A4" />
      </radialGradient>
      <linearGradient id="lidLayer" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF6DC" />
        <stop offset="1" stopColor={BUTTER_DEEP} />
      </linearGradient>
      <radialGradient id="dropW" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.35" stopColor={C.water} />
        <stop offset="1" stopColor={C.waterDeep} />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.16}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#butterGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={C.goldHot} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) => (
  <g opacity={k}>
    <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.7)" />
    <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.9}>
      {text}
    </text>
  </g>
);

const dropPath = (x: number, y: number, r: number) => `M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`;
const Drop: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) =>
  o > 0.01 ? (
    <g opacity={o}>
      <path d={dropPath(x, y, r)} fill="url(#dropW)" />
      <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.22} fill="#fff" opacity={0.8} />
    </g>
  ) : null;

const heartPath = (x: number, y: number, r: number) => `M${x} ${y + r * 0.9} C ${x - r * 1.6} ${y - r * 0.1}, ${x - r * 1.1} ${y - r * 1.3}, ${x} ${y - r * 0.5} C ${x + r * 1.1} ${y - r * 1.3}, ${x + r * 1.6} ${y - r * 0.1}, ${x} ${y + r * 0.9} Z`;

// amber glass jar of whipped tallow balm
const TallowJar: React.FC<{x: number; y: number; sc?: number; rot?: number; o?: number}> = ({x, y, sc = 1, rot = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={150} rx={170} ry={26} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <path d="M-140 -30 L -140 120 Q -140 150 -110 150 L 110 150 Q 140 150 140 120 L 140 -30 Z" fill="url(#jarGlass)" opacity={0.95} />
    <rect x={-122} y={-20} width={20} height={150} rx={10} fill="#fff" opacity={0.25} />
    {/* whipped balm dome */}
    <ellipse cx={0} cy={-30} rx={140} ry={32} fill="#F2E3BC" />
    <path d="M-120 -32 C -110 -90, -40 -110, 0 -100 C 50 -92, 110 -80, 120 -34 Z" fill="url(#balmG)" />
    <path d="M-60 -78 C -40 -130, 30 -130, 40 -96 C 20 -80, -20 -78, -60 -78 Z" fill="url(#balmG)" />
    <path d="M-14 -116 C 0 -150, 26 -140, 22 -118" stroke="#FFFDF4" strokeWidth={18} fill="none" strokeLinecap="round" />
    <rect x={-104} y={24} width={208} height={80} rx={16} fill="rgba(255,250,238,0.92)" />
    <text y={60} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.plum} letterSpacing={2}>
      BEEF TALLOW
    </text>
    <text y={90} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={18} fill={C.roseDeep} letterSpacing={3}>
      WHIPPED BALM
    </text>
  </g>
);

const Stamp: React.FC<{x: number; y: number; k: number; top: string; big: string; color: string}> = ({x, y, k, top, big, color}) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) rotate(-8) scale(${1.6 - 0.6 * k})`} opacity={k}>
      <rect x={-250} y={-84} width={500} height={168} rx={24} fill="rgba(23,10,16,0.92)" stroke={color} strokeWidth={10} />
      <text x={0} y={-14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={color} letterSpacing={6}>
        {top}
      </text>
      <text x={0} y={54} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={66} fill={color} letterSpacing={10}>
        {big}
      </text>
    </g>
  ) : null;

// ------------------------------------------------------------------ hook lens
const LX = W / 2;
const LY = 1120;
const LR = 380;
const GlowLens: React.FC<{s: number; swipe: number; glow: number; scan?: number; calm?: number}> = ({s, swipe, glow, scan = 0, calm = 0}) => {
  const sy = LY - LR + 2 * LR * scan;
  const nodes = Array.from({length: 16}).map((_, i) => {
    const a = rand(i * 3 + 1) * Math.PI * 2;
    const r = Math.sqrt(rand(i * 7 + 2)) * (LR - 40);
    return {x: LX + Math.cos(a) * r, y: LY + Math.sin(a) * r};
  });
  return (
    <g>
      <circle cx={LX} cy={LY} r={LR + 150} fill={C.goldHot} opacity={0.14 + 0.12 * glow} filter="url(#blur30)" />
      <SkinMacro cx={LX} cy={LY} r={LR} seed={3} redness={0.1} rim={calm > 0.5 ? 'rgba(255,227,168,0.85)' : 'rgba(255,255,255,0.5)'} />
      <clipPath id="lensClipT">
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <g clipPath="url(#lensClipT)">
        {/* glossy balm streak */}
        <path
          d={`M${LX - 300} ${LY + 80} C ${LX - 120} ${LY - 40}, ${LX + 120} ${LY + 20}, ${LX + 300} ${LY - 90}`}
          stroke="#FFF6DC"
          strokeWidth={110}
          fill="none"
          strokeLinecap="round"
          opacity={0.55 * swipe}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - swipe}
          filter="url(#blur4)"
        />
        <path d={`M${LX - 280} ${LY + 50} C ${LX - 120} ${LY - 70}, ${LX + 120} ${LY - 10}, ${LX + 280} ${LY - 120}`} stroke="#FFFFFF" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7 * swipe} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - swipe} />
        <rect x={LX - 600 + glow * 1200} y={LY - LR} width={180} height={2 * LR} fill="#FFFFFF" opacity={0.35 * glow} transform={`skewX(-24)`} filter="url(#blur12)" />
        {scan > 0 && scan < 1 && (
          <g>
            <rect x={LX - LR} y={sy - 3} width={2 * LR} height={6} fill={C.blush} opacity={0.9} />
            <rect x={LX - LR} y={sy - 50} width={2 * LR} height={100} fill={C.blush} opacity={0.25} filter="url(#blur12)" />
          </g>
        )}
        {scan > 0 && (
          <g>
            {nodes.map((a, i) => {
              const b = nodes[(i * 5 + 3) % nodes.length];
              return <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.blush} strokeWidth={1.5} opacity={0.5 * clamp(scan * 3)} />;
            })}
            {nodes.map((a, i) => (
              <circle key={i} cx={a.x} cy={a.y} r={7} fill={C.blush} opacity={a.y < sy ? 1 : 0} />
            ))}
          </g>
        )}
      </g>
      {/* sparkles */}
      {Array.from({length: 7}).map((_, i) => {
        const x = LX - 300 + rand(i * 5) * 600;
        const y = LY - 300 + rand(i * 9) * 600;
        const tw = (0.5 + 0.5 * Math.sin(s * 3 + i * 1.7)) * glow;
        return <path key={i} d={`M${x} ${y - 22} L ${x + 5} ${y - 5} L ${x + 22} ${y} L ${x + 5} ${y + 5} L ${x} ${y + 22} L ${x - 5} ${y + 5} L ${x - 22} ${y} L ${x - 5} ${y - 5} Z`} fill="#FFFFFF" opacity={tw} />;
      })}
    </g>
  );
};

const Hearts: React.FC<{s: number; k: number; seed?: number}> = ({s, k, seed = 1}) =>
  k > 0 ? (
    <g>
      {Array.from({length: 12}).map((_, i) => {
        const ph = (s * 0.35 + rand(i * 3 + seed)) % 1;
        const side = i % 2 ? 1 : -1;
        const x = W / 2 + side * (440 + rand(i * 7 + seed) * 70) + Math.sin(ph * 6 + i) * 16;
        const y = 1650 - ph * 1000;
        const r = 16 + rand(i * 11) * 14;
        return <path key={i} d={heartPath(x, y, r)} fill={i % 3 ? CORAL : C.blush} opacity={k * (1 - ph) * 0.85} />;
      })}
    </g>
  ) : null;

// =============== A: hook — the viral glow balm ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSecret = cue('secret');
  const tGlow = cue('glowing');
  const push = 1.02 + 0.08 * ease(prog(s, 0, S(1)));
  const swipe = 0.15 + 0.85 * ease(prog(s, 0, 1.2));
  const glow = 0.4 + 0.6 * ease(prog(s, tGlow - 0.4, tGlow + 0.4));
  const likes = Math.round(1200 + 98000 * easeOut(prog(s, 0, 2.6)));
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={5} cy={LY} glow={0.2} />
      <GlowLens s={s} swipe={swipe} glow={glow} />
      <Hearts s={s} k={1} />
      <g transform={`translate(0 ${-24 * ease(prog(s, 0, 1))})`}>
        <TallowJar x={830} y={720} sc={0.85} rot={-14} />
      </g>
      {/* viral counter */}
      <g transform="translate(220 700)">
        <rect x={-130} y={-46} width={260} height={92} rx={46} fill="rgba(23,10,16,0.7)" stroke={CORAL} strokeWidth={3} />
        <path d={heartPath(-82, 2, 18)} fill={CORAL} />
        <text x={20} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={38} fill={C.white}>
          {(likes / 1000).toFixed(1)}K
        </text>
      </g>
      <Pill x={W / 2} y={1600} k={ease(prog(s, tSecret - 0.3, tSecret + 0.2))} text="THE VIRAL GLOW SECRET?" color={C.plum} fill={BUTTER} size={30} />
    </Svg>
  );
};

// =============== B: half true — moisturizes, no miracle ===============
const Card: React.FC<{x: number; y: number; k: number; label: string; ok: boolean; on: number}> = ({x, y, k, label, ok, on}) => (
  <g transform={`translate(${x} ${y + (1 - k) * 60}) scale(${0.92 + 0.08 * on})`} opacity={k}>
    <rect x={-200} y={-170} width={400} height={340} rx={40} fill="rgba(23,10,16,0.62)" stroke={on > 0.5 ? (ok ? C.gold : CORAL) : 'rgba(238,221,226,0.35)'} strokeWidth={on > 0.5 ? 5 : 3} />
    <circle cx={0} cy={-40} r={78} fill={ok ? C.gold : CORAL} opacity={0.15 + 0.2 * on} />
    {ok ? (
      <path d="M-36 -40 L -10 -14 L 40 -66" stroke={C.gold} strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.4 + 0.6 * on} />
    ) : (
      <path d="M-32 -72 L 32 -8 M32 -72 L -32 -8" stroke={CORAL} strokeWidth={16} strokeLinecap="round" opacity={0.4 + 0.6 * on} />
    )}
    <text y={100} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={C.white} letterSpacing={2}>
      {label}
    </text>
  </g>
);
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tHalf = cue('half');
  const tMoist = cue('moisturizes.');
  const tMir = cue('miracle.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const stamp = ease(prog(s, tHalf - 0.15, tHalf + 0.25));
  const cards = ease(prog(s, cue('Tallow', 1) - 0.3, cue('Tallow', 1) + 0.3));
  const up = ease(prog(s, cue('Tallow', 1) - 0.5, cue('Tallow', 1) + 0.2));
  const m = ease(prog(s, tMoist - 0.4, tMoist + 0.2));
  const mir = ease(prog(s, tMir - 0.35, tMir + 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={13} />
      <g opacity={inK}>
        <g>
          <circle cx={W / 2} cy={1080 - 200 * up} r={300} fill={C.goldHot} opacity={0.12} filter="url(#blur30)" />
          <TallowJar x={W / 2} y={1080 - 200 * up} sc={1.25 - 0.55 * up} />
        </g>
        <Card x={290} y={1290} k={cards} label="MOISTURIZES" ok on={m} />
        <Card x={790} y={1290} k={cards} label="MIRACLE" ok={false} on={mir} />
      </g>
      <g transform={`translate(0 ${-530 * up})`}>
        <Stamp x={W / 2} y={1150} k={stamp} top="THE HYPE IS" big="HALF TRUE" color={C.gold} />
      </g>
    </Svg>
  );
};

// =============== C: it works like a lid — less water escapes ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tLid = cue('lid.');
  const tWater = cue('water');
  const top = 900;
  const epi = 230;
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const lid = ease(prog(s, tLid - 0.6, tLid + 0.15));
  const wk = ease(prog(s, tWater - 0.4, tWater + 0.2));
  const lidY = top - 70;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={12} />
        {/* water rising out of the skin; after the lid lands it bounces back */}
        {Array.from({length: 14}).map((_, i) => {
          const x = 70 + i * 72 + rand(i) * 20;
          const ph = (s * 0.5 + rand(i * 3)) % 1;
          const free = 1 - lid;
          const yIn = top + 160 - ph * 150;
          const yOut = top - 20 - ph * 380;
          const esc = i % 4 === 0 ? 1 : free; // a few still escape: "less", not "none"
          const y = ph < 0.3 ? yIn : esc > 0.5 ? yOut : top + 10 - Math.sin(((ph - 0.3) / 0.7) * Math.PI) * 30;
          return <Drop key={i} x={x} y={y} r={18} o={ph < 0.3 ? 0.9 : esc > 0.5 ? 0.9 * (1 - ph) : 0.9} />;
        })}
        {/* the tallow lid */}
        <g transform={`translate(0 ${(1 - lid) * -420})`} opacity={lid}>
          <path d={`M-80 ${lidY} Q ${W / 2} ${lidY - 30} ${W + 80} ${lidY} L ${W + 80} ${top + 6} L -80 ${top + 6} Z`} fill="url(#lidLayer)" opacity={0.95} />
          <path d={`M-80 ${lidY + 6} Q ${W / 2} ${lidY - 24} ${W + 80} ${lidY + 6}`} stroke="#FFFDF4" strokeWidth={6} fill="none" opacity={0.9} />
          <rect x={-80} y={lidY - 40} width={W + 160} height={60} fill={BUTTER} opacity={0.25} filter="url(#blur12)" />
        </g>
      </g>
      <Label x={60} y={top + epi + 70} text="YOUR SKIN" size={24} anchor="start" k={inK} color={C.white} />
      <g opacity={inK * (1 - 0.6 * wk)} transform={`translate(0 ${-40 * lid})`}>
        <circle cx={W / 2} cy={600} r={220} fill={C.goldHot} opacity={0.12} filter="url(#blur30)" />
        <TallowJar x={W / 2} y={600} sc={0.7} rot={lid * 18} />
      </g>
      <Pill x={W / 2} y={1560} k={inK * (1 - lid)} text="WATER LEAVES YOUR SKIN" color={C.water} size={32} />
      <Pill x={W / 2} y={1560} k={lid * (1 - wk)} text="A LID ON YOUR SKIN" color={C.plum} fill={BUTTER} size={36} />
      <Pill x={W / 2} y={1560} k={wk} text="LESS WATER ESCAPES" color={C.water} size={36} />
    </Svg>
  );
};

// =============== D: shares fats with your skin's own oil ===============
// fatty acid chain: zigzag carbon chain with an acid head; kink=true bends it (oleic)
const Chain: React.FC<{x: number; y: number; k: number; kink?: boolean; color: string; n?: number}> = ({x, y, k, kink, color, n = 16}) => {
  const pts: [number, number][] = [];
  let ang = 0;
  let px = 0;
  let py = 0;
  for (let i = 0; i < n; i++) {
    if (kink && i === Math.floor(n / 2)) ang = -0.55;
    pts.push([px, py + (i % 2 ? 14 : -14)]);
    px += 26 * Math.cos(ang);
    py += 26 * Math.sin(ang);
  }
  const m = Math.max(2, Math.round(n * k));
  const d = pts.slice(0, m).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  return (
    <g transform={`translate(${x} ${y})`} opacity={clamp(k * 3)}>
      <path d={d} stroke={color} strokeWidth={22} fill="none" opacity={0.25} filter="url(#blur4)" />
      <path d={d} stroke={color} strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      {pts.slice(0, m).map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={6} fill="#fff" opacity={0.85} />
      ))}
      <circle cx={-16} cy={-14} r={16} fill={CORAL} />
      <circle cx={-16} cy={-14} r={6} fill="#fff" opacity={0.7} />
    </g>
  );
};
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tFats = cue('fats,');
  const tOle = cue('oleic');
  const tPal = cue('palmitic');
  const tNat = cue('natural.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const panels = ease(prog(s, t0 - 0.4, t0 + 0.4));
  const ole = ease(prog(s, tOle - 0.4, tOle + 0.5));
  const pal = ease(prog(s, tPal - 0.4, tPal + 0.5));
  const fats = ease(prog(s, tFats - 0.5, tFats + 0.3));
  const nat = ease(prog(s, tNat - 0.5, tNat + 0.3));
  const panel = (y: number, title: string, icon: React.ReactNode) => (
    <g opacity={panels} transform={`translate(0 ${(1 - panels) * 40})`}>
      <rect x={90} y={y - 170} width={900} height={330} rx={44} fill="rgba(23,10,16,0.55)" stroke={nat > 0.5 ? C.gold : 'rgba(238,221,226,0.35)'} strokeWidth={nat > 0.5 ? 5 : 3} />
      <g transform={`translate(200 ${y - 10})`}>{icon}</g>
      <text x={200} y={y + 120} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.blush} letterSpacing={3}>
        {title}
      </text>
    </g>
  );
  const oilIcon = (
    <g>
      <circle r={78} fill={C.goldHot} opacity={0.2} filter="url(#blur12)" />
      <path d={dropPath(0, 10, 44)} fill="url(#globule)" />
    </g>
  );
  const jarIcon = (
    <g transform="translate(0 -10)">
      <TallowJar x={0} y={0} sc={0.42} />
    </g>
  );
  const y1 = 830;
  const y2 = 1260;
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={33} glow={0.12 + 0.2 * nat} />
      <g opacity={inK}>
        {panel(y1, "SKIN'S OIL", oilIcon)}
        {panel(y2, 'TALLOW', jarIcon)}
        {/* generic fat chains present from the start */}
        {[y1, y2].map((yy, j) =>
          [-60, 0, 60].map((dy, i) => (
            <g key={`${j}${i}`} opacity={0.35 * (1 - (i === 1 ? 0 : 0.5 * Math.max(ole, pal)))}>
              <Chain x={340} y={yy + dy + (i === 1 ? 0 : 0)} k={ease(prog(s, t0 - 0.3 + i * 0.15, t0 + 0.6 + i * 0.15))} kink={i === 1 && j === 0} color={C.blush} n={14} />
            </g>
          )),
        )}
        {/* shared fats */}
        <Chain x={340} y={y1 - 60} k={Math.max(0.0001, ole)} kink color={BUTTER} />
        <Chain x={340} y={y2 - 60} k={Math.max(0.0001, ole)} kink color={BUTTER} />
        <Chain x={340} y={y1 + 60} k={Math.max(0.0001, pal)} color={C.goldHot} />
        <Chain x={340} y={y2 + 60} k={Math.max(0.0001, pal)} color={C.goldHot} />
        <Label x={960} y={y1 - 70} text="OLEIC" size={30} anchor="end" k={ole} color={BUTTER} />
        <Label x={960} y={y2 - 70} text="OLEIC" size={30} anchor="end" k={ole} color={BUTTER} />
        <Label x={960} y={y1 + 140} text="PALMITIC" size={30} anchor="end" k={pal} color={C.goldHot} />
        <Label x={960} y={y2 + 140} text="PALMITIC" size={30} anchor="end" k={pal} color={C.goldHot} />
        {/* match lines */}
        {[ole, pal].map((k, i) => (
          <line key={i} x1={560 + i * 120} y1={y1 + (i ? 80 : -40)} x2={560 + i * 120} y2={y2 + (i ? 40 : -80)} stroke={C.gold} strokeWidth={4} strokeDasharray="10 10" opacity={k * 0.8} />
        ))}
      </g>
      <Pill x={W / 2} y={1600} k={fats * (1 - nat)} text="SHARED FATS" color={C.gold} size={34} />
      <Pill x={W / 2} y={1600} k={nat} text="WHY IT FEELS NATURAL" color={C.plum} fill={BUTTER} size={32} />
    </Svg>
  );
};

// =============== E: on oily, acne-prone skin a heavy lid can trap oil ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tOily = cue('oily,');
  const tLid = cue('lid', 4);
  const tTrap = cue('trap');
  const tClogs = cue('clog');
  const tRed = cue('inflame');
  const top = 1000;
  const epi = 230;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const push = 1.0 + 0.12 * ease(prog(s, tTrap, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const oily = ease(prog(s, tOily - 0.4, tOily + 0.4));
  const lid = ease(prog(s, tLid - 0.6, tLid + 0.1));
  const trap = ease(prog(s, tTrap - 0.2, tClogs));
  const clog = ease(prog(s, tClogs - 0.4, tClogs + 0.3));
  const red = ease(prog(s, tRed - 0.6, tRed + 0.4));
  const lidY = top - 80;
  return (
    <Svg cam={camZoom(push, fx, 1250)}>
      <Bg s={s} seed={43} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={16} follicles={[fx]} flush={0.7 * red} />
        <ellipse cx={fx + 80} cy={top + epi + 130} rx={130} ry={110} fill={C.oil} opacity={0.35 * oily} filter="url(#blur30)" />
        {/* oil rising up the follicle */}
        {Array.from({length: 7}).map((_, i) => {
          const ph = (s * 0.5 + i / 7) % 1;
          const yTop = y0 + 30 + 140 * (1 - trap) * 0 + 10;
          const y = top + epi + 100 - ph * (top + epi + 100 - yTop);
          return <circle key={i} cx={fx + Math.sin(ph * 9 + i) * 6} cy={y} r={12 * (1 - 0.3 * ph)} fill="url(#globule)" opacity={oily * (lid > 0.5 ? 1 : ph < 0.85 ? 1 : (1 - ph) * 6.6)} />;
        })}
        {/* trapped oil plug filling the canal */}
        {trap > 0 && (
          <path
            d={`M${fx - 38} ${y0 + 6} C ${fx - 24} ${y0 + 40}, ${fx - 18} ${y0 + 80}, ${fx - 16} ${y0 + 60 + 260 * trap} L ${fx + 16} ${y0 + 60 + 260 * trap} C ${fx + 18} ${y0 + 80}, ${fx + 24} ${y0 + 40}, ${fx + 38} ${y0 + 6} Z`}
            fill="url(#globule)"
            opacity={0.95}
          />
        )}
        {/* swelling + redness */}
        {clog > 0 && (
          <g>
            <ellipse cx={fx} cy={y0 + 140} rx={170 * clog} ry={200 * clog} fill="#FF4F5E" opacity={0.28 * clog + 0.2 * red} filter="url(#blur30)" />
            <path d={`M${fx - 150} ${y0 + 2} Q ${fx} ${y0 - 100 * clog} ${fx + 150} ${y0 + 2} Z`} fill="#EBA3A6" stroke="#FFF6F2" strokeWidth={4} opacity={clog} />
            <circle cx={fx} cy={y0 - 44 * clog} r={20 * clog} fill="#FBF0E4" opacity={clog} />
          </g>
        )}
        {/* heavy lid */}
        <g transform={`translate(0 ${(1 - lid) * -420})`} opacity={lid}>
          <path d={`M-80 ${lidY} Q ${W / 2} ${lidY - 40 - 60 * clog} ${W + 80} ${lidY} L ${W + 80} ${top + 6} L -80 ${top + 6} Z`} fill="url(#lidLayer)" opacity={0.92} />
          <path d={`M-80 ${lidY + 6} Q ${W / 2} ${lidY - 34 - 60 * clog} ${W + 80} ${lidY + 6}`} stroke="#FFFDF4" strokeWidth={6} fill="none" opacity={0.9} />
        </g>
        {/* trapped arrows bouncing back */}
        {trap > 0 &&
          [-1, 1].map((d, i) => (
            <path key={i} d={`M${fx + d * 70} ${y0 + 120} q ${d * 10} -70 0 -110 m -14 20 l 14 -20 l 14 20`} stroke={C.goldHot} strokeWidth={6} fill="none" strokeLinecap="round" opacity={trap * (1 - clog) * (0.6 + 0.4 * Math.sin(s * 6 + i))} />
          ))}
      </g>
      <Label x={fx + 120} y={top + epi + 250} text="OIL GLAND" size={26} anchor="start" k={oily} color={C.goldHot} />
      <Pill x={W / 2} y={640} k={oily * (1 - ease(prog(s, tTrap - 0.4, tTrap - 0.1)))} text="OILY, ACNE-PRONE SKIN" color={C.blush} size={34} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tTrap - 0.1, tTrap + 0.2)) * (1 - clog)} text="OIL TRAPPED" color={C.plum} fill={C.oil} size={38} />
      <Pill x={W / 2} y={640} k={clog} text="MAY CLOG + INFLAME" color={C.plum} fill={CORAL} size={38} />
      <CiteB text="AAD; Almatroud et al., J Cosmet Dermatol, 2025" k={ease(prog(s, tClogs - 0.4, tClogs + 0.2))} y={1700} />
    </Svg>
  );
};

// =============== F: the hype — 200 posts, 82% recommended tallow; Instagram 92% financial tie ===============
// Almatroud et al. 2025: 200 posts (50 per platform), "82% of posts across all platforms recommended tallow" (164/200);
// Instagram: financial bias 46/50 = 92% (Table 1). Grid = 200 posts; last 5 rows = the 50 Instagram posts.
const pickN = (n: number, total: number, seed: number) => {
  const idx = Array.from({length: total}).map((_, i) => i);
  idx.sort((a, b) => rand(a * 13 + seed) - rand(b * 13 + seed));
  return new Set(idx.slice(0, n));
};
const RECSET = pickN(164, 200, 3);
const FIN = pickN(46, 50, 99);
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t200 = cue('200');
  const t82 = cue('82%');
  const tIG = cue('Instagram,');
  const t92 = cue('92%');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const hype = ease(prog(s, t0 - 0.2, t0 + 0.5)) * (1 - ease(prog(s, t200 - 0.8, t200 - 0.3)));
  const tiles = prog(s, t200 - 0.5, t200 + 0.9);
  const rec = ease(prog(s, t82 - 0.6, t82 + 0.1));
  const ig = ease(prog(s, tIG - 0.4, tIG + 0.3));
  const fin = ease(prog(s, t92 - 0.6, t92 + 0.1));
  const pct82 = Math.round(82 * easeOut(prog(s, t82 - 0.8, t82 - 0.05)));
  const pct92 = Math.round(92 * easeOut(prog(s, t92 - 0.8, t92 - 0.05)));
  const gx = W / 2 - (9 * 76) / 2;
  const y0 = 790;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} glow={0.12} />
      {hype > 0 && (
        <g opacity={hype} transform={`translate(${W / 2} 1120) scale(${0.9 + 0.1 * hype})`}>
          <rect x={-200} y={-380} width={400} height={760} rx={56} fill="rgba(23,10,16,0.85)" stroke={C.blush} strokeWidth={6} />
          <clipPath id="feedClip">
            <rect x={-176} y={-340} width={352} height={680} rx={24} />
          </clipPath>
          <g clipPath="url(#feedClip)">
            {Array.from({length: 5}).map((_, i) => {
              const yy = -340 + i * 240 - ((s * 160) % 240);
              return (
                <g key={i} transform={`translate(0 ${yy})`}>
                  <rect x={-160} y={10} width={320} height={200} rx={18} fill={i % 2 ? '#5A3442' : '#6E4150'} />
                  <g transform="translate(0 110) scale(0.38)">
                    <TallowJar x={0} y={0} />
                  </g>
                  <path d={heartPath(120, 40, 14)} fill={CORAL} />
                </g>
              );
            })}
          </g>
        </g>
      )}
      <g opacity={inK * (1 - hype)}>
        {ig > 0 && <rect x={gx - 40} y={y0 + 15 * 42 - 30} width={9 * 76 + 80} height={5 * 42 + 26} rx={20} fill="rgba(242,200,121,0.08)" stroke={C.gold} strokeWidth={4} opacity={ig} />}
        {Array.from({length: 200}).map((_, i) => {
          const c = i % 10;
          const r = Math.floor(i / 10);
          const isIG = r >= 15;
          const cx = gx + c * 76;
          const cy = y0 + r * 42;
          const k = clamp(tiles * 1.5 - (r / 20) * 0.5 - rand(i) * 0.2);
          const hr = RECSET.has(i) ? rec * (1 - ig) : 0;
          const f = isIG && FIN.has(i - 150) ? fin : 0;
          const dim = isIG ? 0 : 0.65 * ig;
          return k > 0.01 ? (
            <g key={i} opacity={k * (1 - dim)}>
              <rect x={cx - 30} y={cy - 17} width={60} height={34} rx={8} fill={hr > 0.5 ? 'rgba(255,116,104,0.25)' : 'rgba(238,221,226,0.16)'} stroke="rgba(238,221,226,0.45)" strokeWidth={1.5} />
              <rect x={cx - 22} y={cy - 9} width={22} height={18} rx={4} fill="rgba(249,226,166,0.55)" />
              {hr > 0 && <path d={heartPath(cx + 14, cy + 1, 8 * hr)} fill={CORAL} />}
              {f > 0 && (
                <g opacity={f}>
                  <circle cx={cx + 14} cy={cy} r={13} fill={C.gold} />
                  <text x={cx + 14} y={cy + 6} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={18} fill={C.plum}>
                    $
                  </text>
                </g>
              )}
            </g>
          ) : null;
        })}
        <text x={W / 2} y={y0 + 20 * 42 + 34} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.gold} letterSpacing={3} opacity={ig}>
          THE 50 INSTAGRAM POSTS
        </text>
      </g>
            <Pill x={W / 2} y={640} k={ease(prog(s, t200 - 0.3, t200 + 0.2)) * (1 - rec)} text="200 SOCIAL POSTS" color={C.blush} size={36} />
      <Pill x={W / 2} y={640} k={rec * (1 - ig)} text={`${pct82}%`} color={C.plum} fill={CORAL} size={60} sub="RECOMMENDED TALLOW" />
      <Pill x={W / 2} y={640} k={ig} text={fin > 0 ? `${pct92}%` : 'INSTAGRAM'} color={C.plum} fill={C.gold} size={fin > 0 ? 60 : 38} sub={fin > 0 ? 'OF INSTAGRAM POSTS: FINANCIAL TIE' : ''} />
      <CiteB text="Almatroud et al., J Cosmet Dermatol, 2025 · 200 posts" k={inK * (1 - hype)} y={1700} />
    </Svg>
  );
};

// =============== G: dry, calm skin → a little fresh tallow can be fine; breakout-prone → skip it ===============
const Tube: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc}) rotate(-12)`}>
    <path d="M-44 -110 L 44 -110 L 36 90 L -36 90 Z" fill="#FBF1EE" stroke={C.blush} strokeWidth={3} />
    <rect x={-26} y={90} width={52} height={34} rx={8} fill={C.gold} />
    <rect x={-30} y={-60} width={60} height={70} rx={10} fill={C.blush} />
    <text y={-18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={14} fill={C.plum}>
      GENTLE
    </text>
    <path d="M-34 -100 L -30 80" stroke="#fff" strokeWidth={8} opacity={0.6} />
  </g>
);
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tDry = cue('Dry,');
  const tFine = cue('hurt.');
  const tBreak = cue('Breakout-prone?');
  const tSkip = cue('Skip');
  const tGentle = cue('gentle,');
  const tJob = cue('job.');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const L = ease(prog(s, tDry - 0.4, tDry + 0.3));
  const Lok = ease(prog(s, tFine - 0.4, tFine + 0.2));
  const R = Math.max(0.4 * L, ease(prog(s, tBreak - 0.4, tBreak + 0.3)));
  const skip = ease(prog(s, tSkip - 0.3, tSkip + 0.2));
  const g = ease(prog(s, tGentle - 0.5, tGentle + 0.3));
  const job = ease(prog(s, tJob - 0.5, tJob + 0.2));
  const card = (x: number, k: number, title: string, children: React.ReactNode, ring: string, on: number) => (
    <g transform={`translate(${x} ${960 + (1 - k) * 60}) scale(1.02)`} opacity={k}>
      <rect x={-220} y={-290} width={440} height={560} rx={44} fill="rgba(23,10,16,0.6)" stroke={on > 0.5 ? ring : 'rgba(238,221,226,0.35)'} strokeWidth={on > 0.5 ? 5 : 3} />
      <text y={-220} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white} letterSpacing={2}>
        {title}
      </text>
      {children}
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1150} seed={69} o={0.6} color={C.goldHot} />
      <g transform="translate(0 520)">
        <RealPlane s={s} seed={5} fx={{film: g, filmSheen: prog(s, tGentle, tJob + 0.5)}} />
      </g>
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g transform={`translate(${W / 2} 1000) scale(${1 - 0.25 * g}) translate(${-W / 2} -1000)`} opacity={1 - 0.35 * g}>
        {card(
          300,
          L,
          'DRY, CALM SKIN',
          <g>
            <SkinMacro cx={0} cy={-40} r={120} seed={11} />
            <path d="M-80 -70 l 30 10 M -20 -100 l 26 14 M 30 -20 l 30 8" stroke="#fff" strokeWidth={5} opacity={0.7} strokeLinecap="round" />
            <TallowJar x={110} y={40} sc={0.3} />
            <g opacity={Lok}>
              <rect x={-180} y={140} width={360} height={84} rx={42} fill={C.gold} />
              <text y={194} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.plum}>
                PROBABLY OK
              </text>
              <rect x={-120} y={88} width={240} height={44} rx={22} fill="rgba(23,10,16,0.9)" stroke={C.gold} strokeWidth={2} />
              <text y={118} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.gold} letterSpacing={2}>
                PATCH TEST FIRST
              </text>
            </g>
          </g>,
          C.gold,
          Lok,
        )}
        {card(
          780,
          R,
          'BREAKOUT-PRONE',
          <g>
            <SkinMacro cx={0} cy={-40} r={120} seed={12} redness={0.6} />
            {[
              [-50, -60],
              [30, -10],
              [-10, 30],
              [50, -80],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y - 40} r={20} fill="#E9505F" opacity={0.4} filter="url(#blur4)" />
                <circle cx={x} cy={y - 40} r={11} fill="#F5C9C4" />
              </g>
            ))}
            <TallowJar x={110} y={40} sc={0.3} o={1 - 0.5 * skip} />
            <path d="M60 -30 L 160 80" stroke={CORAL} strokeWidth={12} strokeLinecap="round" opacity={skip} />
            <g opacity={skip}>
              <rect x={-180} y={140} width={360} height={84} rx={42} fill={CORAL} />
              <text y={194} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum}>
                SKIP IT
              </text>
            </g>
          </g>,
          CORAL,
          skip,
        )}
      </g>
      {/* gentle, fragrance-free moisturizer */}
      <g opacity={g} transform={`translate(${W / 2} ${1460 - 30 * g})`}>
        <circle r={190} fill={C.goldHot} opacity={0.18} filter="url(#blur30)" />
        <Tube x={0} y={0} sc={1.1} />
        <g opacity={job}>
          <path d="M70 -80 L 96 -54 L 150 -112" stroke={C.gold} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <Pill x={W / 2} y={640} k={g} text="GENTLE · FRAGRANCE-FREE" color={C.plum} fill={C.gold} size={32} />
    </Svg>
  );
};

// =============== H: loop — glow from calm, sealed skin; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tJar = cue('jar.');
  const tSealed = cue('sealed');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const jarOut = ease(prog(s, tJar - 0.3, tJar + 0.5));
  const glow = 0.4 + 0.6 * ease(prog(s, tJar, tSealed + 0.3));
  const scan = prog(s, tSealed - 0.2, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={LY} glow={0.2 + 0.15 * glow} />
          <GlowLens s={s} swipe={1 - jarOut} glow={glow} scan={scan} calm={1} />
          <Hearts s={s} k={1 - jarOut} />
          <g transform={`translate(0 ${-60 * jarOut})`}>
            <TallowJar x={850} y={700} sc={0.62} rot={-14} o={1 - jarOut} />
          </g>
          <Pill x={W / 2} y={1600} k={ease(prog(s, tJar - 0.3, tJar + 0.1)) * (1 - ease(prog(s, tSealed - 0.4, tSealed - 0.1)))} text="NOT FROM A JAR" color={C.blush} size={32} />
          <Pill x={W / 2} y={1600} k={ease(prog(s, tSealed - 0.1, tSealed + 0.3)) * (1 - cardK)} text="CALM, SEALED SKIN" color={C.plum} fill={BUTTER} size={32} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
