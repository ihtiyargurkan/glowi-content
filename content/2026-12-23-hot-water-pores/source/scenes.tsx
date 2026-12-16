import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: ice blue (cold water); heat uses the brand gold
const ICE = '#A8DDF2';
const ICE_HOT = '#E4F7FF';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="iceGlow">
        <stop offset="0" stopColor={ICE} stopOpacity="0.7" />
        <stop offset="1" stopColor={ICE} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="warmGlow">
        <stop offset="0" stopColor={C.gold} stopOpacity="0.7" />
        <stop offset="1" stopColor={C.gold} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="poreBig" cx="0.5" cy="0.45">
        <stop offset="0" stopColor="#3E1822" />
        <stop offset="0.55" stopColor="#6E2E3E" />
        <stop offset="0.85" stopColor="#B5707C" stopOpacity="0.6" />
        <stop offset="1" stopColor="#D49C97" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="brickG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F8DCDC" />
        <stop offset="1" stopColor="#E2A9AF" />
      </linearGradient>
      <linearGradient id="warmWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE3A8" stopOpacity="0.15" />
        <stop offset="1" stopColor="#F2C879" stopOpacity="0.45" />
      </linearGradient>
      <linearGradient id="coolWater" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={ICE_HOT} stopOpacity="0.15" />
        <stop offset="1" stopColor={ICE} stopOpacity="0.45" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number; warm?: number}> = ({s, seed, cy = 1050, glow = 0.16, warm = 0}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#iceGlow)" opacity={glow * (1 - warm)} />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#warmGlow)" opacity={glow * warm} />
    <Bokeh s={s} seed={seed} o={0.5} color={warm > 0.5 ? C.goldHot : ICE_HOT} />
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

// steam wisps
const Steam: React.FC<{s: number; k: number; x: number; y: number; spread?: number; n?: number}> = ({s, k, x, y, spread = 600, n = 7}) =>
  k > 0.01 ? (
    <g opacity={k} stroke="#FFF6E8" fill="none" strokeLinecap="round">
      {Array.from({length: n}).map((_, i) => {
        const ph = (s * 0.35 + i / n) % 1;
        const xx = x + (i / (n - 1) - 0.5) * spread + Math.sin(s + i) * 10;
        const yy = y - ph * 360;
        return <path key={i} d={`M${xx} ${yy} q 30 -45 0 -90 q -30 -45 0 -90`} strokeWidth={18 * (1 - 0.4 * ph)} opacity={0.45 * Math.sin(ph * Math.PI)} filter="url(#blur4)" />;
      })}
    </g>
  ) : null;

// frost crystals
const Frost: React.FC<{k: number; cx: number; cy: number; r: number; s: number}> = ({k, cx, cy, r, s}) =>
  k > 0.01 ? (
    <g opacity={k} stroke={ICE_HOT} strokeWidth={4} strokeLinecap="round">
      {Array.from({length: 14}).map((_, i) => {
        const a = (i / 14) * Math.PI * 2 + 0.2;
        const x = cx + Math.cos(a) * (r + 6);
        const y = cy + Math.sin(a) * (r + 6);
        const sc = 0.7 + 0.3 * Math.sin(s * 2 + i);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc})`}>
            <line x1={-22} y1={0} x2={22} y2={0} />
            <line x1={-11} y1={-19} x2={11} y2={19} />
            <line x1={11} y1={-19} x2={-11} y2={19} />
          </g>
        );
      })}
    </g>
  ) : null;

// ---------------- the skin lens with big pores ----------------
const LX = W / 2;
const LY = 1090;
const LR = 400;
const PORES = (() => {
  const out: {x: number; y: number; r: number}[] = [];
  for (let i = 0; out.length < 9 && i < 900; i++) {
    const a = rand(i * 3 + 5) * Math.PI * 2;
    const rr = Math.sqrt(rand(i * 7 + 13)) * (LR - 90);
    const p = {x: Math.cos(a) * rr, y: Math.sin(a) * rr, r: 26 + rand(i * 11) * 14};
    if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 175)) out.push(p);
  }
  return out;
})();
const Lens: React.FC<{s: number; id: string; warm?: number; cold?: number; dil?: number; door?: number; rim?: string; sheen?: number; scan?: number}> = ({
  s,
  id,
  warm = 0,
  cold = 0,
  dil = 0,
  door = 0,
  rim = 'rgba(255,255,255,0.45)',
  sheen = 0,
  scan = 0,
}) => {
  const sy = LY - LR + 2 * LR * scan;
  return (
    <g>
      <circle cx={LX} cy={LY} r={LR + 150} fill={warm > cold ? C.gold : ICE} opacity={0.1 + 0.12 * Math.max(warm, cold)} filter="url(#blur30)" />
      <SkinMacro cx={LX} cy={LY} r={LR} seed={3} redness={0.12 + 0.3 * warm} rim={rim} />
      <clipPath id={id}>
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        {PORES.map((p, i) => {
          const r = p.r * (1 + 0.45 * dil);
          return (
            <g key={i}>
              <ellipse cx={LX + p.x} cy={LY + p.y} rx={r * 1.35} ry={r * 1.15} fill="url(#poreBig)" />
              <ellipse cx={LX + p.x - r * 0.2} cy={LY + p.y - r * 0.35} rx={r * 0.7} ry={r * 0.2} fill="#fff" opacity={0.18} />
              {door > 0.01 && (
                <g opacity={door}>
                  <rect x={LX + p.x - r * 1.05} y={LY + p.y - r * 1.25} width={r * 2.1} height={r * 2.5} rx={r * 0.9} fill="none" stroke={ICE_HOT} strokeWidth={7} strokeDasharray="12 8" />
                  <circle cx={LX + p.x + r * 0.7} cy={LY + p.y} r={4} fill={C.goldHot} />
                </g>
              )}
            </g>
          );
        })}
        {warm > 0 && <rect x={LX - LR} y={LY - LR} width={2 * LR} height={2 * LR} fill={C.gold} opacity={0.12 * warm} />}
        {cold > 0 && <rect x={LX - LR} y={LY - LR} width={2 * LR} height={2 * LR} fill={ICE} opacity={0.22 * cold} />}
        {sheen > 0 && <rect x={LX - LR - 300 + ((s * 220) % (2 * LR + 600))} y={LY - LR} width={200} height={2 * LR} fill="#fff" opacity={0.3 * sheen} transform="skewX(-24)" filter="url(#blur30)" />}
        {scan > 0 && scan < 1 && (
          <g>
            <rect x={LX - LR} y={sy - 3} width={2 * LR} height={6} fill={C.blush} opacity={0.9} />
            <rect x={LX - LR} y={sy - 50} width={2 * LR} height={100} fill={C.blush} opacity={0.25} filter="url(#blur12)" />
          </g>
        )}
        {scan > 0 &&
          PORES.map((a, i) => {
            const b = PORES[(i * 4 + 3) % PORES.length];
            return (
              <g key={i}>
                <line x1={LX + a.x} y1={LY + a.y} x2={LX + b.x} y2={LY + b.y} stroke={C.blush} strokeWidth={2} opacity={0.5 * clamp(scan * 3)} />
                <circle cx={LX + a.x} cy={LY + a.y} r={8} fill={C.blush} opacity={LY + a.y < sy ? 1 : 0} />
              </g>
            );
          })}
      </g>
      <Frost k={cold} cx={LX} cy={LY} r={LR} s={s} />
    </g>
  );
};

// width marker over a pore opening in a cross-section
const Caliper: React.FC<{x: number; y: number; w: number; k: number; label?: string; color?: string}> = ({x, y, w, k, label = 'SAME WIDTH', color = C.white}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <path d={`M${x - w / 2} ${y} L ${x + w / 2} ${y} M${x - w / 2} ${y - 16} L ${x - w / 2} ${y + 16} M${x + w / 2} ${y - 16} L ${x + w / 2} ${y + 16}`} stroke={color} strokeWidth={5} strokeLinecap="round" />
      <rect x={x - label.length * 12 - 24} y={y - 72} width={label.length * 24 + 48} height={56} rx={28} fill="rgba(23,10,16,0.78)" />
      <text x={x} y={y - 32} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={color} letterSpacing={3}>
        {label}
      </text>
    </g>
  ) : null;

// =============== A: hook — hot water opens pores, cold water closes them? ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tOpen = cue('open');
  const tCold = cue('cold');
  const tClose = cue('close');
  const push = 1.0 + 0.08 * ease(prog(s, 0, S(1)));
  const warm = 1 - ease(prog(s, tCold - 0.3, tCold + 0.2));
  const dil = ease(prog(s, tOpen - 0.4, tOpen + 0.3)) * warm;
  const cold = ease(prog(s, tCold - 0.2, tClose + 0.2));
  const shrink = ease(prog(s, tClose - 0.3, tClose + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={5} cy={LY} glow={0.2} warm={warm} />
      <Lens s={s} id="lensA" warm={warm} cold={cold} dil={dil - 0.35 * shrink} />
      <Steam s={s} k={warm} x={LX} y={LY + 220} spread={640} />
      <Pill x={W / 2} y={1610} k={warm} text="HOT WATER = OPEN?" color={C.plum} fill={C.gold} size={36} />
      <Pill x={W / 2} y={1610} k={1 - warm} text="COLD WATER = CLOSED?" color={C.plum} fill={ICE} size={36} />
    </Svg>
  );
};

// =============== B: neither — pores aren't doors, no muscles ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tDoors = cue('doors.');
  const tMusc = cue('muscles');
  const tShut = cue('shut.');
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const stamp = ease(prog(s, t0 - 0.15, t0 + 0.3));
  const door = ease(prog(s, tDoors - 0.6, tDoors - 0.1));
  const cross = ease(prog(s, tDoors + 0.1, tDoors + 0.5));
  const musc = ease(prog(s, tMusc - 0.3, tMusc + 0.3));
  const mcross = ease(prog(s, tShut - 0.4, tShut + 0.2));
  const swing = Math.sin(s * 3) * 18 * door * (1 - cross);
  // one giant pore, close up
  const px = W / 2;
  const py = 1130;
  const pr = 150;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={13} cy={1100} glow={0.14} />
      <g opacity={inK}>
        <clipPath id="padB">
          <rect x={90} y={720} width={900} height={820} rx={60} />
        </clipPath>
        <g clipPath="url(#padB)">
          <SkinMacro cx={W / 2} cy={1130} r={0} shape="rect" w={900} h={820} seed={9} redness={0.12} rim="rgba(0,0,0,0)" />
          <ellipse cx={px} cy={py} rx={pr * 1.4} ry={pr * 1.2} fill="url(#poreBig)" />
          <ellipse cx={px - 30} cy={py - 60} rx={90} ry={22} fill="#fff" opacity={0.15} />
        </g>
        <rect x={90} y={720} width={900} height={820} rx={60} fill="none" stroke="rgba(255,255,255,0.4)" strokeWidth={4} />
        {/* the imagined door */}
        {door > 0.01 && (
          <g opacity={door * (1 - 0.6 * cross)}>
            <rect x={px - pr} y={py - pr * 1.25} width={pr * 2} height={pr * 2.5} rx={30} fill="none" stroke={C.goldHot} strokeWidth={10} />
            <g transform={`translate(${px - pr} ${py}) scale(${Math.cos((swing * Math.PI) / 180)} 1) translate(${-(px - pr)} ${-py})`}>
              <rect x={px - pr + 10} y={py - pr * 1.25 + 10} width={pr * 2 - 20} height={pr * 2.5 - 20} rx={22} fill="#7A4A3A" opacity={0.85} />
              <rect x={px - pr + 40} y={py - pr * 1.25 + 40} width={pr * 2 - 80} height={pr - 30} rx={12} fill="none" stroke="#B9826A" strokeWidth={6} />
              <circle cx={px + pr - 45} cy={py} r={14} fill={C.goldHot} />
            </g>
          </g>
        )}
        {cross > 0 && (
          <path d={`M${px - 200} ${py - 220} L ${px + 200} ${py + 220} M${px + 200} ${py - 220} L ${px - 200} ${py + 220}`} stroke={C.uvb} strokeWidth={22} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cross} opacity={1 - musc} />
        )}
        {/* the muscle ring that isn't there */}
        {musc > 0 && (
          <g opacity={musc}>
            <circle cx={px} cy={py} r={pr * 1.65} fill="none" stroke={C.uvb} strokeWidth={26} strokeDasharray="30 18" opacity={0.75} transform={`rotate(${s * 20} ${px} ${py})`} />
            {mcross > 0 && <path d={`M${px - 260} ${py - 260} L ${px + 260} ${py + 260}`} stroke={C.white} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - mcross} />}
          </g>
        )}
      </g>
      {stamp > 0 && (
        <g transform={`translate(${W / 2} 620) rotate(-6) scale(${1.4 - 0.4 * stamp})`} opacity={stamp * (1 - door)}>
          <rect x={-240} y={-70} width={480} height={140} rx={24} fill="rgba(23,10,16,0.8)" stroke={C.uvb} strokeWidth={9} />
          <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={66} fill={C.uvb} letterSpacing={8}>
            NEITHER
          </text>
        </g>
      )}
      <Pill x={W / 2} y={620} k={door * (1 - musc)} text="PORES AREN'T DOORS" color={C.plum} fill={ICE} size={38} />
      <Pill x={W / 2} y={620} k={musc} text="NO MUSCLES TO OPEN OR SHUT" color={C.plum} fill={ICE} size={32} />
      <CiteB text="Dermatologists Zeichner & Palep · skincare.com, 2023" k={inK} y={1660} />
    </Svg>
  );
};

// =============== C: a pore is just the opening of a hair follicle; oil flows up ===============
const TOP = 1000;
const FX = W / 2;
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tFoll = cue('follicle,');
  const tOil = cue('oil', 2);
  const tSurf = cue('surface.');
  const y0 = surfY(FX, TOP);
  const push = 1.0 + 0.08 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const open = ease(prog(s, t0 + 0.2, t0 + 0.9));
  const foll = ease(prog(s, tFoll - 0.4, tFoll + 0.3));
  const oil = ease(prog(s, tOil - 0.4, tOil + 0.3));
  const surf = ease(prog(s, tSurf - 0.4, tSurf + 0.3));
  return (
    <Svg cam={camZoom(push, FX, 1150)}>
      <Bg s={s} seed={23} cy={820} glow={0.12} />
      <g opacity={inK}>
        <SkinSection s={s} top={TOP} epi={230} seed={12} follicles={[FX]} />
        {/* follicle outline */}
        <path d={`M${FX - 46} ${y0} C ${FX - 30} ${y0 + 120}, ${FX - 26} ${y0 + 300}, ${FX - 22} ${y0 + 470} L ${FX + 22} ${y0 + 470} C ${FX + 26} ${y0 + 300}, ${FX + 30} ${y0 + 120}, ${FX + 46} ${y0}`} fill="none" stroke={ICE_HOT} strokeWidth={6} strokeDasharray="14 10" opacity={foll} strokeDashoffset={-s * 30} />
        {/* oil rising to the surface */}
        {Array.from({length: 8}).map((_, i) => {
          const ph = (s * 0.4 + i / 8) % 1;
          const y = TOP + 400 - ph * 400;
          return <circle key={i} cx={FX + Math.sin(ph * 8 + i) * 6} cy={y} r={12 * (1 - 0.3 * ph)} fill="url(#globule)" opacity={oil * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
        })}
        {surf > 0 && <ellipse cx={FX} cy={y0 - 4} rx={140 * surf} ry={16} fill={C.oil} opacity={0.55 * surf} />}
        {/* pore = opening ring */}
        <ellipse cx={FX} cy={y0} rx={58} ry={16} fill="none" stroke={ICE} strokeWidth={6} opacity={open} />
        <path d={`M${FX + 60} ${y0 - 10} L ${FX + 190} ${y0 - 140}`} stroke={ICE} strokeWidth={4} opacity={open} />
      </g>
      <Label x={FX + 200} y={y0 - 155} text="PORE" size={34} anchor="start" k={open} color={ICE_HOT} />
      <Label x={60} y={TOP + 430} text="OIL GLAND" size={26} anchor="start" k={oil} color={C.goldHot} />
      <Label x={FX + 50} y={TOP + 290} text="HAIR FOLLICLE" size={26} anchor="start" k={foll} color={ICE_HOT} />
      <Pill x={W / 2} y={620} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - oil)} text="A PORE = AN OPENING" color={C.plum} fill={ICE} size={36} />
      <Pill x={W / 2} y={620} k={oil} text="OIL FLOWS UP AND OUT" color={C.plum} fill={C.gold} size={36} />
    </Svg>
  );
};

// =============== D: warm water softens the oil, rinses out; steam only FEELS like opening ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tSoft = cue('softens');
  const tRinse = cue('rinses');
  const tSteam = cue('steam');
  const y0 = surfY(FX, TOP);
  const push = 1.06 - 0.06 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const water = ease(prog(s, t0 - 0.2, t0 + 0.6));
  const soft = ease(prog(s, tSoft - 0.3, tSoft + 0.6));
  const rinse = ease(prog(s, tRinse - 0.3, tRinse + 1.0));
  const steam = ease(prog(s, tSteam - 0.4, tSteam + 0.3));
  const flow = s * 160;
  return (
    <Svg cam={camZoom(push, FX, 1100)}>
      <Bg s={s} seed={33} cy={820} glow={0.16} warm={1} />
      <g opacity={inK}>
        <SkinSection s={s} top={TOP} epi={230} seed={12} follicles={[FX]} flush={0.25 * water} />
        {/* warm water layer flowing over the surface */}
        <path
          d={`M-60 ${TOP - 150} L ${W + 60} ${TOP - 150} ${Array.from({length: 61})
            .map((_, i) => `L ${W + 60 - i * 20} ${surfY(W + 60 - i * 20, TOP) - 4}`)
            .join(' ')} Z`}
          fill="url(#warmWater)"
          opacity={water}
        />
        <g opacity={water * 0.7} stroke="#FFF3D6" strokeWidth={4} fill="none" strokeLinecap="round">
          {Array.from({length: 6}).map((_, i) => {
            const x = ((flow + i * 210) % (W + 300)) - 150;
            return <path key={i} d={`M${x} ${TOP - 90 + (i % 3) * 25} q 40 -12 80 0`} />;
          })}
        </g>
        {/* oil plug in the opening: firm wax → soft droplets → rinsed */}
        {Array.from({length: 7}).map((_, i) => {
          const firm = 1 - soft;
          const drift = rinse * (60 + i * 70);
          const x = FX + (i - 3) * 9 * firm + drift + Math.sin(s * 3 + i) * 6 * soft;
          const y = y0 + 10 + i * 14 * firm - rinse * (40 + i * 18) - soft * 10;
          return (
            <g key={i} opacity={1 - rinse * 0.95}>
              {firm > 0.3 ? (
                <rect x={x - 22} y={y - 7} width={44} height={14} rx={6} fill={C.oil} stroke="#C98A2E" strokeWidth={2} opacity={firm} />
              ) : null}
              <circle cx={x} cy={y} r={10} fill="url(#globule)" opacity={soft} />
            </g>
          );
        })}
        <Caliper x={FX} y={y0 + 70} w={96} k={ease(prog(s, tRinse, tRinse + 0.4))} label="SAME OPENING" color={C.white} />
      </g>
      <Steam s={s} k={steam} x={FX} y={TOP - 160} spread={700} n={8} />
      <Pill x={W / 2} y={620} k={soft * (1 - ease(prog(s, tRinse - 0.4, tRinse - 0.1)))} text="WARM WATER SOFTENS OIL" color={C.plum} fill={C.gold} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tRinse - 0.1, tRinse + 0.3)) * (1 - steam)} text="IT RINSES OUT MORE EASILY" color={C.plum} fill={C.gold} size={32} />
      <Pill x={W / 2} y={620} k={steam} text="STEAM: FEELS OPEN, ISN'T" color={C.plum} fill={C.goldHot} size={34} />
      <CiteB text="Dermatologists Zeichner & Palep · skincare.com, 2023" k={inK} y={1700} />
    </Svg>
  );
};

// =============== E: cold tightens vessels for a moment; less puffy; pore stays the same size ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tVes = cue('vessels');
  const tPuffy = cue('puffy,');
  const tSame = cue('same');
  const y0 = surfY(FX, TOP);
  const push = 1.0 + 0.07 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const cold = ease(prog(s, t0 - 0.2, t0 + 0.5));
  const ves = ease(prog(s, tVes - 0.4, tVes + 0.5));
  const puff = 1 - ease(prog(s, tPuffy - 0.6, tPuffy + 0.3));
  const same = ease(prog(s, tSame - 0.3, tSame + 0.2));
  const bulge = 55 * puff;
  return (
    <Svg cam={camZoom(push, FX, 1150)}>
      <Bg s={s} seed={43} cy={820} glow={0.18} warm={0} />
      <g opacity={inK}>
        <SkinSection s={s} top={TOP} epi={230} seed={12} follicles={[FX]} flush={0.6 * (1 - ves)} />
        {/* puffiness: soft swelling over the surface that settles */}
        <path
          d={`M-60 ${TOP + 10} ${Array.from({length: 61})
            .map((_, i) => {
              const x = -60 + i * 20;
              const dist = Math.abs(x - FX);
              const hump = dist < 70 ? 0 : Math.sin(clamp((dist - 70) / 420) * Math.PI) * bulge;
              return `L ${x} ${surfY(x, TOP) - hump}`;
            })
            .join(' ')} L ${W + 60} ${TOP + 10} Z`}
          fill="#EBC1BA"
          opacity={0.75 * puff}
          stroke="#FFF3EE"
          strokeWidth={3}
        />
        {/* cold water layer + frost */}
        <path
          d={`M-60 ${TOP - 150} L ${W + 60} ${TOP - 150} ${Array.from({length: 61})
            .map((_, i) => `L ${W + 60 - i * 20} ${surfY(W + 60 - i * 20, TOP) - 4 - bulge * 0.8}`)
            .join(' ')} Z`}
          fill="url(#coolWater)"
          opacity={cold}
        />
        {Array.from({length: 9}).map((_, i) => {
          const x = 80 + i * 115;
          const y = TOP - 200 - (i % 3) * 40 + Math.sin(s * 1.5 + i) * 10;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${s * 20 + i * 30})`} opacity={cold * 0.8} stroke={ICE_HOT} strokeWidth={4} strokeLinecap="round">
              <line x1={-16} y1={0} x2={16} y2={0} />
              <line x1={-8} y1={-14} x2={8} y2={14} />
              <line x1={8} y1={-14} x2={-8} y2={14} />
            </g>
          );
        })}
        {/* vessels tighten: squeeze arrows on the capillary loops */}
        {ves > 0 &&
          [FX - 300, FX + 300].map((x, i) => (
            <g key={i} opacity={ves * (1 - same * 0.5)} stroke={ICE_HOT} strokeWidth={11} strokeLinecap="round" fill="none">
              <circle cx={x} cy={TOP + 270} r={95} fill={ICE} fillOpacity={0.15} strokeWidth={4} />
              <path d={`M${x - 150} ${TOP + 270} l 70 0 m -22 -26 l 26 26 l -26 26`} />
              <path d={`M${x + 150} ${TOP + 270} l -70 0 m 22 -26 l -26 26 l 26 26`} />
            </g>
          ))}
        <Caliper x={FX} y={y0 + 70} w={96} k={same} label="SAME SIZE" color={C.white} />
      </g>
      <Pill x={W / 2} y={620} k={cold * (1 - ease(prog(s, tPuffy - 0.6, tPuffy - 0.3)))} text="COLD: VESSELS TIGHTEN BRIEFLY" color={C.plum} fill={ICE} size={32} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tPuffy - 0.3, tPuffy)) * (1 - same)} text="LESS PUFFY" color={C.plum} fill={ICE} size={38} />
      <Pill x={W / 2} y={620} k={same} text="PORE: SAME SIZE" color={C.plum} fill={C.white} size={38} />
      <CiteB text="Zeichner & Palep (skincare.com), 2023 · Glow & Thrive, 2026" k={inK} y={1700} />
    </Svg>
  );
};

// ---------------- skin barrier bricks with water escaping ----------------
const Barrier: React.FC<{s: number; x: number; y: number; w: number; loss: number; tint: string; seed: number}> = ({s, x, y, w, loss, tint, seed}) => {
  const bw = 96;
  const bh = 44;
  const rows = 4;
  const cols = Math.ceil(w / (bw + 8)) + 1;
  return (
    <g>
      <clipPath id={`bar${seed}`}>
        <rect x={x} y={y - 420} width={w} height={rows * (bh + 8) + 520} rx={26} />
      </clipPath>
      <g clipPath={`url(#bar${seed})`}>
        <rect x={x} y={y - 420} width={w} height={420} fill={tint} opacity={0.18} />
        <rect x={x} y={y - 6} width={w} height={rows * (bh + 8) + 8} fill={C.gold} opacity={0.75 - 0.35 * loss} />
        {Array.from({length: rows}).map((_, r) =>
          Array.from({length: cols}).map((__, c) => {
            const bx = x - 40 + c * (bw + 8) + (r % 2) * ((bw + 8) / 2);
            const by = y + r * (bh + 8);
            const lift = loss * (r === 0 ? 1 : 0.35) * rand(r * 7 + c + seed);
            return <rect key={`${r}-${c}`} x={bx + lift * 6} y={by - lift * 12} width={bw} height={bh} rx={10} fill="url(#brickG)" stroke="#C98892" strokeWidth={2} transform={`rotate(${lift * 6} ${bx + bw / 2} ${by})`} />;
          }),
        )}
        <rect x={x} y={y + rows * (bh + 8)} width={w} height={100} fill="url(#derm)" />
        {/* water drops escaping up through the barrier */}
        {Array.from({length: 16}).map((_, i) => {
          const ph = (s * 0.55 + rand(i * 3 + seed)) % 1;
          const dx = x + 30 + rand(i * 7 + seed) * (w - 60);
          const yy = y + 200 - ph * 520;
          const on = i < 2 + Math.round(14 * loss);
          return on ? <circle key={i} cx={dx} cy={yy} r={15} fill={C.water} opacity={(0.4 + 0.6 * loss) * Math.sin(ph * Math.PI)} /> : null;
        })}
      </g>
      <rect x={x} y={y - 420} width={w} height={rows * (bh + 8) + 520} rx={26} fill="none" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
    </g>
  );
};

// =============== F1: hot water has a cost — 10-day trial, 52 adults, warm raised water loss ===============
export const SceneF1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tTrial = cue('trial');
  const tRaised = cue('raised');
  const push = 1.0 + 0.06 * ease(prog(s, t0, cue('Cool', 5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const trial = ease(prog(s, tTrial - 0.4, tTrial + 0.3));
  const loss = ease(prog(s, tRaised - 0.4, tRaised + 0.8));
  const days = Math.min(10, Math.floor(1 + prog(s, tTrial - 0.2, tRaised + 0.4) * 10));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={53} cy={1100} glow={0.16} warm={1} />
      <g opacity={inK}>
        <Barrier s={s} x={190} y={1180} w={700} loss={0.15 + 0.85 * loss} tint={C.gold} seed={1} />
        <Steam s={s} k={0.6 * (1 - loss * 0.3)} x={540} y={1120} spread={500} n={5} />
        <Label x={540} y={1510} text="SKIN BARRIER" size={24} k={1} color={C.blush} />
        <text x={540} y={830} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={46} fill={C.goldHot}>
          WARM WATER
        </text>
        {/* day counter */}
        <g transform="translate(540 1650)" opacity={trial}>
          {Array.from({length: 10}).map((_, i) => (
            <circle key={i} cx={(i - 4.5) * 56} cy={0} r={16} fill={i < days ? C.goldHot : 'rgba(238,221,226,0.25)'} />
          ))}
          <text y={60} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
            DAY {days} OF 10
          </text>
        </g>
      </g>
      <Pill x={W / 2} y={620} k={inK * (1 - trial)} text="EVEN WARM WATER HAS A COST" color={C.plum} fill={C.gold} size={36} />
      <Pill x={W / 2} y={620} k={trial * (1 - loss)} text="52 ADULTS · 10-DAY TRIAL" color={C.blush} size={36} />
      <Pill x={W / 2} y={620} k={loss} text="WATER LOSS WENT UP" color={C.plum} fill={C.gold} size={38} />
      <CiteB text="Long et al., Int J Cosmet Sci, 2026 · 52 adults, 10 days" k={inK} y={1770} />
    </Svg>
  );
};

// =============== F2: cool didn't — and removed makeup just as well ===============
export const SceneF2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('Cool', 5);
  const tDidnt = cue("didn't,");
  const tMake = cue('makeup');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const cool = ease(prog(s, tDidnt - 0.4, tDidnt + 0.3));
  const make = ease(prog(s, tMake - 0.3, tMake + 0.4));
  const Check: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
    <g transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * k})`} opacity={k}>
      <circle r={44} fill="rgba(23,10,16,0.75)" stroke={C.blush} strokeWidth={4} />
      <path d="M-20 2 L -6 18 L 22 -14" stroke={C.white} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={57} cy={1100} glow={0.14} warm={0.4} />
      <g opacity={inK}>
        <g transform="translate(0 0)">
          <Barrier s={s} x={70} y={1180} w={440} loss={1} tint={C.gold} seed={2} />
          <text x={290} y={830} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.goldHot}>
            WARM
          </text>
          <text x={290} y={1500} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.goldHot} letterSpacing={2}>
            WATER LOSS ↑
          </text>
        </g>
        <g>
          <Barrier s={s} x={570} y={1180} w={440} loss={0.05} tint={ICE} seed={3} />
          <text x={790} y={830} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={ICE_HOT}>
            COOL
          </text>
          <text x={790} y={1500} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={ICE_HOT} letterSpacing={2} opacity={cool}>
            NO REAL CHANGE
          </text>
        </g>
        <Check x={290} y={1600} k={make} />
        <Check x={790} y={1600} k={make} />
      </g>
      <Pill x={W / 2} y={620} k={inK * (1 - make)} text="COOL WATER DIDN'T" color={C.plum} fill={ICE} size={38} />
      <Pill x={W / 2} y={620} k={make} text="MAKEUP REMOVED: JUST AS WELL" color={C.plum} fill={ICE} size={30} />
      <CiteB text="Long et al., Int J Cosmet Sci, 2026 · 52 adults, 10 days" k={inK} y={1720} />
    </Svg>
  );
};

// =============== G: skip the scalding rinse; lukewarm or cool; gentle cleanse; moisturize ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSkip = cue('skip');
  const tLuke = cue('lukewarm');
  const tCleanse = cue('cleanse');
  const tMoist = cue('moisturize.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const base = 0.72 * inK;
  const ts = [tSkip, tLuke, tCleanse, tMoist];
  const active = ts.filter((t) => s >= t - 0.2).length - 1;
  const kk = (i: number) => (active === i ? k(ts[i]) : active > i ? 0.75 : 0);
  const calm = ease(prog(s, tMoist - 0.3, S(7) - 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={69} cy={1250} glow={0.16} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g opacity={inK} transform="translate(540 1420) scale(0.55) translate(-540 -1090)">
        <Lens s={s} id="lensG" warm={0} cold={0} sheen={calm} rim={calm > 0.5 ? 'rgba(228,247,255,0.85)' : 'rgba(255,255,255,0.45)'} />
      </g>
      <Tile x={290} y={590} k={kk(0)} base={base} label="NO SCALDING" sc={0.95}>
        <g>
          <path d="M0 -50 C 30 -20, 34 10, 20 34 C 30 10, 10 0, 4 -14 C 0 6, -20 10, -24 34 C -40 10, -30 -20, 0 -50 Z" fill={C.uvb} />
          <path d="M-60 -60 L 60 60" stroke={C.white} strokeWidth={12} strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={790} y={590} k={kk(1)} base={base} label="LUKEWARM / COOL" sc={0.95}>
        <g>
          <rect x={-14} y={-56} width={28} height={84} rx={14} fill="none" stroke={C.blush} strokeWidth={6} />
          <circle cx={0} cy={38} r={24} fill={ICE} />
          <rect x={-6} y={-10} width={12} height={40} fill={ICE} />
        </g>
      </Tile>
      <Tile x={290} y={920} k={kk(2)} base={base} label="GENTLE CLEANSE" sc={0.95}>
        <g>
          <rect x={-32} y={-30} width={64} height={84} rx={14} fill={C.blush} />
          <path d="M-8 -30 L -8 -52 L 26 -52" stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" />
          {[-40, 36, 48].map((x, i) => (
            <circle key={i} cx={x} cy={-50 + i * 22} r={9 + i * 2} fill="none" stroke={ICE_HOT} strokeWidth={3} />
          ))}
        </g>
      </Tile>
      <Tile x={790} y={920} k={kk(3)} base={base} label="MOISTURIZE" sc={0.95}>
        <g>
          <rect x={-46} y={-10} width={92} height={56} rx={14} fill={C.blush} />
          <rect x={-50} y={-34} width={100} height={28} rx={9} fill={C.gold} />
        </g>
      </Tile>
    </Svg>
  );
};

// =============== H: loop — pores aren't doors; keep them clean, water gentle; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tKeep = cue('Keep');
  const tGentle = cue('gentle.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const door = ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - ease(prog(s, tKeep - 0.4, tKeep + 0.2)));
  const clean = ease(prog(s, tKeep - 0.2, tGentle));
  const scan = prog(s, tGentle - 0.3, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={LY} glow={0.2} />
          <Lens s={s} id="lensH" door={door} sheen={clean} scan={scan} rim={clean > 0.5 ? 'rgba(228,247,255,0.85)' : 'rgba(255,255,255,0.45)'} />
          <Pill x={W / 2} y={1610} k={door} text="PORES AREN'T DOORS" color={C.plum} fill={ICE} size={36} />
          <Pill x={W / 2} y={1610} k={clean * (1 - cardK)} text="CLEAN SKIN · GENTLE WATER" color={C.plum} fill={ICE} size={32} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF1, SceneF2, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), cue('Cool', 5), S(6), S(7), end];
