import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: sport teal (sweat + workout fabric)
const TEAL = '#8FDCCB';
const TEAL_HOT = '#D9FFF4';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="tealGlow">
        <stop offset="0" stopColor={TEAL} stopOpacity="0.7" />
        <stop offset="1" stopColor={TEAL} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pimG" cx="0.4" cy="0.32">
        <stop offset="0" stopColor="#FBE0DA" />
        <stop offset="0.55" stopColor="#EBA3A6" />
        <stop offset="1" stopColor="#C9606F" />
      </radialGradient>
      <linearGradient id="bodyG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#F3CFC8" />
        <stop offset="0.6" stopColor="#E5B3AC" />
        <stop offset="1" stopColor="#C98E8C" />
      </linearGradient>
      <linearGradient id="armG2" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#D9A29E" />
        <stop offset="1" stopColor="#ECC2BB" />
      </linearGradient>
      <linearGradient id="packG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#5C3A4C" />
        <stop offset="1" stopColor="#3A2130" />
      </linearGradient>
      <pattern id="knit" width="26" height="22" patternUnits="userSpaceOnUse">
        <rect width="26" height="22" fill={TEAL} opacity="0.55" />
        <path d="M0 11 q 6.5 -9 13 0 q 6.5 9 13 0" stroke={TEAL_HOT} strokeWidth="3" fill="none" opacity="0.8" />
      </pattern>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.16}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#tealGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={TEAL_HOT} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.72)" />
      <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.92}>
        {text}
      </text>
    </g>
  ) : null;

// one pimple seen from above
const Pim: React.FC<{x: number; y: number; r?: number; k?: number}> = ({x, y, r = 14, k = 1}) =>
  k > 0.02 ? (
    <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k})`} opacity={k}>
      <circle r={r * 2} fill="#E9505F" opacity={0.35} filter="url(#blur4)" />
      <circle r={r} fill="url(#pimG)" />
      <circle cy={-r * 0.1} r={r * 0.32} fill="#FBF0E4" opacity={0.9} />
    </g>
  ) : null;

// ---------------- back-view torso ----------------
const TORSO =
  'M478 800 L 602 800 C 604 858, 642 878, 742 893 C 832 906, 872 948, 874 1010 C 862 1150, 806 1350, 794 1730 L 286 1730 C 274 1350, 218 1150, 206 1010 C 208 948, 248 906, 338 893 C 438 878, 476 858, 478 800 Z';
// breakout points on the upper back + shoulders (spaced, inside the torso)
const BPTS = (() => {
  const out: {x: number; y: number}[] = [];
  for (let i = 0; out.length < 30 && i < 2000; i++) {
    const x = 270 + rand(i * 3 + 7) * 540;
    const y = 930 + Math.pow(rand(i * 7 + 2), 1.3) * 470;
    const half = 270 - (y - 930) * 0.12 - Math.abs(y - 1000) * 0.02;
    if (Math.abs(x - 540) > half) continue;
    if (Math.abs(x - 540) < 26) continue; // keep the spine line clean
    if (out.every((q) => Math.hypot(q.x - x, q.y - y) > 62)) out.push({x, y});
  }
  return out;
})();
// points along the strap / pack-rub zones
const RUB = [
  {x: 400, y: 915}, {x: 430, y: 975}, {x: 372, y: 1040}, {x: 680, y: 915}, {x: 650, y: 975}, {x: 708, y: 1040},
  {x: 440, y: 1290}, {x: 540, y: 1270}, {x: 640, y: 1290}, {x: 490, y: 1250}, {x: 595, y: 1250},
];

const BackFigure: React.FC<{s: number; id: string; bumps?: number; red?: number; calm?: number; pack?: number; rub?: number; scan?: number; sheen?: number}> = ({
  s,
  id,
  bumps = 1,
  red = 0.3,
  calm = 0,
  pack = 0,
  rub = 0,
  scan = 0,
  sheen = 0,
}) => {
  const sy = 860 + 880 * scan;
  const jig = Math.sin(s * 7) * 6 * pack;
  return (
    <g>
      <ellipse cx={540} cy={1200} rx={460} ry={520} fill={TEAL} opacity={0.1} filter="url(#blur30)" />
      {/* arms */}
      <path d="M232 990 C 200 1150, 180 1350, 172 1560" stroke="url(#armG2)" strokeWidth={118} strokeLinecap="round" fill="none" />
      <path d="M848 990 C 880 1150, 900 1350, 908 1560" stroke="url(#armG2)" strokeWidth={118} strokeLinecap="round" fill="none" />
      {/* neck + head (hair tied up) */}
      <rect x={490} y={700} width={100} height={140} rx={40} fill="#E2AEA8" />
      <circle cx={540} cy={650} r={108} fill="#4A2431" />
      <circle cx={540} cy={545} r={46} fill="#5A2E3C" />
      {Array.from({length: 8}).map((_, i) => (
        <path key={i} d={`M${470 + i * 20} 590 q ${-4 + (i % 3) * 4} 70 ${(i % 2) * 6 - 3} 130`} stroke="#6B3A49" strokeWidth={5} fill="none" opacity={0.7} />
      ))}
      {/* torso with real skin texture */}
      <clipPath id={id}>
        <path d={TORSO} />
      </clipPath>
      <path d={TORSO} fill="url(#bodyG)" />
      <g clipPath={`url(#${id})`}>
        <g opacity={0.55}>
          <SkinMacro cx={540} cy={1265} r={0} shape="rect" w={700} h={940} seed={6} redness={0.1 + 0.35 * red * (1 - calm)} rim="rgba(0,0,0,0)" />
        </g>
        {/* shoulder blades + spine shading */}
        <path d="M372 1010 C 330 1120, 345 1220, 420 1290" stroke="#B9737F" strokeWidth={10} fill="none" opacity={0.28} filter="url(#blur4)" />
        <path d="M708 1010 C 750 1120, 735 1220, 660 1290" stroke="#B9737F" strokeWidth={10} fill="none" opacity={0.28} filter="url(#blur4)" />
        <path d="M540 880 L 540 1730" stroke="#B9737F" strokeWidth={8} opacity={0.22} filter="url(#blur4)" />
        <ellipse cx={430} cy={1100} rx={90} ry={130} fill="#fff" opacity={0.1} filter="url(#blur12)" />
        <ellipse cx={650} cy={1100} rx={90} ry={130} fill="#fff" opacity={0.1} filter="url(#blur12)" />
        {/* breakouts */}
        {BPTS.map((p, i) => (
          <Pim key={i} x={p.x} y={p.y + Math.sin(s * 1.3 + i) * 0.8} r={11 + rand(i * 5) * 5} k={clamp(bumps * 30 - i * 0.9) * (1 - 0.85 * calm)} />
        ))}
        {RUB.map((p, i) => (
          <Pim key={`r${i}`} x={p.x} y={p.y} r={12} k={clamp(rub * 11 - i * 0.8)} />
        ))}
        {sheen > 0 && <rect x={-200 + ((s * 260) % 1400)} y={800} width={180} height={1000} fill="#fff" opacity={0.3 * sheen} transform="skewX(-20)" filter="url(#blur30)" />}
        {scan > 0 && scan < 1 && (
          <g>
            <rect x={150} y={sy - 3} width={780} height={6} fill={C.blush} opacity={0.9} />
            <rect x={150} y={sy - 50} width={780} height={100} fill={C.blush} opacity={0.24} filter="url(#blur12)" />
          </g>
        )}
        {scan > 0 &&
          BPTS.slice(0, 18).map((a, i) => {
            const b = BPTS[(i * 5 + 3) % 18];
            return (
              <g key={i}>
                <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={C.blush} strokeWidth={1.5} opacity={0.5 * clamp(scan * 3)} />
                <circle cx={a.x} cy={a.y} r={6} fill={C.blush} opacity={a.y < sy ? 1 : 0} />
              </g>
            );
          })}
      </g>
      {/* backpack */}
      {pack > 0 && (
        <g opacity={pack} transform={`translate(${jig} ${40 * (1 - pack)})`}>
          {/* straps over the shoulders down to the pack */}
          <path d={`M392 1330 C 380 1150, 370 980, 418 892 C 440 860, 470 860, 480 880`} stroke="#2A1820" strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d={`M688 1330 C 700 1150, 710 980, 662 892 C 640 860, 610 860, 600 880`} stroke="#2A1820" strokeWidth={46} fill="none" strokeLinecap="round" />
          <path d={`M392 1330 C 380 1150, 370 980, 418 892`} stroke={TEAL} strokeWidth={5} fill="none" strokeDasharray="14 12" opacity={0.85} />
          <path d={`M688 1330 C 700 1150, 710 980, 662 892`} stroke={TEAL} strokeWidth={5} fill="none" strokeDasharray="14 12" opacity={0.85} />
          <rect x={330} y={1300} width={420} height={430} rx={70} fill="url(#packG)" stroke={C.blush} strokeWidth={4} strokeOpacity={0.5} />
          <rect x={380} y={1420} width={320} height={190} rx={40} fill="#4A2C3C" stroke={TEAL} strokeWidth={4} strokeOpacity={0.6} />
          <path d="M400 1440 L 680 1440" stroke={TEAL_HOT} strokeWidth={5} opacity={0.6} />
          <rect x={500} y={1270} width={80} height={44} rx={20} fill="#2A1820" />
        </g>
      )}
      {/* friction marks */}
      {rub > 0 &&
        [[410, 900], [670, 900], [540, 1265]].map(([x, y], i) => (
          <g key={i} opacity={rub * (0.55 + 0.45 * Math.sin(s * 10 + i))}>
            <path d={`M${x - 46} ${y - 20} l 26 -12 M${x - 10} ${y - 30} l 26 -12 M${x + 26} ${y - 20} l 26 -12`} stroke={C.uvb} strokeWidth={7} strokeLinecap="round" />
          </g>
        ))}
    </g>
  );
};

// ---------------- circular close-up of back skin ----------------
const LX = W / 2;
const LY = 1080;
const LR = 380;
const LPTS = (() => {
  const out: {x: number; y: number}[] = [];
  for (let i = 0; out.length < 16 && i < 900; i++) {
    const a = rand(i * 3 + 41) * Math.PI * 2;
    const rr = Math.sqrt(rand(i * 7 + 19)) * (LR - 50);
    const p = {x: Math.cos(a) * rr, y: Math.sin(a) * rr};
    if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 120)) out.push(p);
  }
  return out;
})();
const BackLens: React.FC<{s: number; id: string; red?: number; calm?: number; rim?: string; sheen?: number}> = ({s, id, red = 0.3, calm = 0, rim = 'rgba(255,255,255,0.45)', sheen = 0}) => (
  <g>
    <circle cx={LX} cy={LY} r={LR + 140} fill={TEAL} opacity={0.12} filter="url(#blur30)" />
    <SkinMacro cx={LX} cy={LY} r={LR} seed={8} redness={0.12 + 0.6 * red * (1 - calm)} rim={rim} />
    <clipPath id={id}>
      <circle cx={LX} cy={LY} r={LR} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      {LPTS.map((b, i) => (
        <Pim key={i} x={LX + b.x} y={LY + b.y + Math.sin(s * 1.4 + i)} r={22 + rand(i * 5) * 10} k={1 - 0.8 * clamp(calm * 1.6 - rand(i) * 0.6)} />
      ))}
      {sheen > 0 && <rect x={LX - LR - 300 + ((s * 220) % (2 * LR + 600))} y={LY - LR} width={200} height={2 * LR} fill="#fff" opacity={0.3 * sheen} transform="skewX(-24)" filter="url(#blur30)" />}
    </g>
  </g>
);

// scrub brush seen from above
const Brush: React.FC<{x: number; y: number; rot?: number; o?: number}> = ({x, y, rot = 0, o = 1}) =>
  o > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <ellipse cx={8} cy={26} rx={170} ry={92} fill="#000" opacity={0.22} filter="url(#blur12)" />
      <rect x={-170} y={-80} width={340} height={160} rx={80} fill="#E7D4C2" stroke="#fff" strokeWidth={4} />
      <rect x={-150} y={-62} width={300} height={124} rx={62} fill="#C9A98E" />
      {Array.from({length: 33}).map((_, i) => (
        <circle key={i} cx={-125 + (i % 11) * 25} cy={-40 + Math.floor(i / 11) * 40} r={7} fill="#8A6A55" opacity={0.85} />
      ))}
      <rect x={150} y={-22} width={260} height={44} rx={22} fill="#D9B79A" stroke="#fff" strokeWidth={3} />
    </g>
  ) : null;

const dropPath = (x: number, y: number, r: number) => `M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`;

// =============== A: hook — breakouts on your back ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tBreak = cue('breakouts');
  const tBack = cue('back?');
  const push = 1.0 + 0.08 * ease(prog(s, 0, S(1)));
  const bumps = 0.35 + 0.65 * ease(prog(s, tBreak - 0.2, tBack + 0.2));
  const lock = ease(prog(s, tBack - 0.3, tBack + 0.2));
  const rx = 540 + (1 - lock) * 200 * Math.sin(s * 1.6);
  const ry = 1120 + (1 - lock) * 150 * Math.cos(s * 1.2);
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={5} cy={1150} glow={0.16 + 0.1 * lock} />
      <BackFigure s={s} id="torA" bumps={bumps} red={0.5} />
      {/* magnifier ring hunting, then locking on the upper back */}
      <g opacity={0.9}>
        <circle cx={rx} cy={ry} r={150 + 20 * lock} fill="none" stroke={TEAL_HOT} strokeWidth={6} strokeDasharray={lock > 0.5 ? undefined : '18 12'} strokeDashoffset={-s * 40} />
        <circle cx={rx} cy={ry} r={190} fill={TEAL} opacity={0.08 + 0.1 * lock} filter="url(#blur12)" />
      </g>
      <Pill x={W / 2} y={1600} k={lock} text="BACK & SHOULDERS" color={C.plum} fill={TEAL} size={36} />
    </Svg>
  );
};

// =============== B: not dirt — scrubbing harder can make it worse ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tDirty = cue('dirty.', 1);
  const tScrub = cue('Scrubbing');
  const tWorse = cue('worse.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dK = ease(prog(s, tDirty - 0.4, tDirty + 0.2));
  const scrub = ease(prog(s, tScrub - 0.4, tScrub + 0.2));
  const worse = ease(prog(s, tWorse - 0.6, tWorse + 0.3));
  const swipe = Math.sin(s * 7.5);
  const bx = LX + 170 * swipe;
  const by = LY + 40 + 50 * Math.cos(s * 3.7);
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={13} cy={LY} glow={0.12} />
      <ellipse cx={LX} cy={LY} rx={LR + 70} ry={LR + 70} fill="#FF4F5E" opacity={0.22 * worse} filter="url(#blur30)" />
      <g opacity={inK}>
        <BackLens s={s} id="lensB" red={0.35 + 0.65 * worse} rim={worse > 0.5 ? 'rgba(255,116,104,0.85)' : 'rgba(255,255,255,0.45)'} />
        {worse > 0 &&
          LPTS.slice(0, 10).map((b, i) => {
            const ph = (s * 1.4 + rand(i * 3)) % 1;
            return <circle key={i} cx={LX + b.x} cy={LY + b.y} r={26 + 34 * ph} fill="none" stroke={C.uvb} strokeWidth={4 * (1 - ph)} opacity={worse * (1 - ph)} />;
          })}
        <Brush x={bx} y={by} rot={-12 + 10 * swipe} o={scrub} />
      </g>
      {/* dirt tile, crossed out */}
      <Tile x={W / 2} y={620} k={dK * (1 - scrub)} base={0} label="DIRT" sc={0.75}>
        <g>
          {Array.from({length: 9}).map((_, i) => (
            <circle key={i} cx={(rand(i * 3) - 0.5) * 90} cy={(rand(i * 7) - 0.5) * 90} r={6 + rand(i) * 8} fill="#7A5A44" />
          ))}
          <path d="M-80 -80 L 80 80 M80 -80 L -80 80" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - dK} />
        </g>
      </Tile>
      <Pill x={W / 2} y={1600} k={inK * (1 - scrub)} text="NOT A SIGN YOU'RE DIRTY" color={C.blush} size={32} />
      <Pill x={W / 2} y={1600} k={scrub * (1 - worse)} text="SCRUBBING HARDER" color={C.plum} fill={TEAL} size={36} />
      <Pill x={W / 2} y={1600} k={worse} text="CAN MAKE IT WORSE" color={C.uvb} size={36} />
      <CiteB text="Wake Forest Baptist Health, 2018 · Am Acad Dermatol, back acne" k={inK} y={1700} />
    </Svg>
  );
};

// =============== C1: big, busy oil glands — like your forehead and chin ===============
const FOLL = [210, 540, 870];
export const SceneC1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tOil = cue('oil', 2);
  const tFore = cue('forehead');
  const tChin = cue('chin.');
  const top = 960;
  const push = 1.0 + 0.07 * ease(prog(s, t0, cue('Up', 2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const oil = ease(prog(s, tOil - 0.5, tOil + 0.3));
  const fore = ease(prog(s, tFore - 0.7, tFore - 0.1));
  const chin = ease(prog(s, tChin - 0.7, tChin - 0.1));
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={23} cy={820} glow={0.12} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={12} follicles={FOLL} />
        {/* glands pump: glow + oil rising in each canal */}
        {FOLL.map((fx, j) => (
          <g key={j}>
            <ellipse cx={fx + 70} cy={top + 400} rx={150} ry={120} fill={C.oil} opacity={(0.15 + 0.35 * oil) * (0.7 + 0.3 * Math.sin(s * 3 + j))} filter="url(#blur30)" />
            {Array.from({length: 6}).map((_, i) => {
              const ph = (s * 0.45 + i / 6 + j * 0.13) % 1;
              const y = top + 400 - ph * 380;
              return <circle key={i} cx={fx + Math.sin(ph * 8 + i) * 5} cy={y} r={11 * (1 - 0.3 * ph)} fill="url(#globule)" opacity={oil * (ph < 0.88 ? 1 : (1 - ph) * 8)} />;
            })}
          </g>
        ))}
      </g>
      <Label x={60} y={top + 520} text="OIL GLANDS" size={26} anchor="start" k={oil} color={C.goldHot} />
      <Label x={60} y={top - 40} text="BACK SKIN" size={24} anchor="start" k={inK * (1 - fore)} color={C.blush} />
      {/* same glands: back = forehead + chin */}
      <Tile x={300} y={640} k={fore} base={0} label="FOREHEAD" sc={0.72}>
        <g>
          <ellipse cx={0} cy={10} rx={54} ry={70} fill="#E9BDB4" />
          <path d="M-56 -6 C -60 -70, 60 -70, 56 -6 C 50 -40, -50 -40, -56 -6 Z" fill="#4A2431" />
          {[-24, 0, 24].map((x, i) => (
            <circle key={i} cx={x} cy={-16} r={7} fill={C.oil} />
          ))}
        </g>
      </Tile>
      <Tile x={780} y={640} k={chin} base={0} label="CHIN" sc={0.72}>
        <g>
          <ellipse cx={0} cy={0} rx={54} ry={70} fill="#E9BDB4" />
          <path d="M-56 -16 C -60 -80, 60 -80, 56 -16 C 50 -50, -50 -50, -56 -16 Z" fill="#4A2431" />
          {[-16, 0, 16].map((x, i) => (
            <circle key={i} cx={x} cy={48} r={7} fill={C.oil} />
          ))}
        </g>
      </Tile>
      <Pill x={W / 2} y={640} k={oil * (1 - fore)} text="BIG, BUSY OIL GLANDS" color={C.plum} fill={C.gold} size={36} />
      <text x={W / 2} y={650} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={54} fill={C.goldHot} opacity={chin}>
        =
      </text>
    </Svg>
  );
};

// =============== C2: up to 900 in one square centimeter ===============
export const SceneC2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('Up', 2);
  const t900 = cue('900');
  const tCm = cue('centimeter.');
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const fill = easeOut(prog(s, t0 - 0.2, t900 + 0.35));
  const n = Math.round(900 * fill);
  const cm = ease(prog(s, tCm - 0.5, tCm + 0.2));
  const sq = 600;
  const x0 = W / 2 - sq / 2;
  const y0 = 820;
  const step = sq / 30;
  return (
    <Svg cam={camZoom(push, W / 2, 1120)}>
      <Bg s={s} seed={29} cy={1120} glow={0.12} />
      <g opacity={inK}>
        {/* the square of skin */}
        <clipPath id="sqC2">
          <rect x={x0} y={y0} width={sq} height={sq} rx={18} />
        </clipPath>
        <g clipPath="url(#sqC2)">
          <SkinMacro cx={W / 2} cy={y0 + sq / 2} r={0} shape="rect" w={sq} h={sq} seed={11} redness={0.15} rim="rgba(0,0,0,0)" />
          <rect x={x0} y={y0} width={sq} height={sq} fill="#24131B" opacity={0.25} />
          {Array.from({length: 900}).map((_, i) => {
            const c = i % 30;
            const r = Math.floor(i / 30);
            const order = (rand(i * 7 + 3) * 0.6 + (r / 30) * 0.4) * 900;
            const on = order < n ? 1 : 0;
            return on ? <circle key={i} cx={x0 + step * (c + 0.5)} cy={y0 + step * (r + 0.5)} r={6.2} fill={C.oil} opacity={0.95} /> : null;
          })}
        </g>
        <rect x={x0} y={y0} width={sq} height={sq} rx={18} fill="none" stroke={C.goldHot} strokeWidth={5} />
        <circle cx={W / 2} cy={y0 + sq / 2} r={sq * 0.7} fill={C.oil} opacity={0.08 * fill} filter="url(#blur30)" />
        {/* 1 cm rulers */}
        <g opacity={cm}>
          <path d={`M${x0} ${y0 + sq + 50} L ${x0 + sq} ${y0 + sq + 50} M${x0} ${y0 + sq + 30} L ${x0} ${y0 + sq + 70} M${x0 + sq} ${y0 + sq + 30} L ${x0 + sq} ${y0 + sq + 70}`} stroke={C.blush} strokeWidth={5} />
          <text x={W / 2} y={y0 + sq + 115} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.blush}>
            1 cm
          </text>
          <path d={`M${x0 - 50} ${y0} L ${x0 - 50} ${y0 + sq} M${x0 - 70} ${y0} L ${x0 - 30} ${y0} M${x0 - 70} ${y0 + sq} L ${x0 - 30} ${y0 + sq}`} stroke={C.blush} strokeWidth={5} />
        </g>
      </g>
      <Pill x={W / 2} y={640} k={inK} text={`UP TO ${n}`} color={C.plum} fill={C.gold} size={48} w={460} sub={cm > 0.3 ? 'OIL GLANDS PER cm²' : ''} />
      <CiteB text="DermNet NZ (Oakley et al., 2014) · up to 400–900 glands/cm²" k={inK} y={1700} />
    </Svg>
  );
};

// =============== D: oil + dead skin plug; sweat, heat, tight clothes trap it ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tPlug = cue('plug');
  const tSweat = cue('sweat,');
  const tHeat = cue('heat');
  const tTight = cue('tight');
  const tTrap = cue('trap');
  const top = 1080;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const push = 1.02 + 0.08 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const oil = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const plug = ease(prog(s, tPlug - 0.4, tPlug + 0.4));
  const sweat = ease(prog(s, tSweat - 0.3, tSweat + 0.3));
  const heat = ease(prog(s, tHeat - 0.3, tHeat + 0.3));
  const cloth = ease(prog(s, tTight - 0.3, tTight + 0.5));
  const trap = ease(prog(s, tTrap - 0.3, tTrap + 0.8));
  const press = 18 * cloth * (0.6 + 0.4 * Math.sin(s * 2.4));
  return (
    <Svg cam={camZoom(push, fx, 1180)}>
      <Bg s={s} seed={33} cy={820} glow={0.12 + 0.12 * trap} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={14} follicles={[fx]} flush={0.6 * trap} />
        {/* oil rising, slowed by the plug */}
        {Array.from({length: 7}).map((_, i) => {
          const ph = (s * 0.4 + i / 7) % 1;
          const y = top + 380 - ph * 330 * (1 - 0.5 * plug);
          return <circle key={i} cx={fx + Math.sin(ph * 8 + i) * 6} cy={y} r={12 * (1 - 0.3 * ph)} fill="url(#globule)" opacity={oil * (ph < 0.85 ? 1 : (1 - ph) * 6.6)} />;
        })}
        {plug > 0 && (
          <g opacity={plug}>
            {Array.from({length: 6}).map((_, i) => (
              <rect key={i} x={fx - 30 + (i % 2) * 6} y={y0 + 6 + i * 16 - 20 * (1 - plug)} width={56 - (i % 3) * 4} height={13} rx={6} fill="#F7E9CF" stroke="#C9A47E" strokeWidth={1.5} />
            ))}
          </g>
        )}
        {/* inflamed bump once trapped */}
        {trap > 0 && (
          <g>
            <ellipse cx={fx} cy={y0 + 120} rx={190 * trap} ry={230 * trap} fill="#FF4F5E" opacity={0.3 * trap} filter="url(#blur30)" />
            <path d={`M${fx - 150} ${y0 + 2} Q ${fx} ${y0 - 110 * trap} ${fx + 150} ${y0 + 2} Z`} fill="#EBA3A6" stroke="#FFF6F2" strokeWidth={4} opacity={trap} />
            <circle cx={fx} cy={y0 - 42 * trap} r={20 * trap} fill="#FBF0E4" opacity={trap} />
          </g>
        )}
        {/* sweat beads on the surface */}
        {[-380, -250, -130, 140, 260, 390].map((dx, i) => {
          const x = fx + dx;
          const y = surfY(x, top) - 22 - press * 0.5;
          return <path key={i} d={dropPath(x, y, 15 + (i % 2) * 4)} fill={C.water} opacity={sweat * (0.8 + 0.2 * Math.sin(s * 3 + i))} />;
        })}
        {/* heat shimmer */}
        <g opacity={heat * 0.8} stroke={C.goldHot} strokeWidth={6} fill="none" strokeLinecap="round">
          {[-300, -100, 100, 300].map((dx, i) => {
            const ph = (s * 0.7 + i * 0.25) % 1;
            const y = top - 120 - ph * 220;
            return <path key={i} d={`M${fx + dx} ${y} q 20 -30 0 -60 q -20 -30 0 -60`} opacity={1 - ph} />;
          })}
        </g>
        {/* tight fabric pressing down */}
        {cloth > 0 && (
          <g transform={`translate(0 ${-220 * (1 - cloth) + press})`} opacity={cloth}>
            <path
              d={`M-60 ${top - 120} L ${W + 60} ${top - 120} L ${W + 60} ${top - 34} ${Array.from({length: 61})
                .map((_, i) => `L ${W + 60 - i * 20} ${surfY(W + 60 - i * 20, top) - 30}`)
                .join(' ')} L -60 ${top - 34} Z`}
              fill="url(#knit)"
              stroke={TEAL_HOT}
              strokeWidth={4}
            />
            <path d={`M-60 ${top - 120} L ${W + 60} ${top - 120}`} stroke={TEAL_HOT} strokeWidth={6} opacity={0.7} />
          </g>
        )}
      </g>
      <Label x={60} y={top + 330} text="OIL GLAND" size={24} anchor="start" k={oil * (1 - trap)} color={C.goldHot} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tPlug - 0.5, tPlug)) * (1 - ease(prog(s, tSweat - 0.5, tSweat - 0.2)))} text="OIL + DEAD SKIN → PLUG" color={C.plum} fill={C.gold} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tSweat - 0.2, tSweat + 0.2)) * (1 - ease(prog(s, tTrap - 0.5, tTrap - 0.2)))} text="SWEAT · HEAT · TIGHT FABRIC" color={C.plum} fill={TEAL} size={32} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tTrap - 0.2, tTrap + 0.2))} text="TRAPPED AGAINST SKIN" color={C.uvb} size={34} />
    </Svg>
  );
};

// =============== E: backpack straps + sports gear → friction + pressure → breakouts where they rub ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tFric = cue('friction');
  const tBreak = cue('Breakouts', 4);
  const tRub = cue('rub.');
  const push = 1.06 - 0.06 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const pack = ease(prog(s, t0 - 0.3, t0 + 0.6));
  const fric = ease(prog(s, tFric - 0.3, tFric + 0.3));
  const rub = ease(prog(s, tBreak - 0.2, tRub + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={43} cy={1150} glow={0.12 + 0.1 * rub} />
      <g opacity={inK}>
        <BackFigure s={s} id="torE" bumps={0.25} red={0.3 + 0.4 * fric} pack={pack} rub={Math.max(fric * 0.15, rub)} />
      </g>
      <Pill x={W / 2} y={1570} k={pack * (1 - fric)} text="STRAPS & SPORTS GEAR" color={C.blush} size={34} />
      <Pill x={W / 2} y={1570} k={fric * (1 - rub)} text="FRICTION + PRESSURE" color={C.plum} fill={TEAL} size={36} />
      <Pill x={W / 2} y={1570} k={rub} text="BREAKOUTS WHERE THEY RUB" color={C.plum} fill={C.blush} size={32} />
      <CiteB text="Am Acad Dermatol, 2023 · back acne & backpacks" k={inK} y={1700} />
    </Svg>
  );
};

// =============== F: 965 people with acne — 61% on the back too ===============
const LIT61 = (() => {
  const idx = Array.from({length: 965}).map((_, i) => i);
  idx.sort((a, b) => rand(a * 13 + 5) - rand(b * 13 + 5));
  return new Set(idx.slice(0, 589)); // 61% of 965
})();
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t61 = cue('61%');
  const tBack = cue('back', 5);
  const push = 1 + 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const ring = easeOut(prog(s, t61 - 0.25, t61 + 0.35));
  const pct = Math.round(61 * ring);
  const back = ease(prog(s, tBack - 0.4, tBack + 0.3));
  const dots = prog(s, t0 - 0.6, cue('965') + 0.4);
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} cy={1080} glow={0.12 + 0.2 * ring} />
      <g opacity={inK}>
        {Array.from({length: 965}).map((_, i) => {
          const c = i % 31;
          const r = Math.floor(i / 31);
          const x = 540 + (c - 15) * 22;
          const y = 760 + r * 22;
          const appear = clamp(dots * 1.6 - (r / 31) * 0.6 - rand(i * 5) * 0.2);
          const lit = LIT61.has(i) ? ring : 0;
          return appear > 0.01 ? <circle key={i} cx={x} cy={y} r={lit > 0.5 ? 8 : 6.5} fill={lit > 0.5 ? TEAL : 'rgba(238,221,226,0.4)'} opacity={appear} /> : null;
        })}
        <ellipse cx={540} cy={1100} rx={420} ry={420} fill={TEAL} opacity={0.12 * ring} filter="url(#blur30)" />
        <text x={540} y={1570} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={110} fill={C.white} opacity={ring > 0.01 ? 1 : 0}>
          {pct}%
        </text>
        <text x={540} y={1625} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={3} opacity={back}>
          ALSO HAD IT ON THEIR BACK
        </text>
      </g>
      <Pill x={W / 2} y={620} k={ease(prog(s, t0 - 0.2, t0 + 0.4))} text="965 ACNE PATIENTS" color={C.blush} size={36} />
      <CiteB text="Tan et al., J Drugs Dermatol, 2008 · 965 acne patients" k={inK} y={1720} />
    </Svg>
  );
};

// =============== G: shower soon after sweating; loose clothes; leave the benzoyl peroxide wash on ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tShower = cue('shower');
  const tLoose = cue('loose,');
  const tBenz = cue('benzoyl');
  const tMin = cue('minutes');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const base = 0.55 * inK;
  const active = s < tLoose - 0.2 ? 0 : s < tBenz - 0.2 ? 1 : 2;
  const calm = 0.22 * k(tShower) + 0.22 * k(tLoose) + 0.26 * k(tMin);
  const timer = prog(s, tMin - 0.4, S(7) - 0.3);
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={69} cy={1200} glow={0.14 + 0.12 * calm} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g opacity={inK} transform="translate(540 1230) scale(0.82) translate(-540 -1080)">
        <BackLens s={s} id="lensG" red={0.35} calm={calm} sheen={calm} rim={calm > 0.5 ? 'rgba(217,255,244,0.85)' : 'rgba(255,255,255,0.45)'} />
        {/* rinse water streaks */}
        {active === 0 &&
          Array.from({length: 10}).map((_, i) => {
            const ph = (s * 1.2 + rand(i * 3)) % 1;
            const x = 300 + rand(i * 7) * 480;
            return <line key={i} x1={x} y1={700 + ph * 700} x2={x - 8} y2={760 + ph * 700} stroke={C.water} strokeWidth={6} strokeLinecap="round" opacity={k(tShower) * (1 - ph) * 0.8} />;
          })}
      </g>
      <Tile x={215} y={640} k={active === 0 ? k(tShower) : 0.55} base={base} label="SHOWER SOON" sc={0.9}>
        <g>
          <path d="M-40 -30 Q 0 -66 40 -30 Z" fill={C.blush} />
          <path d="M0 -48 L 0 -70 L 36 -70" stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" />
          {[-28, -10, 8, 26].map((dx, i) => (
            <line key={i} x1={dx} y1={-14} x2={dx - 8} y2={40 + ((s * 60 + i * 13) % 20)} stroke={C.water} strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
      </Tile>
      <Tile x={540} y={640} k={active === 1 ? k(tLoose) : active > 1 ? 0.55 : 0} base={base} label="LOOSE FIT" sc={0.9}>
        <g>
          <path d="M-56 -40 L -24 -56 Q 0 -40 24 -56 L 56 -40 L 70 -6 L 44 2 L 44 56 L -44 56 L -44 2 L -70 -6 Z" fill={TEAL} stroke={TEAL_HOT} strokeWidth={4} strokeLinejoin="round" />
          {[-20, 0, 20].map((dx, i) => (
            <path key={i} d={`M${dx} 70 q 8 -14 0 -28`} stroke={TEAL_HOT} strokeWidth={4} fill="none" opacity={0.5 + 0.5 * Math.sin(s * 3 + i)} />
          ))}
        </g>
      </Tile>
      <Tile x={865} y={640} k={active === 2 ? k(tBenz) : 0} base={base} label="BENZOYL WASH" sc={0.9}>
        <g>
          <rect x={-34} y={-40} width={68} height={96} rx={16} fill={C.blush} />
          <rect x={-16} y={-62} width={32} height={26} rx={6} fill={TEAL} />
          <circle cx={46} cy={-40} r={28} fill="rgba(23,10,16,0.8)" stroke={C.goldHot} strokeWidth={4} />
          <path d={`M46 -40 L ${46 + 20 * Math.sin(timer * Math.PI * 2)} ${-40 - 20 * Math.cos(timer * Math.PI * 2)}`} stroke={C.goldHot} strokeWidth={5} strokeLinecap="round" />
        </g>
      </Tile>
      <Pill x={W / 2} y={1690} k={ease(prog(s, tMin - 0.4, tMin + 0.2))} text="LEAVE IT ON A FEW MINUTES, THEN RINSE" color={C.plum} fill={TEAL} size={28} />
      <CiteB text="Am Acad Dermatol, 2023 · back acne self-care" k={inK * (1 - ease(prog(s, tMin - 0.6, tMin - 0.3)))} y={1700} />
    </Svg>
  );
};

// =============== H: loop — back isn't dirty: oily, sweaty, rubbed; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tOily = cue('oily,');
  const tRubbed = cue('rubbed.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const calm = ease(prog(s, tOily - 0.2, tGlowi - 0.3));
  const scan = prog(s, tOily, tGlowi - 0.1);
  const words = ['OILY', 'SWEATY', 'RUBBED'];
  const wt = [tOily, cue('sweaty'), tRubbed];
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1150)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={1150} glow={0.2} />
          <BackFigure s={s} id="torH" bumps={1} red={0.5} calm={calm} scan={scan} sheen={calm} />
          <Pill x={W / 2} y={1600} k={ease(prog(s, t0 - 0.1, t0 + 0.3)) * (1 - ease(prog(s, tOily - 0.5, tOily - 0.2)))} text="NOT DIRTY" color={C.blush} size={40} />
          {words.map((w, i) => {
            const kk = ease(prog(s, wt[i] - 0.3, wt[i] + 0.15)) * (1 - cardK);
            return <Pill key={i} x={220 + i * 320} y={1600} k={kk} text={w} color={C.plum} fill={i === 0 ? C.gold : i === 1 ? TEAL : C.blush} size={32} w={250} />;
          })}
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC1, SceneC2, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), cue('Up', 2), S(3), S(4), S(5), S(6), S(7), end];
