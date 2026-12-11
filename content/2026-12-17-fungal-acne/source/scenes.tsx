import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: mint (the yeast, Malassezia)
const MINT = '#8FE3C8';
const MINT_HOT = '#D2F7EA';
const ROD = '#E58C9A';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="mintGlow">
        <stop offset="0" stopColor={MINT} stopOpacity="0.7" />
        <stop offset="1" stopColor={MINT} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="yeastG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.55" stopColor={MINT_HOT} />
        <stop offset="1" stopColor={MINT} />
      </radialGradient>
      <radialGradient id="bumpG" cx="0.4" cy="0.32">
        <stop offset="0" stopColor="#FBE0DA" />
        <stop offset="0.55" stopColor="#EBA3A6" />
        <stop offset="1" stopColor="#C9606F" />
      </radialGradient>
      <radialGradient id="scopeBg" cx="0.5" cy="0.45">
        <stop offset="0" stopColor="#FBF1EE" />
        <stop offset="0.75" stopColor="#F1D9D8" />
        <stop offset="1" stopColor="#D9B3B8" />
      </radialGradient>
      <linearGradient id="capsG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#F6F0F2" />
        <stop offset="0.5" stopColor="#F6F0F2" />
        <stop offset="0.5" stopColor={C.rose} />
        <stop offset="1" stopColor={C.roseDeep} />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.18}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#mintGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={MINT_HOT} />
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

// budding yeast cell (Malassezia: small oval cells with a bud)
const Yeast: React.FC<{x: number; y: number; r?: number; rot?: number; bud?: number; o?: number; glow?: number}> = ({x, y, r = 16, rot = 0, bud = 1, o = 1, glow = 0}) =>
  o > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      {glow > 0 && <circle r={r * 2.6} fill={MINT} opacity={0.35 * glow} filter="url(#blur12)" />}
      <ellipse rx={r} ry={r * 0.8} fill="url(#yeastG)" stroke="#4E9C86" strokeWidth={Math.max(1.5, r * 0.1)} />
      {bud > 0.02 && <circle cx={r * 0.95} cy={-r * 0.25} r={r * 0.48 * bud} fill="url(#yeastG)" stroke="#4E9C86" strokeWidth={Math.max(1.2, r * 0.08)} />}
      <ellipse cx={-r * 0.15} cy={r * 0.05} rx={r * 0.32} ry={r * 0.26} fill="#5FAF97" opacity={0.55} />
    </g>
  ) : null;

// rod-shaped bacterium
const Rod: React.FC<{x: number; y: number; r?: number; rot?: number; o?: number}> = ({x, y, r = 14, rot = 0, o = 1}) =>
  o > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      <rect x={-r * 1.5} y={-r * 0.5} width={r * 3} height={r} rx={r * 0.5} fill={ROD} stroke="#A9485C" strokeWidth={2} />
      <rect x={-r * 1.1} y={-r * 0.32} width={r * 1.6} height={r * 0.18} rx={r * 0.09} fill="#fff" opacity={0.4} />
    </g>
  ) : null;

// one small, dome-shaped follicular bump (all the same size: monomorphic)
const Bump: React.FC<{x: number; y: number; r?: number; k?: number; ring?: number}> = ({x, y, r = 22, k = 1, ring = 0}) =>
  k > 0.02 ? (
    <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k})`} opacity={k}>
      <ellipse cx={0} cy={r * 0.25} rx={r * 1.9} ry={r * 1.5} fill="#E9505F" opacity={0.32} filter="url(#blur4)" />
      <ellipse cx={0} cy={r * 0.35} rx={r * 1.05} ry={r * 0.45} fill="#9C3D4E" opacity={0.35} />
      <ellipse cx={0} cy={0} rx={r} ry={r * 0.85} fill="url(#bumpG)" />
      <circle cx={0} cy={-r * 0.1} r={r * 0.3} fill="#FBF0E4" opacity={0.95} />
      <ellipse cx={-r * 0.38} cy={-r * 0.42} rx={r * 0.26} ry={r * 0.14} fill="#fff" opacity={0.7} />
      {ring > 0 && <circle r={r * 1.9} fill="none" stroke={MINT} strokeWidth={4} opacity={ring} strokeDasharray="10 8" />}
    </g>
  ) : null;

// ------------------------------------------------------------------ hook lens
const LX = W / 2;
const LY = 1080;
const LR = 390;
const BUMPS = (() => {
  const out: {x: number; y: number}[] = [];
  for (let i = 0; out.length < 17 && i < 400; i++) {
    const a = rand(i * 3 + 11) * Math.PI * 2;
    const rr = Math.sqrt(rand(i * 7 + 5)) * (LR - 70);
    const p = {x: Math.cos(a) * rr, y: Math.sin(a) * rr};
    if (out.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 120)) out.push(p);
  }
  return out;
})();

const BumpLens: React.FC<{s: number; red?: number; ring?: number; scan?: number; calm?: number}> = ({s, red = 0.35, ring = 0, scan = 0, calm = 0}) => {
  const sy = LY - LR + 2 * LR * scan;
  const nodes = BUMPS.map((b) => ({x: LX + b.x, y: LY + b.y}));
  return (
    <g>
      <circle cx={LX} cy={LY} r={LR + 140} fill={calm > 0.5 ? C.rose : MINT} opacity={0.1 + 0.12 * calm} filter="url(#blur30)" />
      <SkinMacro cx={LX} cy={LY} r={LR} seed={6} redness={red} rim={calm > 0.5 ? 'rgba(210,247,234,0.85)' : 'rgba(255,255,255,0.45)'} />
      <clipPath id="lensClipF">
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <g clipPath="url(#lensClipF)">
        {BUMPS.map((b, i) => (
          <Bump key={i} x={LX + b.x} y={LY + b.y + Math.sin(s * 1.6 + i) * 1.5} r={22 + Math.sin(s * 2 + i * 1.3) * 0.8} ring={clamp(ring * BUMPS.length - i)} />
        ))}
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

// serum dropper
const Dropper: React.FC<{x: number; y: number; rot?: number}> = ({x, y, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse cx={0} cy={-150} rx={46} ry={56} fill={C.roseDeep} />
    <ellipse cx={-14} cy={-168} rx={12} ry={20} fill="#fff" opacity={0.3} />
    <rect x={-38} y={-104} width={76} height={34} rx={8} fill="#E9C9CE" />
    <path d="M-22 -70 L -10 90 Q 0 110 10 90 L 22 -70 Z" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
    <path d="M-12 -20 L -6 80 Q 0 92 6 80 L 12 -20 Z" fill={C.goldHot} opacity={0.75} />
  </g>
);

const dropPath = (x: number, y: number, r: number) => `M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`;

// =============== A: hook — acne that won't go away ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tTry = cue('try?');
  const push = 1.02 + 0.08 * ease(prog(s, 0, S(1)));
  // two serum drops land, nothing changes
  const drops = [0.15, 1.35].map((d) => ({p: prog(s, d, d + 0.6), sp: prog(s, d + 0.6, d + 1.4)}));
  const week = 1 + Math.floor(5 * clamp(prog(s, 0.2, 2.2)));
  const still = ease(prog(s, tTry - 0.3, tTry + 0.15));
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={5} cy={LY} />
      <BumpLens s={s} red={0.35 + 0.15 * still} />
      {drops.map((d, i) => (
        <g key={i}>
          {d.p > 0 && d.p < 1 && <path d={dropPath(LX + (i ? -60 : 40), 640 + 420 * easeOut(d.p), 18)} fill={C.goldHot} />}
          {d.sp > 0 && d.sp < 1 && <ellipse cx={LX + (i ? -60 : 40)} cy={LY + 20} rx={30 + 220 * d.sp} ry={(30 + 220 * d.sp) * 0.7} fill="none" stroke={C.goldHot} strokeWidth={8 * (1 - d.sp)} opacity={1 - d.sp} />}
        </g>
      ))}
      <g transform={`translate(${-20 * Math.sin(s * 1.2)} ${-20 * ease(prog(s, 0, 0.9))})`}>
        <Dropper x={LX + 10} y={560} rot={6} />
      </g>
      <Pill x={W / 2} y={1590} k={1 - still} text={`WEEK ${week} OF TREATMENT`} color={C.blush} size={30} />
      <Pill x={W / 2} y={1590} k={still} text={`WEEK ${week}: STILL THERE`} color={C.plum} fill={MINT} size={32} />
    </Svg>
  );
};

// =============== B: maybe it isn't acne — yeast, not bacteria ===============
const Scope: React.FC<{x: number; y: number; r: number; children: React.ReactNode; ring?: string; dim?: number; id: string}> = ({x, y, r, children, ring = 'rgba(238,221,226,0.6)', dim = 0, id}) => (
  <g>
    <circle cx={x} cy={y} r={r + 22} fill="rgba(23,10,16,0.75)" stroke={ring} strokeWidth={8} />
    <clipPath id={id}>
      <circle cx={x} cy={y} r={r} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <circle cx={x} cy={y} r={r} fill="url(#scopeBg)" />
      {children}
      <circle cx={x} cy={y} r={r} fill={C.plumInk} opacity={dim} />
    </g>
  </g>
);

export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tAcne = cue('acne.', 1);
  const tYeast = cue('yeast,');
  const tBact = cue('bacteria.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const q = ease(prog(s, tAcne - 0.4, tAcne + 0.2));
  const yk = ease(prog(s, tYeast - 0.35, tYeast + 0.2));
  const bk = ease(prog(s, tBact - 0.35, tBact + 0.2));
  const lx = 290;
  const rx = 790;
  const cy = 1080;
  const rr = 210;
  return (
    <Svg cam={camZoom(push, W / 2, 1080)}>
      <Bg s={s} seed={13} cy={cy} glow={0.18 + 0.2 * yk} />
      <g opacity={inK}>
        {/* the bump being opened up */}
        <g opacity={1 - yk * 0.6}>
          <Bump x={W / 2} y={cy - 420} r={40} k={1} />
          <path d={`M${W / 2 - 60} ${cy - 370} L ${lx + 40} ${cy - rr - 10} M${W / 2 + 60} ${cy - 370} L ${rx - 40} ${cy - rr - 10}`} stroke="rgba(238,221,226,0.4)" strokeWidth={3} strokeDasharray="8 10" />
        </g>
        <Scope x={lx} y={cy} r={rr} id="scL" ring={bk > 0.5 ? 'rgba(238,221,226,0.35)' : 'rgba(238,221,226,0.6)'} dim={0.5 * bk}>
          {Array.from({length: 11}).map((_, i) => (
            <Rod key={i} x={lx - 150 + rand(i * 3) * 300} y={cy - 150 + rand(i * 7) * 300 + Math.sin(s * 2 + i) * 4} r={15} rot={rand(i * 5) * 180 + s * 10} />
          ))}
        </Scope>
        <Scope x={rx} y={cy} r={rr} id="scR" ring={yk > 0.5 ? MINT : 'rgba(238,221,226,0.6)'}>
          <circle cx={rx} cy={cy} r={rr} fill={MINT} opacity={0.12 * yk} />
          {Array.from({length: 12}).map((_, i) => (
            <Yeast key={i} x={rx - 150 + rand(i * 3 + 1) * 300} y={cy - 150 + rand(i * 7 + 2) * 300 + Math.sin(s * 1.5 + i) * 4} r={22} rot={rand(i) * 360} bud={0.4 + 0.6 * ((Math.sin(s * 1.2 + i) + 1) / 2)} glow={yk} />
          ))}
        </Scope>
        {bk > 0 && <path d={`M${lx - 170} ${cy + 170} L ${lx + 170} ${cy - 170}`} stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - bk} />}
        <Label x={lx} y={cy + rr + 80} text="BACTERIA" size={30} color={C.blush} k={0.5 + 0.5 * bk} />
        <Label x={rx} y={cy + rr + 80} text="YEAST" size={34} color={yk > 0.5 ? MINT : C.blush} k={0.5 + 0.5 * yk} />
      </g>
      <Pill x={W / 2} y={1520} k={q} text="MAYBE NOT ACNE" color={C.plum} fill={MINT} size={38} />
    </Svg>
  );
};

// =============== C: Malassezia lives on everyone's skin, feeds on oil ===============
const FOLL = [300, 790];
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tMal = cue('Malassezia');
  const tOil = cue('oil');
  const tHarm = cue('harmless.');
  const top = 980;
  const epi = 230;
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const land = (i: number) => ease(prog(s, t0 - 0.3 + i * 0.06, t0 + 0.5 + i * 0.06));
  const mal = ease(prog(s, tMal - 0.4, tMal + 0.2));
  const oil = ease(prog(s, tOil - 0.6, tOil + 0.2));
  const harm = ease(prog(s, tHarm - 0.4, tHarm + 0.2));
  const yeasts = Array.from({length: 16}).map((_, i) => {
    const x = 40 + i * 66 + rand(i * 3) * 30;
    return {x, y: surfY(x, top) - 14, rot: rand(i * 5) * 360};
  });
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={12} follicles={FOLL} />
        {oil > 0 &&
          FOLL.map((fx, j) =>
            Array.from({length: 6}).map((_, i) => {
              const ph = (s * 0.45 + i / 6 + j * 0.3) % 1;
              const y = top + epi + 120 - ph * (epi + 130);
              const r = 13 * (1 - 0.5 * ph);
              return <circle key={`${j}-${i}`} cx={fx + Math.sin(ph * 8 + i) * 6} cy={y} r={r} fill="url(#globule)" opacity={oil * (ph < 0.85 ? 1 : (1 - ph) * 6.6)} />;
            }),
          )}
        {FOLL.map((fx, j) => (
          <ellipse key={j} cx={fx} cy={surfY(fx, top) - 4} rx={70 * oil} ry={18 * oil} fill={C.oil} opacity={0.75 * oil} />
        ))}
        {yeasts.map((y, i) => (
          <Yeast key={i} x={y.x + Math.sin(s * 0.8 + i) * 3} y={y.y} r={17} rot={y.rot} bud={0.5 + 0.5 * Math.sin(s + i)} o={land(i)} glow={0.4 * mal} />
        ))}
        {FOLL.map((fx, j) =>
          [0, 1, 2].map((i) => {
            const k = ease(prog(s, tOil - 0.1 + i * 0.15, tOil + 0.5 + i * 0.15));
            return <Yeast key={`${j}-${i}`} x={fx - 30 + i * 30} y={surfY(fx, top) - 30 - (i % 2) * 18} r={18} rot={i * 70} bud={1} o={k} glow={k} />;
          }),
        )}
        {harm > 0 && (
          <g transform={`translate(${W / 2} ${top - 170}) scale(${0.7 + 0.3 * harm})`} opacity={harm}>
            <circle r={58} fill="rgba(23,10,16,0.7)" stroke={MINT} strokeWidth={6} />
            <path d="M-24 2 L -6 22 L 28 -20" stroke={MINT} strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
      </g>
      <Label x={60} y={top + epi + 300} text="OIL GLAND" size={24} anchor="start" k={oil} color={C.goldHot} />
      <Pill x={W / 2} y={640} k={mal * (1 - ease(prog(s, tOil - 0.6, tOil - 0.35)))} text="MALASSEZIA" color={C.plum} fill={MINT} size={40} sub="YEAST ON EVERYONE'S SKIN" />
      <Pill x={W / 2} y={640} k={ease(prog(s, tOil - 0.35, tOil)) * (1 - ease(prog(s, tHarm - 0.6, tHarm - 0.35)))} text="FEEDS ON OIL" color={C.goldHot} size={38} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tHarm - 0.35, tHarm))} text="USUALLY HARMLESS" color={MINT} size={36} />
    </Svg>
  );
};

// =============== D: heat, sweat, tight clothes → greenhouse → yeast multiplies ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tHeat = cue('Heat,');
  const tSweat = cue('sweat');
  const tClothes = cue('workouts');
  const tGreen = cue('greenhouse.');
  const tMult = cue('multiplies');
  const tFoll = cue('follicle.');
  const top = 1000;
  const epi = 230;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const yb = top + epi + 420;
  const push = 1.0 + 0.1 * ease(prog(s, tGreen, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const heat = k(tHeat);
  const sweat = k(tSweat);
  const cloth = k(tClothes);
  const green = k(tGreen);
  const mult = prog(s, tMult - 0.2, tFoll + 0.4);
  const n = Math.round(3 + 34 * easeOut(mult));
  const swell = ease(prog(s, tMult, tFoll + 0.5));
  const tilesOut = ease(prog(s, tMult - 0.6, tMult - 0.2));
  const base = 0.35 * inK;
  return (
    <Svg cam={camZoom(push, fx, 1300)}>
      <Bg s={s} seed={33} cy={800} glow={0.12} />
      <ellipse cx={fx} cy={y0 - 60} rx={520} ry={300} fill={C.cortisol} opacity={0.18 * heat} filter="url(#blur30)" />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={14} follicles={[fx]} flush={0.5 * swell} />
        {swell > 0 && (
          <g>
            <ellipse cx={fx} cy={y0 + 120} rx={160 * swell} ry={190 * swell} fill="#FF4F5E" opacity={0.3 * swell} filter="url(#blur30)" />
            <path d={`M${fx - 140} ${y0 + 2} Q ${fx} ${y0 - 110 * swell} ${fx + 140} ${y0 + 2} Z`} fill="#EBA3A6" stroke="#FFF6F2" strokeWidth={4} opacity={swell} />
          </g>
        )}
        {Array.from({length: n}).map((_, i) => {
          const u = rand(i * 7 + 3);
          const y = y0 + 30 + u * (yb - y0 - 60);
          const wide = 34 - 18 * clamp((y - y0) / (yb - y0));
          const x = fx + (rand(i * 11 + 1) - 0.5) * 2 * wide;
          const born = clamp((i - 2) / 3);
          return <Yeast key={i} x={x} y={y} r={11} rot={rand(i) * 360} bud={0.4 + 0.6 * ((Math.sin(s * 3 + i) + 1) / 2)} o={i < 3 ? 1 : clamp(mult * 34 - (i - 3)) * (0.5 + 0.5 * born)} glow={0.6} />;
        })}
        {sweat > 0 &&
          [-300, -170, 190, 320, -420, 430].map((dx, i) => {
            const ph = (s * 0.3 + i * 0.17) % 1;
            const x = fx + dx;
            const y = surfY(x, top) - 18 + ph * 10;
            return (
              <g key={i} opacity={sweat}>
                <path d={dropPath(x, y - 6, 18)} fill={C.water} />
                <circle cx={x - 5} cy={y - 10} r={4} fill="#fff" opacity={0.8} />
              </g>
            );
          })}
        {cloth > 0 && (
          <g opacity={cloth} transform={`translate(0 ${(1 - cloth) * -120})`}>
            <rect x={-100} y={y0 - 30} width={W + 200} height={34} fill={C.water} opacity={0.25} filter="url(#blur12)" />
          </g>
        )}
        {green > 0 && (
          <g opacity={green}>
            <path d={`M${fx - 300} ${y0 - 40} A 300 260 0 0 1 ${fx + 300} ${y0 - 40}`} fill="rgba(210,247,234,0.10)" stroke={MINT_HOT} strokeWidth={6} />
            <path d={`M${fx - 180} ${y0 - 190} Q ${fx - 120} ${y0 - 260} ${fx - 40} ${y0 - 280}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.5} strokeLinecap="round" />
            {[-150, 0, 150].map((dx, i) => (
              <path key={i} d={`M${fx + dx} ${y0 - 60 - ((s * 60 + i * 30) % 120)} q 14 -20 0 -40 q -14 -20 0 -40`} stroke={C.cortisol} strokeWidth={5} fill="none" opacity={0.6 * green} strokeLinecap="round" />
            ))}
          </g>
        )}
      </g>
      <Tile x={230} y={690} k={heat * (1 - tilesOut)} base={base * (1 - tilesOut)} label="HEAT" sc={0.8}>
        <g>
          <circle r={30} fill={C.cortisol} />
          {Array.from({length: 8}).map((_, i) => (
            <line key={i} x1={Math.cos((i * Math.PI) / 4) * 44} y1={Math.sin((i * Math.PI) / 4) * 44} x2={Math.cos((i * Math.PI) / 4) * 62} y2={Math.sin((i * Math.PI) / 4) * 62} stroke={C.cortisol} strokeWidth={7} strokeLinecap="round" />
          ))}
        </g>
      </Tile>
      <Tile x={540} y={690} k={sweat * (1 - tilesOut)} base={base * (1 - tilesOut)} label="SWEAT" sc={0.8}>
        <g transform="scale(1.6)">
          <path d={dropPath(0, -4, 18)} fill={C.water} />
          <circle cx={-5} cy={-6} r={4} fill="#fff" opacity={0.8} />
        </g>
      </Tile>
      <Tile x={850} y={690} k={cloth * (1 - tilesOut)} base={base * (1 - tilesOut)} label="WORKOUTS" sc={0.8}>
        <g fill={C.blush}>
          <rect x={-46} y={-6} width={92} height={12} rx={6} />
          <rect x={-66} y={-30} width={18} height={60} rx={6} />
          <rect x={48} y={-30} width={18} height={60} rx={6} />
          <rect x={-82} y={-20} width={14} height={40} rx={5} />
          <rect x={68} y={-20} width={14} height={40} rx={5} />
        </g>
      </Tile>
      <Pill x={W / 2} y={640} k={tilesOut * (1 - ease(prog(s, tFoll - 0.4, tFoll - 0.1)))} text="YEAST MULTIPLIES" color={C.plum} fill={MINT} size={38} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tFoll - 0.1, tFoll + 0.25))} text="INSIDE THE FOLLICLE" color={MINT} size={36} />
      <Pill x={W / 2} y={y0 - 95} k={green * (1 - tilesOut)} text="GREENHOUSE PORE" color={MINT_HOT} size={28} />
    </Svg>
  );
};

// =============== E: looks like acne — small matching bumps, often itchy ===============
const Body: React.FC<{x: number; y: number; back?: boolean}> = ({x, y, back}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={40} rx={260} ry={360} fill={C.goldHot} opacity={0.06} filter="url(#blur30)" />
    <path d="M-200 520 C -210 330, -190 210, -110 180 L -50 160 L -40 110 L 40 110 L 50 160 L 110 180 C 190 210, 210 330, 200 520 Z" fill="rgba(240,201,198,0.26)" stroke="rgba(238,221,226,0.75)" strokeWidth={4} />
    <ellipse cx={0} cy={-10} rx={92} ry={118} fill="rgba(240,201,198,0.3)" stroke="rgba(238,221,226,0.7)" strokeWidth={4} />
    {back ? (
      <path d="M-92 -10 C -100 -120, 100 -120, 92 -10 C 80 40, -80 40, -92 -10 Z" fill="#5A2E3C" opacity={0.85} />
    ) : (
      <path d="M-92 -30 C -96 -140, 96 -140, 92 -30 C 70 -80, -70 -80, -92 -30 Z" fill="#5A2E3C" opacity={0.85} />
    )}
    {back && <path d="M0 200 L 0 480" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />}
  </g>
);

export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tAcne = cue('acne', 4);
  const tMatch = cue('matching');
  const tHair = cue('hairline,');
  const tLooks = cue('looks');
  const tChest = cue('chest');
  const tBack = cue('back.');
  const tItch = cue('itch.');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number, i = 0) => ease(prog(s, t - 0.3 + i * 0.05, t + 0.2 + i * 0.05));
  const itch = ease(prog(s, tItch - 0.3, tItch + 0.2));
  const fxL = 300;
  const fxR = 780;
  const by = 950;
  const hair = [-60, -30, 0, 30, 60].map((dx, i) => ({x: fxL + dx, y: by - 92 + Math.abs(dx) * 0.35, i}));
  const chest = Array.from({length: 7}).map((_, i) => ({x: fxL - 90 + (i % 4) * 60 + (i > 3 ? 30 : 0), y: by + 270 + (i > 3 ? 60 : 0), i}));
  const back = Array.from({length: 9}).map((_, i) => ({x: fxR - 110 + (i % 5) * 55 + (i > 4 ? 28 : 0), y: by + 250 + (i > 4 ? 64 : 0), i}));
  const jig = (i: number) => (itch > 0 ? Math.sin(s * 30 + i) * 2 * itch : 0);
  const z = ease(prog(s, tMatch - 0.3, tMatch + 0.2)) * (1 - ease(prog(s, tHair - 0.5, tHair - 0.1)));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={43} cy={1050} />
      <g opacity={inK}>
        <Body x={fxL} y={by} />
        <Body x={fxR} y={by} back />
        {hair.map((p) => (
          <Bump key={`h${p.i}`} x={p.x + jig(p.i)} y={p.y} r={13} k={Math.max(0.55 * k(tLooks, p.i), k(tHair, p.i))} />
        ))}
        {chest.map((p) => (
          <Bump key={`c${p.i}`} x={p.x + jig(p.i + 5)} y={p.y} r={13} k={k(tChest, p.i)} />
        ))}
        {back.map((p) => (
          <Bump key={`b${p.i}`} x={p.x + jig(p.i + 9)} y={p.y} r={13} k={k(tBack, p.i)} />
        ))}
        {itch > 0 &&
          [
            [fxL + 110, by - 120],
            [fxL + 150, by + 260],
            [fxR + 150, by + 250],
            [fxR - 170, by + 320],
          ].map(([x, y], i) => {
            const on = Math.floor(s * 8 + i) % 2 === 0 ? 1 : 0.55;
            return <path key={i} d={`M${x - 26} ${y - 30} l 16 -12 l 4 22 l 16 -12 l 4 22 l 16 -12`} stroke={MINT} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={itch * on} />;
          })}
        <Label x={fxL} y={by + 620} text="FRONT" size={24} color={C.blush} k={0.8} />
        <Label x={fxR} y={by + 620} text="BACK" size={24} color={C.blush} k={0.8} />
      </g>
      {z > 0 && (
        <g opacity={z} transform={`translate(${W / 2} 1050) scale(${0.8 + 0.2 * z}) translate(${-W / 2} -1050)`}>
          <rect x={W / 2 - 300} y={900} width={600} height={300} rx={40} fill="rgba(23,10,16,0.88)" stroke={MINT} strokeWidth={4} />
          {Array.from({length: 5}).map((_, i) => (
            <Bump key={i} x={W / 2 - 220 + i * 110} y={1030} r={30} k={1} />
          ))}
          <text x={W / 2} y={1150} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={MINT} letterSpacing={3}>
            SAME SIZE · SAME SHAPE
          </text>
        </g>
      )}
      <Pill x={W / 2} y={640} k={k(tAcne) * (1 - itch)} text="LOOKS LIKE ACNE" color={C.blush} size={36} />
      <Pill x={W / 2} y={640} k={itch} text="BUT OFTEN ITCHY" color={C.plum} fill={MINT} size={38} />
    </Svg>
  );
};

// =============== F1: antibiotics are made for bacteria ===============
export const SceneF1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tBact = cue('bacteria', 5);
  const tWorse = cue('worse.');
  const cx = W / 2;
  const cy = 1130;
  const rr = 320;
  const push = 1.02 + 0.06 * ease(prog(s, t0, cue('In', 5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const fly = ease(prog(s, t0 - 0.2, tBact));
  const kill = ease(prog(s, tBact - 0.2, tBact + 0.5));
  const worse = ease(prog(s, tWorse - 0.6, tWorse + 0.3));
  const grow = 8 + Math.round(14 * worse);
  return (
    <Svg cam={camZoom(push, cx, cy)}>
      <Bg s={s} seed={53} cy={cy} glow={0.15 + 0.25 * worse} />
      <g opacity={inK}>
        <Scope x={cx} y={cy} r={rr} id="scF" ring={worse > 0.5 ? MINT : 'rgba(238,221,226,0.6)'}>
          {Array.from({length: 12}).map((_, i) => {
            const x = cx - 260 + rand(i * 3 + 7) * 520;
            const y = cy - 260 + rand(i * 7 + 9) * 520;
            const pop = clamp(kill * 1.6 - rand(i) * 0.6);
            return (
              <g key={i}>
                <Rod x={x} y={y + Math.sin(s * 2 + i) * 4} r={18} rot={rand(i * 5) * 180} o={1 - pop} />
                {pop > 0 && pop < 1 && <circle cx={x} cy={y} r={10 + 40 * pop} fill="none" stroke={ROD} strokeWidth={5 * (1 - pop)} opacity={1 - pop} />}
              </g>
            );
          })}
          {Array.from({length: grow}).map((_, i) => {
            const x = cx - 250 + rand(i * 13 + 2) * 500;
            const y = cy - 250 + rand(i * 17 + 4) * 500;
            const born = i < 8 ? 1 : clamp(worse * 14 - (i - 8));
            return <Yeast key={i} x={x} y={y + Math.sin(s * 1.4 + i) * 4} r={22 * (0.6 + 0.4 * born)} rot={rand(i) * 360} bud={0.5 + 0.5 * ((Math.sin(s * 1.5 + i) + 1) / 2)} o={born} glow={0.3 + 0.7 * worse} />;
          })}
        </Scope>
        {kill < 1 && (
          <g transform={`translate(${-120 + (cx - 200 + 120) * fly} ${cy - rr - 90 + 40 * fly}) rotate(${-20 + 40 * fly})`} opacity={1 - kill}>
            <ellipse cx={0} cy={60} rx={120} ry={20} fill="#000" opacity={0.2} filter="url(#blur12)" />
            <rect x={-110} y={-40} width={220} height={80} rx={40} fill="url(#capsG)" stroke="#fff" strokeWidth={3} />
            <rect x={-90} y={-28} width={160} height={12} rx={6} fill="#fff" opacity={0.5} />
          </g>
        )}
      </g>
      <Pill x={W / 2} y={640} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - ease(prog(s, tWorse - 0.7, tWorse - 0.4)))} text="ANTIBIOTICS → BACTERIA" color={C.blush} size={34} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tWorse - 0.4, tWorse))} text="YEAST GETS ROOM" color={C.plum} fill={MINT} size={38} sub="IT CAN GET WORSE" />
    </Svg>
  );
};

// =============== F2: 2022 study — 320 people with acne, 29% also had fungal acne ===============
const GRID_C = 16;
const GRID_R = 20;
const LIT = (() => {
  // 92 of 320 (28.8%): deterministic pick
  const idx = Array.from({length: 320}).map((_, i) => i);
  idx.sort((a, b) => rand(a * 7 + 3) - rand(b * 7 + 3));
  return new Set(idx.slice(0, 92));
})();
export const SceneF2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('In', 5);
  const t320 = cue('320');
  const t29 = cue('29%');
  const tFung = cue('fungal');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dots = prog(s, t0 - 0.2, t320 + 0.8);
  const lit = ease(prog(s, t29 - 1.0, t29 - 0.3));
  const pct = Math.round(29 * easeOut(prog(s, t29 - 1.0, t29 - 0.05)));
  const gx = W / 2 - ((GRID_C - 1) * 50) / 2;
  const gy = 800;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={63} cy={1100} glow={0.1 + 0.2 * lit} />
      <g opacity={inK}>
        {Array.from({length: 320}).map((_, i) => {
          const c = i % GRID_C;
          const r = Math.floor(i / GRID_C);
          const k = clamp(dots * 1.4 - (r / GRID_R) * 0.4 - rand(i) * 0.2);
          const on = LIT.has(i) ? lit : 0;
          const x = gx + c * 50;
          const y = gy + r * 41;
          return k > 0.01 ? (
            <g key={i} opacity={k}>
              {on > 0 && <circle cx={x} cy={y} r={22} fill={MINT} opacity={0.3 * on} filter="url(#blur4)" />}
              <circle cx={x} cy={y} r={14} fill={on > 0.5 ? MINT : 'rgba(238,221,226,0.55)'} />
              <circle cx={x} cy={y - 3} r={5} fill={on > 0.5 ? '#fff' : 'rgba(255,255,255,0.4)'} opacity={0.8} />
            </g>
          ) : null;
        })}
      </g>
      <Pill x={W / 2} y={620} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - ease(prog(s, t320 - 0.6, t320 - 0.3)))} text="2022 STUDY" color={C.blush} size={36} />
      <Pill x={W / 2} y={620} k={ease(prog(s, t320 - 0.3, t320 + 0.1)) * (1 - ease(prog(s, t29 - 1.2, t29 - 0.9)))} text="320 PEOPLE WITH ACNE" color={C.blush} size={36} />
      <Pill x={W / 2} y={620} k={lit} text={`${pct}%`} color={C.plum} fill={MINT} size={62} sub={s > tFung - 0.6 ? 'HAD FUNGAL ACNE' : ''} />
      <CiteB text="Paichitrojjana & Chalermchai, CCID, 2022 · 320 acne patients, Thailand" k={inK} y={1690} />
      <CiteB text="fungal acne = Malassezia folliculitis" k={lit} y={1745} />
    </Svg>
  );
};

// =============== G: notice the itch + pattern, change sweaty clothes, ask a dermatologist ===============
const MicroIcon: React.FC = () => (
  <g stroke={C.blush} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d="M-10 -56 L 14 -56 L 14 -10 L -10 -10 Z" fill={C.blush} />
    <path d="M2 -10 L 2 10" />
    <path d="M-30 30 L 30 30" />
    <path d="M14 -40 C 46 -30, 50 10, 30 30" />
    <path d="M-40 50 L 50 50" />
  </g>
);
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tNotice = cue('Notice');
  const tPat = cue('pattern.');
  const tChange = cue('Change');
  const tDerm = cue('dermatologist:');
  const tMicro = cue('microscope');
  const tApart = cue('apart.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const base = 0.3 * inK;
  const st2 = ease(prog(s, tChange - 0.4, tChange + 0.1));
  const st3 = ease(prog(s, tDerm - 0.3, tDerm + 0.2));
  const apart = ease(prog(s, tApart - 0.5, tApart + 0.2));
  const sample = ease(prog(s, tDerm - 0.1, tDerm + 0.9));
  const zoomS = ease(prog(s, tMicro - 0.4, tMicro + 0.4));
  const cy = 1210;
  const rr = 290;
  const active = s < tChange - 0.2 ? 0 : s < tDerm - 0.2 ? 1 : 2;
  const lift = ease(prog(s, tChange + 0.2, tChange + 1.6));
  const mag = prog(s, t0, tChange);
  const mx = W / 2 - 120 + 240 * Math.sin(mag * Math.PI * 0.9);
  const my = cy - 60 + 140 * mag;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={69} cy={cy} glow={0.12} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <circle cx={W / 2} cy={cy} r={rr + 140} fill={C.goldHot} opacity={0.12 * inK} filter="url(#blur30)" />
      {/* stage 1: read the itch and the pattern */}
      <g opacity={inK * (1 - st2)}>
        <SkinMacro cx={W / 2} cy={cy} r={rr} seed={8} redness={0.3} rim="rgba(255,227,168,0.8)" />
        <clipPath id="stage1">
          <circle cx={W / 2} cy={cy} r={rr} />
        </clipPath>
        <g clipPath="url(#stage1)">
          {BUMPS.map((b, i) => (
            <Bump key={i} x={W / 2 + b.x * 0.72} y={cy + b.y * 0.72} r={16} k={1} ring={ease(prog(s, tPat - 0.4 + i * 0.03, tPat + i * 0.03))} />
          ))}
          {[0, 1, 2].map((i) => {
            const x = W / 2 - 140 + i * 130;
            const y = cy - 120 + (i % 2) * 180;
            const on = Math.floor(s * 8 + i) % 2 === 0 ? 1 : 0.5;
            return <path key={i} d={`M${x - 26} ${y} l 16 -12 l 4 22 l 16 -12 l 4 22 l 16 -12`} stroke={MINT} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={k(cue('itch', 6)) * on} />;
          })}
        </g>
        <g transform={`translate(${mx} ${my})`}>
          <circle r={100} fill="rgba(255,255,255,0.12)" stroke={C.goldHot} strokeWidth={10} />
          <path d="M70 70 L 140 140" stroke={C.goldHot} strokeWidth={22} strokeLinecap="round" />
        </g>
      </g>
      {/* stage 2: sweaty shirt comes off */}
      <g opacity={inK * st2 * (1 - st3)}>
        <SkinMacro cx={W / 2} cy={cy} r={rr} seed={9} redness={0.15 * (1 - lift)} rim="rgba(255,227,168,0.8)" />
        <g transform={`translate(${W / 2} ${cy - 220 * lift}) scale(${3.4 - 0.8 * lift}) rotate(${-8 * lift})`} opacity={1 - lift}>
          <path d="M-50 -40 L -20 -54 Q 0 -40 20 -54 L 50 -40 L 62 -6 L 40 0 L 40 50 L -40 50 L -40 0 L -62 -6 Z" fill="#9F7FB0" stroke={C.blush} strokeWidth={2} strokeLinejoin="round" />
          {[[-18, 10], [12, -8], [20, 30], [-26, 34]].map(([x, y], i) => (
            <path key={i} d={dropPath(x, y, 5)} fill={C.water} />
          ))}
        </g>
        {lift > 0 &&
          Array.from({length: 8}).map((_, i) => {
            const ph = clamp(lift * 1.5 - i * 0.08);
            return <path key={i} d={dropPath(W / 2 - 160 + i * 45, cy - 120 + ph * 300, 12)} fill={C.water} opacity={ph > 0 && ph < 1 ? 1 - ph : 0} />;
          })}
      </g>
      {/* stage 3: a skin sample under the microscope */}
      {st3 > 0 && (
        <g opacity={st3}>
          <g transform={`translate(${W / 2} ${cy}) scale(${1 + 0.08 * zoomS}) translate(${-W / 2} ${-cy})`}>
          <Scope x={W / 2} y={cy} r={rr} id="scG" ring={C.gold}>
            <g opacity={sample}>
              {Array.from({length: 7}).map((_, i) => (
                <Rod key={i} x={W / 2 - 230 + rand(i * 3) * 170 - 30 * apart} y={cy - 190 + rand(i * 7) * 380} r={15} rot={rand(i * 5) * 180} />
              ))}
              {Array.from({length: 7}).map((_, i) => (
                <Yeast key={i} x={W / 2 + 60 + rand(i * 3 + 1) * 170 + 30 * apart} y={cy - 190 + rand(i * 7 + 2) * 380} r={22} rot={rand(i) * 360} bud={0.7} glow={apart} />
              ))}
            </g>
            <line x1={W / 2} y1={cy - rr} x2={W / 2} y2={cy + rr} stroke={C.plum} strokeWidth={5} strokeDasharray="12 10" opacity={apart} />
            {sample < 1 && <rect x={W / 2 - rr} y={cy - rr + 2 * rr * sample - 4} width={2 * rr} height={8} fill={C.gold} opacity={sample > 0 ? 0.9 : 0} />}
          </Scope>
          </g>
          <g transform={`translate(${W / 2 + rr + 10} ${cy - rr + 30}) scale(1.3)`}>
            <circle r={70} fill="rgba(23,10,16,0.8)" stroke={C.gold} strokeWidth={4} />
            <MicroIcon />
          </g>
          <Label x={W / 2 - 150} y={cy + rr + 90} text="ACNE" size={30} color={C.blush} k={apart} />
          <Label x={W / 2 + 150} y={cy + rr + 90} text="YEAST" size={30} color={MINT} k={apart} />
        </g>
      )}
      <Tile x={230} y={660} k={active === 0 ? Math.max(k(tNotice), 0.6) * inK : 0.55} base={base} label="ITCH + PATTERN" sc={0.86}>
        <g>
          <circle cx={-8} cy={-8} r={34} fill="none" stroke={C.blush} strokeWidth={8} />
          <path d="M18 18 L 46 46" stroke={C.blush} strokeWidth={12} strokeLinecap="round" />
          {[-18, 0, 14].map((dx, i) => (
            <circle key={i} cx={-8 + dx} cy={-8 + (i - 1) * 8} r={6} fill={MINT} />
          ))}
        </g>
      </Tile>
      <Tile x={540} y={660} k={active === 1 ? k(tChange) : active > 1 ? 0.55 : 0} base={base} label="SWEATY CLOTHES OFF" sc={0.86}>
        <g>
          <path d="M-50 -40 L -20 -54 Q 0 -40 20 -54 L 50 -40 L 62 -6 L 40 0 L 40 50 L -40 50 L -40 0 L -62 -6 Z" fill="#9F7FB0" stroke={C.blush} strokeWidth={4} strokeLinejoin="round" />
          <path d={dropPath(-10, 22, 9)} fill={C.water} />
          <path d={dropPath(14, 4, 9)} fill={C.water} />
        </g>
      </Tile>
      <Tile x={850} y={660} k={active === 2 ? k(tDerm) : 0} base={base} label="DERMATOLOGIST" sc={0.86}>
        <MicroIcon />
      </Tile>
    </Svg>
  );
};

// =============== H: loop — the same bumps, now read; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tKnow = cue('Knowing');
  const tPlan = cue('plan.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const ring = prog(s, t0 + 0.2, tKnow + 0.2);
  const scan = prog(s, tKnow - 0.1, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={LY} glow={0.25} />
          <BumpLens s={s} red={0.3} ring={ring} scan={scan} calm={1} />
          <Pill x={W / 2} y={1590} k={ease(prog(s, t0, t0 + 0.4)) * (1 - ease(prog(s, tPlan - 0.5, tPlan - 0.2)))} text="NOT EVERY BUMP IS ACNE" color={MINT} size={30} />
          <Pill x={W / 2} y={1590} k={ease(prog(s, tPlan - 0.2, tPlan + 0.2)) * (1 - cardK)} text="KNOW WHICH ONE" color={C.plum} fill={MINT} size={32} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF1, SceneF2, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), cue('In', 5), S(6), S(7), end];
