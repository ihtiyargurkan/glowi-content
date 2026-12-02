import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: cool aqua (sweat / cooling)
const AQUA = '#86E0E8';
const AQUA_D = '#2F8FA0';
const TOX = '#B69CFF';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="sweatG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="0.45" stopColor="#D8F6F8" stopOpacity="0.75" />
        <stop offset="1" stopColor={AQUA_D} stopOpacity="0.55" />
      </radialGradient>
      <radialGradient id="aquaGlow">
        <stop offset="0" stopColor={AQUA} stopOpacity="0.45" />
        <stop offset="1" stopColor={AQUA} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="organG" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#F3A8A0" />
        <stop offset="0.6" stopColor="#B94F5C" />
        <stop offset="1" stopColor="#7A2B3E" />
      </radialGradient>
      <radialGradient id="bigDrop" cx="0.35" cy="0.28" r="0.75">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="0.35" stopColor="#CFF3F6" stopOpacity="0.55" />
        <stop offset="1" stopColor={AQUA_D} stopOpacity="0.45" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#aquaGlow)" opacity={0.3} />
    <Bokeh s={s} seed={seed} o={0.5} color={AQUA} />
  </g>
);

const Drop: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <g opacity={o}>
    <path d={`M${x} ${y - r * 1.5} C ${x + r * 0.7} ${y - r * 0.6}, ${x + r} ${y - r * 0.1}, ${x + r} ${y + r * 0.35} a ${r} ${r} 0 0 1 ${-2 * r} 0 c 0 ${-r * 0.45} ${r * 0.3} ${-r * 0.95} ${r} ${-r * 1.85} Z`} fill="url(#sweatG)" stroke="#FFFFFF" strokeOpacity={0.6} strokeWidth={1.5} />
    <ellipse cx={x - r * 0.35} cy={y} rx={r * 0.18} ry={r * 0.3} fill="#fff" opacity={0.85} />
  </g>
);

// sweat beads on a perspective skin plane
const BEADS = Array.from({length: 34}).map((_, i) => {
  const z = Math.pow(rand(i * 11 + 3), 0.7);
  return {x: 80 + rand(i * 17 + 5) * 920, y: 1220 + z * 640, r: 7 + z * 20, d: rand(i * 5)};
});
const Beads: React.FC<{s: number; k: number; dry?: number}> = ({s, k, dry = 0}) => (
  <g>
    {BEADS.map((b, i) => {
      const g = clamp(k * 1.5 - b.d * 0.5) * (1 - clamp(dry * 1.4 - b.d * 0.4));
      const slide = ((s * 0.2 + b.d) % 1) * 10 * g;
      return g > 0.02 ? <Drop key={i} x={b.x} y={b.y + slide} r={b.r * (0.4 + 0.6 * g)} o={g} /> : null;
    })}
  </g>
);
const Haze: React.FC<{s: number; k: number; top?: number}> = ({s, k, top = 1250}) => (
  <g opacity={k}>
    {Array.from({length: 9}).map((_, i) => {
      const ph = (s * 0.35 + rand(i * 3)) % 1;
      const x = 100 + i * 110 + Math.sin(s + i) * 20;
      const y = top - ph * 520;
      return <path key={i} d={`M${x} ${y} q 30 -40 0 -80 q -30 -40 0 -80`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.35 * Math.sin(ph * Math.PI)} filter="url(#blur4)" />;
    })}
  </g>
);

const Plane: React.FC<{s: number; beads: number; haze: number; dry?: number; scan?: number; film?: number; sheen?: number}> = ({s, beads, haze, dry = 0, scan = 0, film = 0, sheen = 0}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
    <Bokeh s={s} top={300} bottom={1150} seed={5} color={AQUA} o={0.6} />
    <g transform="translate(0 260)">
      <RealPlane s={s} seed={3} fx={{flush: 0.35 * (1 - dry), scan, film, filmSheen: sheen}} />
    </g>
    <Beads s={s} k={beads} dry={dry} />
    <Haze s={s} k={haze} />
  </g>
);

// =============== A: hook — sweat beads, steam: detox? ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tDetox = cue('detox');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const beads = 0.45 + 0.55 * ease(prog(s, 0, tDetox + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1300)}>
      <Plane s={s} beads={beads} haze={1} />
      <g transform={`translate(${W / 2} ${760 + 120 * ease(prog(s, 0, 2.4))})`}>
        <circle r={160} fill={AQUA} opacity={0.18} filter="url(#blur30)" />
        <Drop x={0} y={0} r={70} />
      </g>
      <Pill x={W / 2} y={1080} k={ease(prog(s, tDetox - 0.2, tDetox + 0.3))} text="DETOX?" color={AQUA} size={44} />
    </Svg>
  );
};

// =============== B: cooling system, not a trash chute ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tCool = cue('cooling');
  const tTrash = cue('trash');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const coolK = ease(prog(s, tCool - 0.3, tCool + 0.3));
  const tNot = cue('not', 1);
  const trashK = ease(prog(s, tNot - 0.4, tNot + 0.1));
  const cross = ease(prog(s, tTrash - 0.2, tTrash + 0.2));
  const sparkle = ease(prog(s, t0 - 0.3, t0 + 0.5)) * (1 - coolK);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={13} />
      {/* deep-clean sparkle droplet at the start */}
      <g opacity={sparkle} transform={`translate(${W / 2} 1050) scale(${1 + 0.1 * Math.sin(s * 2)})`}>
        {Array.from({length: 22}).map((_, i) => {
          const a = (i / 22) * Math.PI * 2;
          const rr = 230 + rand(i * 3) * 60;
          const r = 22 + rand(i * 7) * 26;
          return (
            <g key={i}>
              <circle cx={Math.cos(a) * rr} cy={Math.sin(a) * rr * 0.9 + 60} r={r} fill="rgba(255,255,255,0.18)" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} />
              <circle cx={Math.cos(a) * rr - r * 0.35} cy={Math.sin(a) * rr * 0.9 + 60 - r * 0.35} r={r * 0.2} fill="#fff" opacity={0.8} />
            </g>
          );
        })}
        <Drop x={0} y={0} r={170} />
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + s;
          return <path key={i} d="M0 -22 L 6 -6 L 22 0 L 6 6 L 0 22 L -6 6 L -22 0 L -6 -6 Z" fill="#FFFFFF" transform={`translate(${Math.cos(a) * 230} ${Math.sin(a) * 230}) scale(${0.6 + 0.4 * Math.sin(s * 4 + i)})`} />;
        })}
      </g>
      {/* cooling system */}
      <g transform={`translate(${W / 2} 830) scale(${1.15 + 0.2 * coolK})`} opacity={coolK * (1 - 0.45 * trashK)}>
        <circle r={250} fill={AQUA} opacity={0.18} filter="url(#blur30)" />
        <rect x={-260} y={-150} width={520} height={300} rx={40} fill="rgba(23,10,16,0.6)" stroke={AQUA} strokeWidth={4} />
        {Array.from({length: 4}).map((_, i) => (
          <Drop key={i} x={-150 + i * 100} y={40 - ((s * 60 + i * 30) % 90)} r={22} o={0.9} />
        ))}
        {[0, 1, 2, 3].map((i) => {
          const ph = (s * 0.6 + i * 0.25) % 1;
          return <path key={i} d={`M${-150 + i * 100} -60 q 18 -30 0 -60`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={(1 - ph) * 0.7} transform={`translate(0 ${-ph * 50})`} strokeLinecap="round" />;
        })}
        <text y={120} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={AQUA} letterSpacing={4}>
          COOLING SYSTEM
        </text>
      </g>
      {/* trash chute, crossed out */}
      <g transform={`translate(${W / 2} 1360) scale(${1.15 + 0.25 * trashK})`} opacity={trashK}>
        <rect x={-260} y={-130} width={520} height={260} rx={40} fill="rgba(23,10,16,0.6)" stroke="rgba(238,221,226,0.4)" strokeWidth={3} />
        <g transform="translate(0 -20)">
          <rect x={-60} y={-50} width={120} height={120} rx={14} fill="#8C7A82" />
          <rect x={-74} y={-70} width={148} height={22} rx={8} fill="#A8979E" />
          {[-30, 0, 30].map((x) => (
            <line key={x} x1={x} y1={-30} x2={x} y2={52} stroke="#6A5A62" strokeWidth={6} strokeLinecap="round" />
          ))}
        </g>
        <text y={100} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={4} opacity={0.8}>
          TRASH CHUTE
        </text>
        <g opacity={cross}>
          <line x1={-200} y1={-110} x2={200} y2={110} stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cross} />
          <line x1={200} y1={-110} x2={-200} y2={110} stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cross} />
        </g>
      </g>
      <Pill x={W / 2} y={560} k={sparkle} text="FEELS LIKE A DEEP CLEAN" color={C.blush} size={28} />
    </Svg>
  );
};

// =============== C: sweat glands — mostly water + salt, evaporation cools ===============
const GLANDS = [180, 420, 660, 900];
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tMil = cue('million');
  const tWater = cue('water', 2);
  const tEvap = cue('evaporates,');
  const tCool = cue('cool', 2);
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const pump = ease(prog(s, t0 + 0.3, tWater));
  const evap = ease(prog(s, tEvap - 0.3, tEvap + 0.5));
  const cool = ease(prog(s, tCool - 0.6, tCool + 0.6));
  const count = (2 + 2 * ease(prog(s, tMil - 0.8, tMil + 0.1))).toFixed(0);
  const top = 980;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} cy={1100} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={170} seed={7} flush={0.4 * (1 - cool)} />
        {GLANDS.map((gx, i) => {
          const gy = top + 520;
          return (
            <g key={i}>
              {/* duct */}
              <path d={`M${gx} ${gy - 40} C ${gx + 30} ${gy - 200}, ${gx - 30} ${top + 200}, ${gx} ${top}`} stroke="#F2E6EA" strokeWidth={14} fill="none" opacity={0.8} />
              <path d={`M${gx} ${gy - 40} C ${gx + 30} ${gy - 200}, ${gx - 30} ${top + 200}, ${gx} ${top}`} stroke={AQUA} strokeWidth={6} fill="none" strokeDasharray="12 18" strokeDashoffset={s * 60} opacity={pump} />
              {/* coiled gland */}
              <g transform={`translate(${gx} ${gy})`}>
                <circle r={70} fill={AQUA} opacity={0.15 + 0.2 * pump} filter="url(#blur12)" />
                {[0, 1, 2, 3].map((k) => (
                  <ellipse key={k} cx={(k % 2 ? 1 : -1) * 16} cy={-24 + k * 16} rx={44} ry={16} fill="none" stroke="#F2E6EA" strokeWidth={10} />
                ))}
              </g>
              {/* bead on the surface */}
              <Drop x={gx} y={top - 26 - 4 * Math.sin(s * 2 + i)} r={22 * pump * (1 - 0.6 * evap)} o={pump} />
              {evap > 0 &&
                [0, 1].map((k) => {
                  const ph = (s * 0.7 + k * 0.5 + i * 0.2) % 1;
                  return <path key={k} d={`M${gx - 10 + k * 20} ${top - 70 - ph * 160} q 16 -26 0 -52 q -16 -26 0 -52`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={evap * 0.7 * Math.sin(ph * Math.PI)} strokeLinecap="round" />;
                })}
            </g>
          );
        })}
        <Pill x={W / 2} y={top + 640} k={1} text="SWEAT GLANDS" color={C.blush} size={28} />
      </g>
      <Pill x={W / 2} y={600} k={ease(prog(s, tMil - 0.4, tMil + 0.2)) * (1 - ease(prog(s, tWater - 0.4, tWater)))} text={`2–${count} MILLION GLANDS`} color={AQUA} size={32} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tWater - 0.3, tWater + 0.3)) * (1 - evap)} text="WATER + SALT" color={AQUA} size={32} />
      {/* thermometer */}
      <g transform="translate(150 660)" opacity={evap}>
        <rect x={-22} y={-110} width={44} height={200} rx={22} fill="rgba(23,10,16,0.7)" stroke={C.blush} strokeWidth={3} />
        <rect x={-10} y={-90 + 120 * cool} width={20} height={170 - 120 * cool} rx={10} fill={cool > 0.5 ? AQUA : C.uvb} />
        <circle cy={100} r={34} fill={cool > 0.5 ? AQUA : C.uvb} />
      </g>
      <Pill x={W / 2} y={600} k={evap} text="EVAPORATION COOLS" color={AQUA} size={32} />
      <Cite text="Baker, Temperature, 2019 · review" k={inK} y={1720} />
    </Svg>
  );
};

// =============== D: liver + kidneys clear toxins, sweat only traces ===============
const Liver: React.FC<{k: number}> = ({k}) => (
  <g>
    <circle r={170} fill="#E0566A" opacity={0.25 * k} filter="url(#blur30)" />
    <path d="M-120 -30 C -120 -90, 40 -110, 120 -70 C 150 -50, 120 0, 60 30 C 0 60, -80 70, -110 40 C -130 20, -120 0, -120 -30 Z" fill="url(#organG)" stroke="#FFD0D0" strokeWidth={3} strokeOpacity={0.5} />
  </g>
);
const Kidney: React.FC<{x: number; flip?: boolean}> = ({x, flip}) => (
  <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
    <path d="M-30 -80 C 30 -100, 60 -40, 50 10 C 44 60, 10 100, -30 80 C -60 64, -50 30, -20 10 C 0 -4, 0 -30, -20 -40 C -50 -54, -60 -70, -30 -80 Z" fill="url(#organG)" stroke="#FFD0D0" strokeWidth={3} strokeOpacity={0.5} />
  </g>
);
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tLiver = cue('liver');
  const tKid = cue('kidneys.');
  const tTrace = cue('traces.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const lk = ease(prog(s, tLiver - 0.3, tLiver + 0.3));
  const kk = ease(prog(s, tKid - 0.4, tKid + 0.2));
  const tk = ease(prog(s, tTrace - 0.4, tTrace + 0.3));
  const vx = W / 2;
  const n = 30;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} />
      <g opacity={inK}>
        {/* blood vessel trunk */}
        <path d={`M${vx} 640 L ${vx} 1640`} stroke="#C8283C" strokeWidth={46} strokeLinecap="round" opacity={0.85} />
        {/* branches */}
        <path d={`M${vx} 860 C ${vx - 120} 860, 300 860, 300 900`} stroke="#C8283C" strokeWidth={36} fill="none" opacity={0.8} />
        <path d={`M${vx} 1220 C ${vx + 120} 1220, 790 1220, 790 1260`} stroke="#C8283C" strokeWidth={36} fill="none" opacity={0.8} />
        <path d={`M${vx} 1500 C ${vx - 80} 1520, 260 1540, 220 1560`} stroke="#C8283C" strokeWidth={8} fill="none" opacity={0.8} />
        {/* toxins flowing: most to liver / kidneys */}
        {Array.from({length: n}).map((_, i) => {
          const ph = (s * 0.25 + i / n) % 1;
          const dest = i % 15 === 0 ? 2 : i % 2;
          let x = vx;
          let y = 640 + ph * 1000;
          const by = dest === 0 ? 860 : dest === 1 ? 1220 : 1500;
          const bx = dest === 0 ? 300 : dest === 1 ? 790 : 220;
          const fy = 640 + ph * 1000;
          if (fy > by) {
            const q = clamp((fy - by) / 220);
            x = vx + (bx - vx) * q;
            y = by + 40 * q;
          }
          const op = fy > by + 220 ? 0 : 1;
          return <circle key={i} cx={x} cy={y} r={dest === 2 ? 7 : 11} fill={TOX} opacity={op * (dest === 2 ? tk : 1)} />;
        })}
        <g transform="translate(300 960) scale(1.35)" opacity={0.4 + 0.6 * lk}>
          <Liver k={lk} />
          <Label x={0} y={150} text="LIVER" size={30} />
        </g>
        <g transform="translate(790 1320) scale(1.35)" opacity={0.4 + 0.6 * kk}>
          <circle r={170} fill="#E0566A" opacity={0.25 * kk} filter="url(#blur30)" />
          <Kidney x={-60} />
          <Kidney x={60} flip />
          <Label x={0} y={150} text="KIDNEYS" size={30} />
        </g>
        <g transform="translate(200 1560)" opacity={tk}>
          <Drop x={0} y={0} r={26} />
          <g transform="translate(250 0)"><Pill x={0} y={0} k={1} text="SWEAT · TRACES" color={AQUA} size={26} /></g>
        </g>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tLiver - 0.3, tLiver + 0.3))} text="ORGANS DO THE CLEANING" color={C.blush} size={28} />
      <Cite text="Baker, Temperature, 2019 (review) · National Geographic, 2018" k={inK} y={1720} />
    </Svg>
  );
};

// =============== E: BPA — 84–97% leaves through urine within 7 h ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tRev = cue('review');
  const t97 = cue('97%');
  const tUr = cue('urine');
  const t7 = cue('7');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const emit = ease(prog(s, t0 - 0.3, tRev));
  const go = ease(prog(s, t97 - 0.8, tUr + 0.6));
  const badge = ease(prog(s, t97 - 0.4, t97 + 0.2));
  const hrs = Math.round(7 * ease(prog(s, t7 - 1.0, t7 + 0.05)));
  const fillK = go * 0.9;
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={43} />
      <g opacity={inK}>
        <rect x={-60} y={1420} width={W + 120} height={600} fill="url(#derm)" opacity={0.55} />
        <path d="M300 1060 C 380 1200, 520 1000, 600 1100 C 680 1200, 700 1180, 760 1100" stroke="#C8283C" strokeWidth={60} fill="none" opacity={0.55} strokeLinecap="round" />
        <path d="M300 1060 C 380 1200, 520 1000, 600 1100 C 680 1200, 700 1180, 760 1100" stroke="#FF6B7A" strokeWidth={8} fill="none" strokeDasharray="14 22" strokeDashoffset={-s * 90} opacity={0.8} strokeLinecap="round" />
        <path d="M520 1080 C 470 1250, 360 1350, 300 1440" stroke="#C8283C" strokeWidth={10} fill="none" opacity={0.6} />
        <Label x={600} y={1230} text="BLOOD" size={26} color="#FF8A96" />
        {/* plastic bottle */}
        <g transform="translate(240 900)">
          <rect x={-60} y={-150} width={120} height={300} rx={40} fill="rgba(220,240,255,0.22)" stroke="rgba(255,255,255,0.7)" strokeWidth={5} />
          <rect x={-30} y={-195} width={60} height={50} rx={10} fill="rgba(220,240,255,0.35)" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
          <rect x={-60} y={-40} width={120} height={70} fill={C.blush} opacity={0.8} />
          <text y={8} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.plum}>
            BPA
          </text>
        </g>
        {/* molecules: from bottle into body, then most to urine */}
        {Array.from({length: 40}).map((_, i) => {
          const k = clamp(emit * 1.6 - rand(i * 3) * 0.6);
          const toSweat = i < 2;
          const sx = 330 + rand(i * 7) * 140;
          const sy = 820 + rand(i * 11) * 180;
          const mx = 520 + rand(i * 5) * 160;
          const my = 900 + rand(i * 13) * 220;
          const tx = toSweat ? 300 + i * 40 : 760 + (rand(i * 17) - 0.5) * 150;
          const ty = toSweat ? 1520 : 1340 - (i % 10) * 20 * fillK;
          const x0 = sx + (mx - sx) * k;
          const y0 = sy + (my - sy) * k;
          const q = clamp(go * 1.3 - rand(i * 19) * 0.3);
          const x = x0 + (tx - x0) * q;
          const y = y0 + (ty - y0) * q;
          return (
            <g key={i} transform={`translate(${x} ${y + Math.sin(s * 3 + i) * 5})`} opacity={k}>
              <path d="M0 -12 L 10 -6 L 10 6 L 0 12 L -10 6 L -10 -6 Z" fill="none" stroke={TOX} strokeWidth={4} />
            </g>
          );
        })}
        {/* urine container */}
        <g transform="translate(760 1250)">
          <rect x={-140} y={-170} width={280} height={300} rx={36} fill="rgba(23,10,16,0.55)" stroke={C.blush} strokeWidth={3} />
          <clipPath id="urClip">
            <rect x={-136} y={-166} width={272} height={292} rx={32} />
          </clipPath>
          <g clipPath="url(#urClip)">
            <rect x={-140} y={130 - 290 * fillK} width={280} height={300} fill="#F2D27A" opacity={0.55} />
          </g>
          <Label x={0} y={180} text="URINE" size={26} />
        </g>
        <g transform="translate(300 1500)" opacity={go}>
          <Drop x={0} y={0} r={30} />
          <Pill x={0} y={90} k={1} text="SWEAT" color={AQUA} size={24} />
        </g>
      </g>
      {badge > 0 && (
        <g transform={`translate(${W / 2} 640) scale(${0.8 + 0.2 * badge})`} opacity={badge}>
          <rect x={-250} y={-64} width={500} height={118} rx={59} fill={C.blush} />
          <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={60} fill={C.plum}>
            84–97%
          </text>
        </g>
      )}
      <g transform="translate(760 960)" opacity={ease(prog(s, t7 - 1.2, t7 - 0.6))}>
        <circle r={58} fill="rgba(23,10,16,0.7)" stroke={AQUA} strokeWidth={4} />
        <circle r={58} fill="none" stroke={AQUA} strokeWidth={10} pathLength={70} strokeDasharray={`${hrs * 10} 70`} transform="rotate(-90)" />
        <text y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.white}>
          {hrs}h
        </text>
        <text y={-80} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={AQUA}>
          WITHIN 7 H
        </text>
      </g>
      <Cite text="Baker, Temperature, 2019 (review) · BPA cleared in urine within 5–7 h" k={inK} y={1720} />
    </Svg>
  );
};

// =============== F: sweat isn't dirty — moisturizers + germ-fighting peptides ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tMoist = cue('moisturizers');
  const tPep = cue('peptides.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const mk = ease(prog(s, t0 + 0.4, tMoist + 0.2));
  const pk = ease(prog(s, tPep - 0.4, tPep + 0.3));
  const stamp = ease(prog(s, t0 - 0.1, t0 + 0.35));
  const cx = W / 2;
  const cy = 1080;
  return (
    <Svg cam={camZoom(push, W / 2, 1080)}>
      <Bg s={s} seed={53} cy={1080} />
      <g transform="translate(0 520)" opacity={inK}>
        <RealPlane s={s} seed={8} />
      </g>
      <Bokeh s={s} seed={57} n={30} color={C.blush} o={0.6} />
      <g opacity={inK}>
        <ellipse cx={cx} cy={cy + 360} rx={300} ry={40} fill="#000" opacity={0.25} filter="url(#blur12)" />
        <path d={`M${cx} ${cy - 420} C ${cx + 200} ${cy - 180}, ${cx + 320} ${cy - 20}, ${cx + 320} ${cy + 80} a 320 300 0 0 1 -640 0 c 0 -100 120 -260 320 -500 Z`} fill="url(#bigDrop)" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={4} />
        <ellipse cx={cx - 160} cy={cy - 20} rx={36} ry={80} fill="#fff" opacity={0.6} transform={`rotate(20 ${cx - 160} ${cy - 20})`} />
        {/* moisturizers */}
        {Array.from({length: 10}).map((_, i) => {
          const x = cx - 200 + rand(i * 3) * 400 + Math.sin(s + i) * 10;
          const y = cy - 40 + rand(i * 7) * 300;
          return <path key={i} d="M0 -14 L 14 0 L 0 14 L -14 0 Z" fill={C.goldHot} transform={`translate(${x} ${y}) rotate(${s * 30 + i * 20}) scale(${mk})`} opacity={mk} />;
        })}
        {/* peptides as shields */}
        {Array.from({length: 6}).map((_, i) => {
          const a = (i / 6) * Math.PI * 2 + s * 0.3;
          const x = cx + Math.cos(a) * 150;
          const y = cy + 120 + Math.sin(a) * 110;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${pk})`} opacity={pk}>
              <path d="M0 -24 L 20 -16 L 18 6 C 16 18, 8 24, 0 28 C -8 24, -16 18, -18 6 L -20 -16 Z" fill={AQUA} stroke="#fff" strokeWidth={2} />
            </g>
          );
        })}
        {/* bacteria bouncing off */}
        {Array.from({length: 5}).map((_, i) => {
          const ph = (s * 0.5 + i * 0.2) % 1;
          const a = (i / 5) * Math.PI * 2 + 0.6;
          const r = 470 - 90 * Math.sin(ph * Math.PI) * pk;
          return <rect key={i} x={-22} y={-9} width={44} height={18} rx={9} fill="#9BCB6A" opacity={0.85 * pk} transform={`translate(${cx + Math.cos(a) * r} ${cy + 60 + Math.sin(a) * r * 0.8}) rotate(${a * 57})`} />;
        })}
      </g>
      <Pill x={290} y={1560} k={mk} text="MOISTURIZERS" color={C.goldHot} size={26} />
      <Pill x={770} y={1560} k={pk} text="GERM-FIGHTERS" color={AQUA} size={26} />
      {stamp > 0 && (
        <g transform={`translate(${W / 2} 600) rotate(-8) scale(${1.5 - 0.5 * stamp})`} opacity={stamp}>
          <rect x={-200} y={-56} width={400} height={112} rx={20} fill="rgba(23,10,16,0.5)" stroke={AQUA} strokeWidth={8} />
          <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={52} fill={AQUA} letterSpacing={6}>
            NOT DIRTY
          </text>
        </g>
      )}
      <Cite text="Baker, Temperature, 2019 · lactate, urea, dermcidin" k={mk} y={1720} />
    </Svg>
  );
};

// =============== G: sweat trapped under tight clothes / makeup -> breakouts ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSits = cue('sits');
  const tTrap = cue('Trapped');
  const tBreak = cue('breakouts.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const pool = ease(prog(s, t0 - 0.3, t0 + 0.5));
  const cloth = ease(prog(s, tTrap - 0.5, tTrap + 0.3));
  const brk = ease(prog(s, tBreak - 0.6, tBreak + 0.5));
  const top = 1000;
  const fol = [220, 540, 860];
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={63} cy={1100} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={170} seed={11} follicles={fol} flush={0.5 * brk} />
        {/* pooled sweat film */}
        <rect x={-60} y={top - 34 * pool} width={W + 120} height={34 * pool + 6} fill={AQUA} opacity={0.45} />
        {Array.from({length: 12}).map((_, i) => (
          <Drop key={i} x={60 + i * 88} y={top - 30} r={16 * pool} o={pool * 0.9} />
        ))}
        {/* tight fabric pressing down */}
        <g transform={`translate(0 ${top - 40 - 260 * (1 - cloth)})`} opacity={cloth}>
          <rect x={-60} y={-60} width={W + 120} height={70} fill="#5C4A73" />
          {Array.from({length: 40}).map((_, i) => (
            <line key={i} x1={-60 + i * 30} y1={-60} x2={-30 + i * 30} y2={10} stroke="#7D6A96" strokeWidth={6} />
          ))}
          <rect x={-60} y={-60} width={W + 120} height={10} fill="#8E7BA8" />
          {[200, 540, 880].map((x, i) => (
            <path key={i} d={`M${x} -150 l 0 70 m -22 -24 l 22 24 l 22 -24`} stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.8} />
          ))}
        </g>
        {/* clogged, inflamed pores */}
        {fol.map((x, i) => (
          <g key={i} opacity={brk}>
            <circle cx={x} cy={top + 60} r={60 + 10 * Math.sin(s * 3 + i)} fill="#FF4F5E" opacity={0.3} filter="url(#blur12)" />
            <ellipse cx={x} cy={top - 6} rx={46 * brk} ry={26 * brk} fill="#E9707E" />
            <ellipse cx={x - 10} cy={top - 14} rx={12 * brk} ry={7 * brk} fill="#FFD6D6" opacity={0.8} />
          </g>
        ))}
      </g>
      <Pill x={W / 2} y={560} k={(cloth < 0.5 ? 1 : 0) * pool} text="SWEAT LEFT SITTING" color={AQUA} size={30} />
      <Pill x={W / 2} y={560} k={(cloth >= 0.5 && brk < 0.5 ? 1 : 0)} text="TIGHT CLOTHES · MAKEUP" color={C.blush} size={30} />
      <Pill x={W / 2} y={560} k={brk >= 0.5 ? 1 : 0} text="CLOGGED → BREAKOUTS" color={C.uvb} size={30} />
      <Cite text="American Academy of Dermatology, 2020 · workout acne tips" k={brk} y={1720} />
    </Svg>
  );
};

// =============== H: the fix ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tLuke = cue('lukewarm');
  const tCl = cue('cleanser.');
  const tChange = cue('change');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const base = 0.6 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={AQUA} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} fx={{film: 0.6 * k(tCl), filmSheen: prog(s, tCl, tCl + 3)}} />
      </g>
      <Tile x={W / 2} y={720} k={k(tLuke)} base={base} label="LUKEWARM RINSE">
        <g>
          <Drop x={-18} y={6} r={30} />
          <rect x={30} y={-46} width={18} height={84} rx={9} fill="rgba(255,255,255,0.3)" stroke="#fff" strokeWidth={2} />
          <rect x={34} y={-6} width={10} height={40} rx={5} fill={C.gold} />
        </g>
      </Tile>
      <Tile x={300} y={1080} k={k(tCl)} base={base} label="GENTLE CLEANSER">
        <g>
          <rect x={-30} y={-20} width={60} height={80} rx={14} fill="#FBF3EA" />
          <rect x={-8} y={-46} width={16} height={28} fill="#E8C27A" />
          <rect x={-8} y={-52} width={40} height={10} rx={4} fill="#E8C27A" />
          <circle cx={-46} cy={-30} r={12} fill="#fff" opacity={0.8} />
          <circle cx={-62} cy={-6} r={8} fill="#fff" opacity={0.6} />
        </g>
      </Tile>
      <Tile x={780} y={1080} k={k(tChange)} base={base} label="CHANGE CLOTHES">
        <path d="M-30 -48 L -60 -36 L -76 -6 L -52 6 L -44 -8 L -44 52 L 44 52 L 44 -8 L 52 6 L 76 -6 L 60 -36 L 30 -48 C 20 -34, -20 -34, -30 -48 Z" fill={AQUA} stroke="#fff" strokeWidth={2} />
      </Tile>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 + 0.1, t0 + 0.6))} text="AFTER A WORKOUT" color={AQUA} size={32} />
      <Cite text="American Academy of Dermatology, 2020" k={k(tLuke)} y={1330} />
    </Svg>
  );
};

// =============== I: loop (sweat beads dry, skin calm) + scan + Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tCools = cue('cools');
  const tClean = cue('clean', 8);
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const dry = ease(prog(s, tCools - 0.2, tClean + 0.6));
  const scan = prog(s, tClean, tGlowi - 0.1);
  const mesh = ease(prog(s, tClean - 0.2, tClean + 0.6)) * (1 - cardK);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1300)}>
        <g opacity={fade}>
          <Plane s={s} beads={1} haze={1 - dry * 0.6} dry={dry} scan={scan} />
          <g transform={`translate(${W / 2} ${880 - 80 * dry}) scale(${1 - 0.7 * dry})`} opacity={1 - dry * 0.8}>
            <circle r={160} fill={AQUA} opacity={0.18} filter="url(#blur30)" />
            <Drop x={0} y={0} r={70} />
          </g>
          <ScanMesh k={mesh} scan={scan} top={1180} />
          {(() => {
            const ok = ease(prog(s, tClean - 0.4, tClean + 0.3)) * (1 - cardK);
            return (
              <g opacity={ok}>
                <g transform="translate(330 860) scale(0.9)">
                  <Liver k={ok} />
                </g>
                <g transform="translate(760 860)">
                  <circle r={150} fill="#E0566A" opacity={0.25 * ok} filter="url(#blur30)" />
                  <Kidney x={-55} />
                  <Kidney x={55} flip />
                </g>
                {Array.from({length: 10}).map((_, i) => {
                  const ph = (s * 0.5 + i / 10) % 1;
                  const tx = i % 2 ? 330 : 760;
                  return <circle key={i} cx={W / 2 + (tx - W / 2) * ph} cy={1100 - 220 * ph} r={9} fill={TOX} opacity={1 - ph} />;
                })}
              </g>
            );
          })()}
          <Pill x={W / 2} y={1080} k={ease(prog(s, tCools - 0.3, tCools + 0.3)) * (1 - ease(prog(s, tClean - 0.3, tClean)))} text="SWEAT COOLS" color={AQUA} size={36} />
          <Pill x={W / 2} y={1080} k={ease(prog(s, tClean - 0.3, tClean + 0.3)) * (1 - cardK)} text="ORGANS CLEAN" color={C.blush} size={36} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), S(8), end];
