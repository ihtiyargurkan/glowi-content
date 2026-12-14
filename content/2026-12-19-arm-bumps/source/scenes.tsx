import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: apricot (the keratin "corks" of keratosis pilaris)
const APR = '#FFB48C';
const APR_HOT = '#FFE2CC';
const KER = '#F7E9CF';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="aprGlow">
        <stop offset="0" stopColor={APR} stopOpacity="0.7" />
        <stop offset="1" stopColor={APR} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="kpBump" cx="0.42" cy="0.35">
        <stop offset="0" stopColor="#FFF8EC" />
        <stop offset="0.5" stopColor={KER} />
        <stop offset="1" stopColor="#D9B79A" />
      </radialGradient>
      <linearGradient id="plugG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF6E4" />
        <stop offset="0.6" stopColor={KER} />
        <stop offset="1" stopColor="#E2C29C" />
      </linearGradient>
      <linearGradient id="creamG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="1" stopColor={APR_HOT} stopOpacity="0.75" />
      </linearGradient>
      <linearGradient id="armG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3CFC8" />
        <stop offset="1" stopColor="#D49C97" />
      </linearGradient>
      <linearGradient id="corkG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#B9824F" />
        <stop offset="0.5" stopColor="#D9A66E" />
        <stop offset="1" stopColor="#A9713F" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.16}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#aprGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={APR_HOT} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.7)" />
      <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.9}>
        {text}
      </text>
    </g>
  ) : null;

// one keratosis-pilaris bump seen from above: a pale, rough keratin plug with a pink ring
const KBump: React.FC<{x: number; y: number; r?: number; red?: number; soft?: number; seed?: number}> = ({x, y, r = 15, red = 0.4, soft = 0, seed = 0}) => {
  const rr = r * (1 - 0.55 * soft);
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r * 2.3} fill="#E9505F" opacity={(0.1 + 0.35 * red) * (1 - 0.7 * soft)} filter="url(#blur4)" />
      <ellipse cx={1} cy={rr * 0.35} rx={rr * 1.15} ry={rr * 0.55} fill="#8E4257" opacity={0.3 * (1 - soft)} />
      <circle r={rr} fill="url(#kpBump)" opacity={1 - 0.5 * soft} />
      {soft < 0.8 &&
        [0, 1, 2, 3].map((k) => (
          <path
            key={k}
            d={`M${(rand(seed * 7 + k) - 0.5) * rr} ${(rand(seed * 11 + k) - 0.5) * rr} l ${4 + rand(k) * 5} ${-3 - rand(k + 3) * 4}`}
            stroke="#C9A47E"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.8 * (1 - soft)}
          />
        ))}
      <circle cx={-rr * 0.35} cy={-rr * 0.4} r={rr * 0.22} fill="#fff" opacity={0.75 * (1 - 0.6 * soft)} />
    </g>
  );
};

// the hook / loop lens: close-up of the back of the upper arm
const LX = W / 2;
const LY = 1080;
const LR = 390;
const KPTS = (() => {
  const out: {x: number; y: number}[] = [];
  for (let i = 0; out.length < 34 && i < 900; i++) {
    const a = rand(i * 3 + 21) * Math.PI * 2;
    const rr = Math.sqrt(rand(i * 7 + 9)) * (LR - 40);
    const p = {x: Math.cos(a) * rr, y: Math.sin(a) * rr};
    if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 100)) out.push(p);
  }
  return out;
})();

const ArmLens: React.FC<{s: number; id: string; red?: number; soft?: number; scan?: number; sheen?: number; rim?: string}> = ({s, id, red = 0.4, soft = 0, scan = 0, sheen = 0, rim = 'rgba(255,255,255,0.45)'}) => {
  const sy = LY - LR + 2 * LR * scan;
  const nodes = KPTS.map((b) => ({x: LX + b.x, y: LY + b.y}));
  return (
    <g>
      <circle cx={LX} cy={LY} r={LR + 140} fill={APR} opacity={0.12} filter="url(#blur30)" />
      <SkinMacro cx={LX} cy={LY} r={LR} seed={4} redness={0.15 + 0.35 * red} rim={rim} />
      <clipPath id={id}>
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {KPTS.map((b, i) => (
          <KBump key={i} x={LX + b.x} y={LY + b.y} r={14 + rand(i * 5) * 5} red={red} soft={soft} seed={i} />
        ))}
        {sheen > 0 && (
          <g opacity={sheen}>
            <circle cx={LX} cy={LY} r={LR} fill="#FFF7F2" opacity={0.18} />
            <rect x={LX - LR - 300 + ((s * 220) % (2 * LR + 600))} y={LY - LR} width={200} height={2 * LR} fill="#fff" opacity={0.35} transform={`skewX(-24)`} filter="url(#blur30)" />
          </g>
        )}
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
    </g>
  );
};

// exfoliating scrub brush seen from above
const Brush: React.FC<{x: number; y: number; rot?: number; o?: number}> = ({x, y, rot = 0, o = 1}) =>
  o > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <ellipse cx={8} cy={26} rx={170} ry={92} fill="#000" opacity={0.22} filter="url(#blur12)" />
      <rect x={-170} y={-80} width={340} height={160} rx={80} fill="#E7D4C2" stroke="#fff" strokeWidth={4} />
      <rect x={-150} y={-62} width={300} height={124} rx={62} fill="#C9A98E" />
      {Array.from({length: 33}).map((_, i) => (
        <circle key={i} cx={-125 + (i % 11) * 25} cy={-40 + Math.floor(i / 11) * 40} r={7} fill="#8A6A55" opacity={0.85} />
      ))}
      <rect x={150} y={-22} width={190} height={44} rx={22} fill="#D9B79A" stroke="#fff" strokeWidth={3} />
      <rect x={-130} y={-74} width={220} height={12} rx={6} fill="#fff" opacity={0.45} />
    </g>
  ) : null;

// friction / flakes kicked up by scrubbing
const Flakes: React.FC<{s: number; k: number; x: number; y: number; n?: number; seed?: number; color?: string}> = ({s, k, x, y, n = 12, seed = 1, color = KER}) =>
  k > 0.01 ? (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const ph = (s * 0.9 + rand(i * 3 + seed)) % 1;
        const a = rand(i * 5 + seed) * Math.PI * 2;
        const d = 60 + ph * 220;
        const fx = x + Math.cos(a) * d;
        const fy = y + Math.sin(a) * d * 0.7 - ph * 80;
        return <rect key={i} x={fx} y={fy} width={14} height={7} rx={3} fill={color} opacity={k * (1 - ph)} transform={`rotate(${ph * 300 + i * 40} ${fx} ${fy})`} />;
      })}
    </g>
  ) : null;

// keratin plug inside a follicle canal (cross-section), with the raised rough bump on top
const Plug: React.FC<{x: number; top: number; k: number; bump?: number; soft?: number; glow?: number}> = ({x, top, k, bump = 0, soft = 0, glow = 0}) => {
  if (k <= 0.01) return null;
  const y0 = surfY(x, top);
  const depth = 150 * k * (1 - 0.6 * soft);
  const b = bump * (1 - 0.75 * soft);
  const w = 1 - 0.35 * soft;
  return (
    <g>
      {glow > 0 && <ellipse cx={x} cy={y0 + 40} rx={110} ry={150} fill={APR} opacity={0.3 * glow} filter="url(#blur30)" />}
      <path
        d={`M${x - 40 * w} ${y0 + 2} C ${x - 24 * w} ${y0 + 40}, ${x - 18 * w} ${y0 + 80}, ${x - 16 * w} ${y0 + depth} L ${x + 16 * w} ${y0 + depth} C ${x + 18 * w} ${y0 + 80}, ${x + 24 * w} ${y0 + 40}, ${x + 40 * w} ${y0 + 2} Z`}
        fill="url(#plugG)"
        stroke="#C9A47E"
        strokeWidth={2.5}
      />
      {[0.25, 0.45, 0.65, 0.85].map((f, i) =>
        f * 150 < depth ? <path key={i} d={`M${x - 26 * w + f * 8} ${y0 + f * 150} q ${22 * w} 8 ${52 * w - f * 16} 0`} stroke="#D2B08C" strokeWidth={2} fill="none" opacity={0.8} /> : null,
      )}
      {b > 0.01 && (
        <g>
          <path d={`M${x - 78} ${y0 + 2} C ${x - 50} ${y0 - 6}, ${x - 34} ${y0 - 70 * b}, ${x} ${y0 - 74 * b} C ${x + 34} ${y0 - 70 * b}, ${x + 50} ${y0 - 6}, ${x + 78} ${y0 + 2} Z`} fill="#EBC1BA" stroke="#FFF3EE" strokeWidth={3} />
          <path d={`M${x - 42} ${y0 - 4} C ${x - 28} ${y0 - 50 * b}, ${x + 28} ${y0 - 50 * b}, ${x + 42} ${y0 - 4} Z`} fill="url(#plugG)" />
          {[-22, -6, 10, 24].map((dx, i) => (
            <path key={i} d={`M${x + dx} ${y0 - 40 * b + Math.abs(dx) * 0.6} l 8 -7`} stroke="#B98F6A" strokeWidth={3} strokeLinecap="round" opacity={b} />
          ))}
        </g>
      )}
    </g>
  );
};

const dropPath = (x: number, y: number, r: number) => `M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`;

// =============== A: hook — sandpaper arms, no matter how hard you scrub ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSand = cue('sandpaper,');
  const tScrub = cue('scrub?');
  const push = 1.02 + 0.08 * ease(prog(s, 0, S(1)));
  const swipe = Math.sin(s * 5.2);
  const bx = LX + 150 * swipe;
  const by = LY - 120 + 40 * Math.cos(s * 2.6);
  const still = ease(prog(s, tScrub - 0.3, tScrub + 0.15));
  const sand = ease(prog(s, tSand - 0.3, tSand + 0.2));
  const n = 1 + Math.min(4, Math.floor(prog(s, 0.1, tScrub) * 5));
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={5} cy={LY} glow={0.16 + 0.1 * sand} />
      <ArmLens s={s} id="lensA" red={0.45 + 0.2 * sand} />
      <Flakes s={s} k={0.9} x={bx} y={by + 40} n={14} seed={3} />
      {/* friction streaks */}
      <g opacity={0.55} stroke={APR_HOT} strokeWidth={5} strokeLinecap="round">
        {[-60, 0, 60].map((dy, i) => (
          <line key={i} x1={bx - 260} y1={by + 110 + dy} x2={bx - 190 + 40 * Math.abs(swipe)} y2={by + 110 + dy} opacity={Math.abs(swipe)} />
        ))}
      </g>
      <Brush x={bx} y={by} rot={-12 + 6 * swipe} />
      <Pill x={W / 2} y={1590} k={1 - still} text={`SCRUB #${n} THIS WEEK`} color={C.blush} size={32} />
      <Pill x={W / 2} y={1590} k={still} text="STILL ROUGH" color={C.plum} fill={APR} size={38} />
    </Svg>
  );
};

// =============== B: not dirt, not acne — keratosis pilaris, very common ===============
const ArmFigure: React.FC<{s: number; k: number; dots: number}> = ({s, k, dots}) => {
  // back view of the upper body: the bumps sit on the backs of the upper arms
  const arms = [
    {x0: 282, y0: 975, x1: 236, y1: 1410},
    {x0: 798, y0: 975, x1: 844, y1: 1410},
  ];
  const pts: {x: number; y: number}[] = [];
  arms.forEach((a, j) => {
    for (let i = 0; i < 12; i++) {
      const t = 0.08 + rand(i * 3 + j * 17) * 0.45;
      const off = (rand(i * 7 + j * 5) - 0.5) * 70;
      pts.push({x: a.x0 + (a.x1 - a.x0) * t + off, y: a.y0 + (a.y1 - a.y0) * t});
    }
  });
  return (
    <g opacity={k}>
      <ellipse cx={540} cy={1150} rx={420} ry={420} fill={APR} opacity={0.1} filter="url(#blur30)" />
      {arms.map((a, j) => (
        <g key={j}>
          <path d={`M${a.x0} ${a.y0} L ${a.x1} ${a.y1}`} stroke="url(#armG)" strokeWidth={128} strokeLinecap="round" />
          <path d={`M${a.x1} ${a.y1} L ${a.x1 + (j ? 8 : -8)} ${a.y1 + 120}`} stroke="url(#armG)" strokeWidth={96} strokeLinecap="round" />
        </g>
      ))}
      <path d="M352 950 C 352 905, 410 884, 480 874 L 600 874 C 670 884, 728 905, 728 950 L 704 1480 L 376 1480 Z" fill="url(#armG)" />
      <ellipse cx={450} cy={1040} rx={70} ry={95} fill="#fff" opacity={0.12} filter="url(#blur12)" />
      <ellipse cx={630} cy={1040} rx={70} ry={95} fill="#fff" opacity={0.12} filter="url(#blur12)" />
      <path d="M376 1480 L 704 1480 L 716 1300 C 640 1340, 440 1340, 364 1300 Z" fill="#B9737F" opacity={0.35} />
      <path d="M420 990 q 30 70 80 90 M660 990 q -30 70 -80 90" stroke="#C98A8E" strokeWidth={3} fill="none" opacity={0.3} />
      <rect x={500} y={790} width={80} height={110} rx={30} fill="url(#armG)" />
      <circle cx={540} cy={740} r={100} fill="#4A2431" />
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M${470 + i * 16} 655 q ${-6 + (i % 3) * 4} 90 ${-4 + (i % 2) * 8} 175`} stroke="#6B3A49" strokeWidth={6} fill="none" opacity={0.8} />
      ))}
      {pts.map((p, i) => (
        <KBump key={i} x={p.x} y={p.y + Math.sin(s * 1.5 + i) * 1} r={9} red={0.6} soft={1 - clamp(dots * 26 - i)} seed={i} />
      ))}
    </g>
  );
};

export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tDirt = cue('dirt,');
  const tAcne = cue('acne.');
  const tCalled = cue('called');
  const tCommon = cue('common.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dK = ease(prog(s, tDirt - 0.3, tDirt + 0.2));
  const aK = ease(prog(s, tAcne - 0.3, tAcne + 0.2));
  const nameK = ease(prog(s, tCalled - 0.2, tCalled + 0.4));
  const comK = ease(prog(s, tCommon - 0.3, tCommon + 0.2));
  const dots = prog(s, t0 - 0.4, tCalled + 0.6);
  const cross = (k: number) => (
    <path d="M-80 -80 L 80 80 M80 -80 L -80 80" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1080)}>
      <Bg s={s} seed={13} cy={1080} glow={0.12 + 0.2 * nameK} />
      <g opacity={inK}>
        <ArmFigure s={s} k={1} dots={dots} />
      </g>
      <Tile x={250} y={640} k={dK * (1 - 0.5 * nameK)} base={0.35 * inK} label="DIRT" sc={0.8}>
        <g>
          {Array.from({length: 9}).map((_, i) => (
            <circle key={i} cx={(rand(i * 3) - 0.5) * 90} cy={(rand(i * 7) - 0.5) * 90} r={6 + rand(i) * 8} fill="#7A5A44" />
          ))}
          {cross(dK)}
        </g>
      </Tile>
      <Tile x={830} y={640} k={aK * (1 - 0.5 * nameK)} base={0.35 * inK} label="ACNE" sc={0.8}>
        <g>
          <circle r={46} fill="#E9505F" opacity={0.4} filter="url(#blur4)" />
          <circle r={32} fill="#EBA3A6" />
          <circle r={12} fill="#FBF0E4" />
          {cross(aK)}
        </g>
      </Tile>
      <Pill x={W / 2} y={1580} k={inK * (1 - nameK)} text="BACKS OF THE UPPER ARMS" color={C.white} size={28} />
      <Pill x={W / 2} y={1580} k={nameK} text="KERATOSIS PILARIS" color={C.plum} fill={APR} size={40} sub={comK > 0.3 ? 'VERY COMMON' : ''} />
    </Svg>
  );
};

// =============== C: keratin is made, sheds — but piles up at some follicles ===============
const FOLL = [300, 790];
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tKer = cue('keratin,');
  const tFoll = cue('follicles,');
  const tPiles = cue('piles');
  const tShed = cue('shedding.');
  const top = 1000;
  const epi = 230;
  const push = 1.0 + 0.07 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const ker = ease(prog(s, tKer - 0.4, tKer + 0.2));
  const fol = ease(prog(s, tFoll - 0.3, tFoll + 0.3));
  const pile = ease(prog(s, tPiles - 0.4, tShed + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={12} follicles={FOLL} />
        {/* outer layer glows as keratin */}
        <path d={`M-60 ${top - 4} ${Array.from({length: 61}).map((_, i) => `L ${-60 + i * 20} ${surfY(-60 + i * 20, top) + 18}`).join(' ')}`} stroke={APR_HOT} strokeWidth={22} fill="none" opacity={0.55 * ker} filter="url(#blur4)" />
        {/* normal shedding: flakes drift up and away between follicles */}
        {Array.from({length: 18}).map((_, i) => {
          const x0 = 40 + rand(i * 3 + 4) * 1000;
          if (FOLL.some((f) => Math.abs(f - x0) < 110)) return null;
          const ph = (s * 0.32 + rand(i * 5)) % 1;
          const x = x0 + Math.sin(ph * 5 + i) * 20;
          const y = surfY(x0, top) - 10 - ph * 320;
          return <rect key={i} x={x} y={y} width={30} height={11} rx={5} fill={KER} opacity={(0.4 + 0.6 * ker) * (1 - ph)} transform={`rotate(${ph * 120 + i * 20} ${x} ${y})`} />;
        })}
        {/* piling up at the follicle openings */}
        {FOLL.map((fx, j) => (
          <g key={j}>
            {fol > 0 && <circle cx={fx} cy={surfY(fx, top) + 30} r={120} fill="none" stroke={APR} strokeWidth={5} strokeDasharray="12 10" opacity={fol * (1 - pile)} />}
            {Array.from({length: 9}).map((_, i) => {
              const k = clamp(pile * 9 - i);
              const y = surfY(fx, top) + 70 - i * 13;
              return k > 0 ? <rect key={i} x={fx - 34 + (i % 2) * 6} y={y - 30 * (1 - k)} width={60 - (i % 3) * 4} height={13} rx={6} fill={KER} stroke="#C9A47E" strokeWidth={1.5} opacity={k} /> : null;
            })}
          </g>
        ))}
      </g>
      <Pill x={W / 2} y={640} k={ker * (1 - ease(prog(s, tFoll - 0.5, tFoll - 0.2)))} text="KERATIN" color={C.plum} fill={APR} size={42} sub="A TOUGH PROTEIN" />
      <Pill x={W / 2} y={640} k={ease(prog(s, tFoll - 0.2, tFoll + 0.2)) * (1 - ease(prog(s, tPiles - 0.4, tPiles - 0.1)))} text="HAIR FOLLICLES" color={C.blush} size={36} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tPiles - 0.1, tPiles + 0.3))} text="PILES UP" color={C.plum} fill={APR} size={40} sub="INSTEAD OF SHEDDING" />
      <Label x={60} y={top - 40} text="SHEDS NORMALLY" size={24} anchor="start" k={inK * (1 - pile)} color={KER} />
    </Svg>
  );
};

// =============== D: it hardens into a plug — like a cork in a bottle — lifting a rough bump ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tPlug = cue('plug,');
  const tCork = cue('cork');
  const tBottle = cue('bottle.');
  const tBump = cue('bump.');
  const top = 1110;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const push = 1.04 + 0.08 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const plug = 0.35 + 0.65 * ease(prog(s, t0 - 0.2, tPlug + 0.3));
  const cork = ease(prog(s, tCork - 0.3, tCork + 0.2));
  const press = ease(prog(s, tBottle - 0.2, tBottle + 0.4));
  const bump = ease(prog(s, tBump - 0.8, tBump + 0.1));
  const bottleOut = ease(prog(s, tBump - 0.9, tBump - 0.4));
  return (
    <Svg cam={camZoom(push, fx, 1150)}>
      <Bg s={s} seed={33} cy={850} glow={0.14 + 0.15 * cork} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={14} follicles={[fx]} flush={0.25 * bump} />
        <Plug x={fx} top={top} k={plug} bump={bump} glow={cork} />
      </g>
      {/* bottle + cork, aligned right above the follicle */}
      {cork > 0 && (
        <g opacity={cork * (1 - bottleOut)} transform={`translate(${fx} ${770 + 30 * (1 - cork)}) scale(0.8)`}>
          <path d="M-60 40 L -60 -60 Q -60 -90 -40 -100 L 40 -100 Q 60 -90 60 -60 L 60 40" fill="rgba(210,240,230,0.12)" stroke="rgba(255,255,255,0.8)" strokeWidth={6} />
          <path d="M-60 40 Q -130 70 -130 140 L -130 250 Q -130 270 -110 270 L 110 270 Q 130 270 130 250 L 130 140 Q 130 70 60 40" stroke="rgba(255,255,255,0.8)" strokeWidth={6} fill="rgba(210,240,230,0.08)" />
          <rect x={-128} y={150} width={256} height={118} rx={18} fill={APR} opacity={0.18} />
          <g transform={`translate(0 ${-150 + 70 * press})`}>
            <rect x={-46} y={-40} width={92} height={90} rx={10} fill="url(#corkG)" stroke="#7A4E2A" strokeWidth={3} />
            {[[-20, -10], [10, 14], [24, -22], [-10, 28]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={4} fill="#7A4E2A" opacity={0.6} />
            ))}
          </g>
          <path d="M-36 -80 L -36 20" stroke="#fff" strokeWidth={8} opacity={0.3} strokeLinecap="round" />
        </g>
      )}
      <Label x={fx + 90} y={y0 - 40} text="KERATIN PLUG" size={24} anchor="start" k={plug * (1 - bump)} color={KER} />
      <Pill x={W / 2} y={600} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - ease(prog(s, tCork - 0.5, tCork - 0.25)))} text="IT HARDENS" color={C.blush} size={38} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tCork - 0.25, tCork + 0.1)) * (1 - ease(prog(s, tBump - 1.0, tBump - 0.7)))} text="LIKE A CORK" color={C.plum} fill={APR} size={40} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tBump - 0.7, tBump - 0.3))} text="A ROUGH LITTLE BUMP" color={C.plum} fill={APR} size={36} />
    </Svg>
  );
};

// =============== E1: dry air makes the corks worse ===============
const Gauge: React.FC<{x: number; y: number; v: number; k: number}> = ({x, y, v, k}) => (
  <g transform={`translate(${x} ${y})`} opacity={k}>
    <circle r={120} fill="rgba(23,10,16,0.7)" stroke="rgba(238,221,226,0.4)" strokeWidth={4} />
    <path d="M-90 40 A 100 100 0 1 1 90 40" stroke="rgba(238,221,226,0.25)" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M-90 40 A 100 100 0 1 1 90 40" stroke={C.water} strokeWidth={16} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${0.05 + 0.95 * v} 1`} />
    <g transform={`rotate(${-130 + 260 * v})`}>
      <line x1={0} y1={0} x2={0} y2={-80} stroke={C.white} strokeWidth={7} strokeLinecap="round" />
    </g>
    <circle r={12} fill={C.white} />
    <text y={78} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.blush} letterSpacing={3}>
      HUMIDITY
    </text>
  </g>
);

export const SceneE1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tDry = cue('Dry');
  const tWorse = cue('worse.', 4);
  const top = 1060;
  const push = 1.0 + 0.06 * ease(prog(s, t0, cue('In', 4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dry = ease(prog(s, tDry - 0.4, tWorse + 0.2));
  const worse = ease(prog(s, tWorse - 0.5, tWorse + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={43} cy={820} glow={0.12} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={16} follicles={FOLL} flush={0.25 * worse} />
        {FOLL.map((fx, j) => (
          <Plug key={j} x={fx} top={top} k={0.75 + 0.25 * worse} bump={0.55 + 0.45 * worse} glow={worse} />
        ))}
        {/* surface cracks/flakes when dry */}
        {Array.from({length: 10}).map((_, i) => {
          const x = 60 + i * 105;
          if (FOLL.some((f) => Math.abs(f - x) < 90)) return null;
          const y = surfY(x, top);
          return <path key={i} d={`M${x - 26} ${y - 2} l 18 -10 l 16 6`} stroke={KER} strokeWidth={5} fill="none" strokeLinecap="round" opacity={dry} />;
        })}
      </g>
      {/* dry wind */}
      <g opacity={dry} stroke={C.blush} strokeWidth={5} fill="none" strokeLinecap="round">
        {Array.from({length: 6}).map((_, i) => {
          const y = 800 + i * 40;
          const x = ((s * 420 + i * 190) % (W + 500)) - 350;
          return <path key={i} d={`M${x} ${y} q 90 -22 180 0 t 180 0`} opacity={0.45} />;
        })}
      </g>
      <Gauge x={W / 2} y={620} v={0.85 - 0.75 * dry} k={inK} />
      <Pill x={W / 2} y={1560} k={worse} text="DRY AIR → BIGGER CORKS" color={C.plum} fill={APR} size={32} />
    </Svg>
  );
};

// =============== E2: study — 49 people, 80% said it changes with the seasons ===============
const LIT = (() => {
  const idx = Array.from({length: 49}).map((_, i) => i);
  idx.sort((a, b) => rand(a * 13 + 5) - rand(b * 13 + 5));
  return new Set(idx.slice(0, 39)); // 80% of 49 ≈ 39
})();
export const SceneE2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('In', 4);
  const t49 = cue('49');
  const t80 = cue('80%');
  const tSeas = cue('seasons.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dots = prog(s, t0 - 0.9, t0 - 0.1);
  const lit = ease(prog(s, t80 - 0.8, t80 - 0.1));
  const pct = Math.round(80 * easeOut(prog(s, t80 - 0.8, t80 - 0.05)));
  const seas = ease(prog(s, tSeas - 0.4, tSeas + 0.2));
  const gx = W / 2 - 3 * 100;
  const gy = 830;
  const flip = Math.sin(s * 2.2) > 0;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={63} cy={1100} glow={0.1 + 0.25 * lit} />
      <g opacity={inK}>
        {Array.from({length: 49}).map((_, i) => {
          const c = i % 7;
          const r = Math.floor(i / 7);
          const k = clamp(dots * 1.5 - (r / 7) * 0.5 - rand(i) * 0.2);
          const on = LIT.has(i) ? lit : 0;
          const x = gx + c * 100;
          const y = gy + r * 100;
          return k > 0.01 ? (
            <g key={i} opacity={k} transform={`translate(${x} ${y})`}>
              {on > 0 && <circle r={40} fill={APR} opacity={0.3 * on} filter="url(#blur4)" />}
              <circle cy={-14} r={15} fill={on > 0.5 ? APR : 'rgba(238,221,226,0.55)'} />
              <path d="M-24 26 Q -24 4 0 4 Q 24 4 24 26 Z" fill={on > 0.5 ? APR : 'rgba(238,221,226,0.55)'} />
              {on > 0.5 && seas > 0 && (
                <g transform="translate(26 -34) scale(0.5)" opacity={seas}>
                  {flip ? (
                    <g stroke="#fff" strokeWidth={6} strokeLinecap="round">
                      <line x1={-20} y1={0} x2={20} y2={0} />
                      <line x1={-10} y1={-17} x2={10} y2={17} />
                      <line x1={10} y1={-17} x2={-10} y2={17} />
                    </g>
                  ) : (
                    <circle r={14} fill={C.goldHot} />
                  )}
                </g>
              )}
            </g>
          ) : null;
        })}
      </g>
      <Pill x={W / 2} y={630} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - ease(prog(s, t80 - 1.1, t80 - 0.8)))} text="49 PEOPLE WITH THESE BUMPS" color={C.blush} size={34} />
      <Pill x={W / 2} y={630} k={lit} text={`${pct}%`} color={C.plum} fill={APR} size={62} sub={s > tSeas - 0.6 ? 'SAID THEY CHANGE WITH THE SEASONS' : ''} />
      <CiteB text="Poskitt & Wilkinson, Br J Dermatol, 1994 · 49 people with KP" k={inK} y={1640} />
    </Svg>
  );
};

// =============== F: scrubbing harder backfires — irritates, can make the bumps worse ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tBack = cue('backfires.');
  const tIrr = cue('irritates');
  const tWorse = cue('worse.', 5);
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const back = ease(prog(s, tBack - 0.4, tBack + 0.2));
  const irr = ease(prog(s, tIrr - 0.4, tWorse + 0.3));
  const swipe = Math.sin(s * 7.5);
  const bx = LX + 170 * swipe;
  const by = LY + 60 + 50 * Math.cos(s * 3.7);
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={53} cy={LY} glow={0.12} />
      <ellipse cx={LX} cy={LY} rx={LR + 60} ry={LR + 60} fill="#FF4F5E" opacity={0.18 * irr} filter="url(#blur30)" />
      <g opacity={inK}>
        <ArmLens s={s} id="lensF" red={0.45 + 0.55 * irr} rim={irr > 0.5 ? 'rgba(255,116,104,0.8)' : 'rgba(255,255,255,0.45)'} />
        {/* irritation sparks */}
        {irr > 0 &&
          KPTS.slice(0, 14).map((b, i) => {
            const ph = (s * 1.4 + rand(i * 3)) % 1;
            return <circle key={i} cx={LX + b.x} cy={LY + b.y} r={20 + 30 * ph} fill="none" stroke={C.uvb} strokeWidth={4 * (1 - ph)} opacity={irr * (1 - ph)} />;
          })}
        <Flakes s={s} k={1} x={bx} y={by + 40} n={16} seed={7} />
        <Brush x={bx} y={by} rot={-12 + 10 * swipe} />
      </g>
      <Pill x={W / 2} y={600} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - back)} text="SCRUBBING HARDER" color={C.blush} size={36} />
      <Pill x={W / 2} y={600} k={back * (1 - ease(prog(s, tIrr - 0.5, tIrr - 0.2)))} text="BACKFIRES" color={C.plum} fill={C.uvb} size={42} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tIrr - 0.2, tIrr + 0.2))} text="IRRITATED · REDDER" color={C.uvb} size={36} sub="CAN MAKE BUMPS WORSE" />
      <CiteB text="American Academy of Dermatology · KP self-care" k={ease(prog(s, tIrr - 0.3, tIrr + 0.3))} y={1640} />
    </Svg>
  );
};

// =============== G: soften them — urea or lactic acid on damp skin, short warm showers ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSoft = cue('soften');
  const tUrea = cue('urea');
  const tDamp = cue('damp');
  const tShow = cue('showers');
  const top = 1180;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const cream = ease(prog(s, tSoft - 0.2, tUrea + 0.4));
  const soft = ease(prog(s, tUrea, tShow + 1.2));
  const damp = k(tDamp);
  const base = 0.6 * inK;
  const active = s < tDamp - 0.2 ? 0 : s < tShow - 0.2 ? 1 : 2;
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={69} cy={1150} glow={0.14 + 0.1 * cream} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={18} follicles={[fx]} flush={0.15 * (1 - soft)} />
        <Plug x={fx} top={top} k={1} bump={1} soft={soft} glow={0.4 * (1 - soft)} />
        {/* cream layer spreading on the surface */}
        <clipPath id="creamClip">
          <rect x={fx - 600 * cream} y={top - 200} width={1200 * cream} height={240} />
        </clipPath>
        <g clipPath="url(#creamClip)">
          <path d={`M-60 ${top - 26} ${Array.from({length: 61}).map((_, i) => `L ${-60 + i * 20} ${surfY(-60 + i * 20, top) - 26 - (Math.abs(-60 + i * 20 - fx) < 90 ? 40 * (1 - soft) : 0)}`).join(' ')} L ${W + 60} ${top + 10} L -60 ${top + 10} Z`} fill="url(#creamG)" opacity={0.7} />
        </g>
        {/* active molecules diffusing into the plug */}
        {cream > 0.5 &&
          Array.from({length: 10}).map((_, i) => {
            const ph = (s * 0.6 + i / 10) % 1;
            const x = fx + (rand(i * 3) - 0.5) * 260 * (1 - ph);
            const y = y0 - 70 + ph * 150;
            return (
              <polygon
                key={i}
                points={Array.from({length: 6}).map((__, j) => `${x + Math.cos((j * Math.PI) / 3 + s) * 10},${y + Math.sin((j * Math.PI) / 3 + s) * 10}`).join(' ')}
                fill={APR}
                opacity={(cream - 0.5) * 2 * (1 - ph) * (1 - soft * 0.6)}
              />
            );
          })}
        {damp > 0 &&
          [-330, -200, 210, 340].map((dx, i) => {
            const x = fx + dx;
            const y = surfY(x, top) - 40;
            return <path key={i} d={dropPath(x, y, 16)} fill={C.water} opacity={damp * (0.8 + 0.2 * Math.sin(s * 3 + i))} />;
          })}
      </g>
      <CiteB text="American Academy of Dermatology · KP self-care" k={inK} y={1660} />
      <Pill x={fx + 270} y={y0 - 120} k={soft} text="PLUG SOFTENS" color={C.plum} fill={KER} size={24} />
      <Tile x={215} y={680} k={active === 0 ? Math.max(k(tUrea), 0.6 * k(tSoft)) : 0.55} base={base} label="UREA / LACTIC ACID" sc={0.9}>
        <g>
          <rect x={-46} y={-20} width={92} height={62} rx={14} fill={C.blush} />
          <rect x={-52} y={-44} width={104} height={28} rx={9} fill={APR} />
          <path d="M-20 14 q 20 -16 40 0" stroke={APR} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={540} y={680} k={active === 1 ? damp : active > 1 ? 0.55 : 0} base={base} label="ON DAMP SKIN" sc={0.9}>
        <g>
          <path d={dropPath(-22, 6, 20)} fill={C.water} />
          <path d={dropPath(24, -8, 16)} fill={C.water} />
          <circle cx={-28} cy={0} r={5} fill="#fff" opacity={0.8} />
        </g>
      </Tile>
      <Tile x={865} y={680} k={active === 2 ? k(tShow) : 0} base={base} label="SHORT, WARM SHOWERS" sc={0.9}>
        <g>
          <circle r={46} fill="none" stroke={C.blush} strokeWidth={7} />
          <path d="M0 0 L 0 -30 M0 0 L 22 10" stroke={C.blush} strokeWidth={7} strokeLinecap="round" />
          {[-30, -10, 10, 30].map((dx, i) => (
            <line key={i} x1={dx} y1={58} x2={dx - 6} y2={78} stroke={C.water} strokeWidth={5} strokeLinecap="round" />
          ))}
        </g>
      </Tile>
    </Svg>
  );
};

// =============== H: loop — the same arm, softened; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tSoft = cue('softening.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const soft = ease(prog(s, t0 + 0.3, tSoft + 0.2));
  const scan = prog(s, tSoft - 0.1, tGlowi - 0.1);
  const brushOut = ease(prog(s, t0 - 0.2, t0 + 1.2));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={LY} glow={0.2} />
          <ArmLens s={s} id="lensH" red={0.45 * (1 - soft)} soft={soft} sheen={soft} scan={scan} rim={soft > 0.5 ? 'rgba(255,226,204,0.85)' : 'rgba(255,255,255,0.45)'} />
          <Brush x={LX + 150 * Math.sin(s * 2) + 500 * brushOut} y={LY - 120 - 200 * brushOut} rot={-12 + 30 * brushOut} o={1 - brushOut} />
          <Pill x={W / 2} y={1590} k={ease(prog(s, t0, t0 + 0.4)) * (1 - ease(prog(s, tSoft - 0.9, tSoft - 0.6)))} text="NOT SCRUBBING HARDER" color={C.blush} size={30} />
          <Pill x={W / 2} y={1590} k={ease(prog(s, tSoft - 0.6, tSoft - 0.1)) * (1 - cardK)} text="SOFTENING" color={C.plum} fill={APR} size={36} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE1, SceneE2, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), cue('In', 4), S(5), S(6), S(7), end];
