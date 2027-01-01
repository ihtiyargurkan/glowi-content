import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {Sun, Beam, wavePath} from './parts';
import {camZoom, Pill, Tile, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Face, Snow, mix} from './kit';

// topic accent: ice blue; UV stays lilac (as in the UVA reel)
const ICE = '#A9D9F5';
const UV = C.uva;
const SvgS: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={ICE} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

const SnowDefs = () => (
  <defs>
    <linearGradient id="snowG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F7F4FA" />
      <stop offset="0.5" stopColor="#E3DCEB" />
      <stop offset="1" stopColor="#B9AECB" />
    </linearGradient>
    <linearGradient id="mtnG" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F3EEF6" />
      <stop offset="0.35" stopColor="#C9B8CE" />
      <stop offset="1" stopColor="#6E4A5C" />
    </linearGradient>
    <linearGradient id="mtnFar" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#D8C8DA" />
      <stop offset="1" stopColor="#4B2E39" />
    </linearGradient>
    <linearGradient id="skyS" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.plumInk} />
      <stop offset="0.6" stopColor="#3A2136" />
      <stop offset="1" stopColor="#6A4A62" />
    </linearGradient>
    <linearGradient id="thermoG" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stopColor="#7FC3EE" />
      <stop offset="1" stopColor="#E6F5FF" />
    </linearGradient>
    <linearGradient id="gogG" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFE3A8" />
      <stop offset="0.5" stopColor="#E89AC8" />
      <stop offset="1" stopColor="#7A8FE0" />
    </linearGradient>
  </defs>
);

// snow sparkle glints
const Glints: React.FC<{s: number; y0: number; y1: number; n?: number; k?: number; seed?: number}> = ({s, y0, y1, n = 26, k = 1, seed = 1}) => (
  <g opacity={k}>
    {Array.from({length: n}).map((_, i) => {
      const x = rand(i * 3 + seed) * W;
      const y = y0 + rand(i * 5 + seed) * (y1 - y0);
      const tw = Math.max(0, Math.sin(s * (1.5 + rand(i) * 2) + i * 1.7));
      const r = (6 + rand(i * 7) * 10) * tw;
      return (
        <g key={i} opacity={tw}>
          <path d={`M${x - r * 2} ${y} L ${x + r * 2} ${y} M${x} ${y - r * 2} L ${x} ${y + r * 2}`} stroke="#fff" strokeWidth={2.5} strokeLinecap="round" />
          <circle cx={x} cy={y} r={r * 0.5} fill="#fff" />
        </g>
      );
    })}
  </g>
);

// mountains + snowfield; ground starts at gy
const Slope: React.FC<{s: number; gy?: number; sunX?: number; sunY?: number; sun?: number}> = ({s, gy = 1420, sunX = 250, sunY = 600, sun = 1}) => (
  <g>
    <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#skyS)" />
    <Sun x={sunX} y={sunY} s={s} k={sun} />
    <CapShade />
    <path d={`M-300 ${gy} L -60 ${gy - 360} L 160 ${gy - 200} L 420 ${gy - 520} L 700 ${gy - 240} L 900 ${gy - 430} L 1400 ${gy - 60} L 1400 ${gy} Z`} fill="url(#mtnFar)" opacity={0.75} />
    <path d={`M-300 ${gy + 40} L 80 ${gy - 240} L 300 ${gy - 110} L 620 ${gy - 380} L 980 ${gy - 130} L 1400 ${gy - 280} L 1400 ${gy + 40} Z`} fill="url(#mtnG)" />
    <path d={`M540 ${gy - 310} L 620 ${gy - 380} L 700 ${gy - 310} L 660 ${gy - 290} L 620 ${gy - 320} L 580 ${gy - 292} Z`} fill="#FFFFFF" opacity={0.9} />
    <rect x={-300} y={gy} width={W + 600} height={H} fill="url(#snowG)" />
    <ellipse cx={sunX + 300} cy={gy + 160} rx={520} ry={90} fill="#FFFFFF" opacity={0.55 * sun} filter="url(#blur30)" />
    <Glints s={s} y0={gy + 30} y1={H + 100} n={30} k={0.8 * sun} />
  </g>
);

// thermometer
const Thermo: React.FC<{x: number; y: number; t: number; k: number; sc?: number}> = ({x, y, t, k, sc = 1}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={k}>
      <rect x={-46} y={-260} width={92} height={330} rx={46} fill="rgba(23,10,16,0.72)" stroke="rgba(238,221,226,0.7)" strokeWidth={4} />
      <rect x={-20} y={-230 + 240 * (1 - t)} width={40} height={240 * t + 10} rx={20} fill="url(#thermoG)" />
      <circle cx={0} cy={60} r={52} fill="#7FC3EE" stroke="rgba(238,221,226,0.7)" strokeWidth={4} />
      {Array.from({length: 7}).map((_, i) => (
        <line key={i} x1={26} y1={-220 + i * 36} x2={40} y2={-220 + i * 36} stroke={C.blush} strokeWidth={3} opacity={0.6} />
      ))}
    </g>
  ) : null;

// UV meter dial 0..11
const UVDial: React.FC<{x: number; y: number; v: number; k: number; sc?: number; label?: string; mark3?: number; num?: boolean; numK?: number}> = ({x, y, v, k, sc = 1, label = 'UV INDEX', mark3 = 0, num = true, numK = 1}) => {
  if (k < 0.01) return null;
  const ang = (u: number) => Math.PI * (1 - u / 11);
  const R = 200;
  const arc = (u0: number, u1: number) => {
    const a0 = ang(u0);
    const a1 = ang(u1);
    return `M${R * Math.cos(a0)} ${-R * Math.sin(a0)} A ${R} ${R} 0 0 1 ${R * Math.cos(a1)} ${-R * Math.sin(a1)}`;
  };
  const cols = ['#8FD19E', '#F2C879', '#FF9A6A', '#FF7468'];
  const seg = [0, 3, 6, 8, 11];
  const a = ang(v);
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={k}>
      <circle r={260} fill="rgba(23,10,16,0.6)" />
      {cols.map((c, i) => (
        <path key={i} d={arc(seg[i], seg[i + 1])} stroke={c} strokeWidth={34} fill="none" opacity={0.9} />
      ))}
      {mark3 > 0.01 && (
        <g opacity={mark3}>
          <line x1={(R - 50) * Math.cos(ang(3))} y1={-(R - 50) * Math.sin(ang(3))} x2={(R + 50) * Math.cos(ang(3))} y2={-(R + 50) * Math.sin(ang(3))} stroke={C.white} strokeWidth={8} strokeLinecap="round" />
          <text x={(R + 86) * Math.cos(ang(3))} y={-(R + 86) * Math.sin(ang(3)) + 12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.white}>
            3
          </text>
        </g>
      )}
      {[0, 3, 6, 8, 11].map((u) => (
        <text key={u} x={(R + 58) * Math.cos(ang(u))} y={-(R + 58) * Math.sin(ang(u)) + 12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} opacity={u === 3 && mark3 > 0.01 ? 0 : 0.8}>
          {u === 11 ? '11+' : u}
        </text>
      ))}
      <line x1={0} y1={0} x2={(R - 30) * Math.cos(a)} y2={-(R - 30) * Math.sin(a)} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
      <circle r={22} fill={C.white} />
      {num && (
        <text y={96} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={84} fill={C.white} opacity={numK}>
          {Math.round(v)}
        </text>
      )}
      <text y={num ? 146 : 110} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={4}>
        {label}
      </text>
    </g>
  );
};

const FACE = {x: 540, y: 1040, sc: 0.78};
// keeps the caption band (y 230-420) on a dark background
const CapShade = () => (
  <g>
    <defs>
      <linearGradient id="capSh" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={C.plumInk} stopOpacity="0.95" />
        <stop offset="0.75" stopColor={C.plumInk} stopOpacity="0.8" />
        <stop offset="1" stopColor={C.plumInk} stopOpacity="0" />
      </linearGradient>
    </defs>
    <rect x={-300} y={-300} width={W + 600} height={840} fill="url(#capSh)" />
  </g>
);
// UV beams from the sun (top left) landing on cheeks + nose
const FaceBeams: React.FC<{s: number; k: number; hit: number}> = ({s, k, hit}) => {
  const tg = [
    [FACE.x - 142 * FACE.sc, FACE.y + 98 * FACE.sc],
    [FACE.x, FACE.y + 112 * FACE.sc],
    [FACE.x + 142 * FACE.sc, FACE.y + 98 * FACE.sc],
  ];
  return (
    <g>
      {tg.map(([x, y], i) => (
        <g key={i}>
          <Beam d={wavePath(250 + i * 30, 800, x, y, 12, 64, s * 7 + i, k)} color={UV} o={0.9} w={7} />
          <g opacity={clamp(k * 3 - 2) * hit}>
            <circle cx={x} cy={y} r={46} fill={UV} opacity={0.3 + 0.15 * Math.sin(s * 6 + i)} filter="url(#blur12)" />
            <circle cx={x} cy={y} r={12} fill="#fff" opacity={0.75} />
          </g>
        </g>
      ))}
    </g>
  );
};

// =============== A: hook — freezing ski day, face burns ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSun = cue('sunburned');
  const tFr = cue('freezing');
  const push = 1.0 + 0.07 * ease(prog(s, 0, 3.6));
  const burn = ease(prog(s, tSun - 0.2, tSun + 0.9));
  const beams = ease(prog(s, -0.2, 0.6));
  const th = ease(prog(s, tFr - 0.3, tFr + 0.3));
  return (
    <SvgS cam={camZoom(push, 540, 1150)}>
      <SnowDefs />
      <Slope s={s} gy={1500} sunX={200} sunY={720} />
      <Face id="fa" s={s} x={FACE.x} y={FACE.y} sc={FACE.sc} hat={1} scarf={0} cheeks={0.25 + 0.75 * burn} nose={0.2 + 0.8 * burn} accent={ICE} />
      <FaceBeams s={s} k={beams} hit={0.4 + 0.6 * burn} />
      <Snow s={s} n={55} k={0.9} wind={40} seed={3} />
      <Thermo x={880} y={1520} t={0.18} k={th} sc={0.9} />
      <Chip x={880} y={1700} k={th} text="−8 °C" color={ICE} size={34} />
    </SvgS>
  );
};

// =============== B: cold doesn't block UV; you feel heat, not UV ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tBl = cue('block');
  const tHeat = cue('heat,');
  const tCant = cue("can't");
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const beam = ease(prog(s, t0 - 0.1, tBl + 0.2));
  const split = ease(prog(s, tHeat - 0.45, tHeat + 0.1));
  const cant = ease(prog(s, tCant - 0.35, tCant + 0.15));
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <SnowDefs />
      <Bg s={s} seed={21} cy={1050} glow={0.35} bokeh={ICE} />
      <g opacity={inK * (1 - 0.92 * split)}>
        <rect x={-100} y={800} width={W + 200} height={520} fill={ICE} opacity={0.14} />
        <rect x={-100} y={800} width={W + 200} height={520} fill="none" stroke={ICE} strokeWidth={4} strokeDasharray="18 14" opacity={0.6} />
        <text x={70} y={860} fontFamily="Poppins" fontWeight={700} fontSize={30} fill={ICE} letterSpacing={4}>
          FREEZING AIR
        </text>
        <Sun x={540} y={690} s={s} k={0.9} />
        <CapShade />
        {[-1, 0, 1].map((m) => (
          <Beam key={m} d={wavePath(540 + m * 60, 770, 540 + m * 260, 1620, 16, 80, s * 7 + m, beam)} color={UV} o={1} w={8} />
        ))}
        <g transform="translate(540 1640)" opacity={beam}>
          <circle r={70} fill={UV} opacity={0.35} filter="url(#blur12)" />
          <circle r={34} fill={UV} opacity={0.8} />
        </g>
        <Snow s={s} n={40} k={0.8} wind={30} seed={5} />
      </g>
      {split > 0.01 && (
        <g opacity={split}>
          <Tile x={290} y={1100} k={1 - 0.4 * cant} base={0.75} label="HEAT: YOU FEEL IT" sc={1.25}>
            <g stroke={C.cortisol} strokeWidth={9} fill="none" strokeLinecap="round">
              {[-34, 0, 34].map((dx, i) => (
                <path key={i} d={`M${dx} 50 q -18 -24 0 -48 q 18 -24 0 -48`} transform={`translate(0 ${-((s * 30 + i * 12) % 14)})`} />
              ))}
            </g>
          </Tile>
          <Tile x={790} y={1100} k={Math.max(0.6, cant)} base={0.6} label="UV: YOU DON'T" sc={1.25}>
            <path d={wavePath(-60, -50, 60, 50, 10, 40, s * 7)} stroke={UV} strokeWidth={9} fill="none" strokeLinecap="round" />
          </Tile>
          {cant > 0.01 && (
            <g transform="translate(790 1100) scale(1.25)" opacity={cant}>
              <circle r={122} fill="none" stroke={C.uvb} strokeWidth={8} strokeDasharray={`${766 * cant} 766`} transform="rotate(-90)" />
              <path d="M-86 86 L 86 -86" stroke={C.uvb} strokeWidth={8} strokeLinecap="round" />
            </g>
          )}
          <Snow s={s} n={30} k={0.6} wind={30} seed={9} />
        </g>
      )}
      <Chip x={540} y={600} k={at(s, tBl, 0.5, 0.2) * (1 - split)} text="COLD DOESN'T BLOCK UV" color={C.white} size={32} />
      <Chip x={540} y={600} k={split * (1 - cant)} text="YOU FEEL HEAT" color={C.cortisol} size={34} />
      <Chip x={540} y={600} k={cant} text="YOU CAN'T FEEL UV" color={UV} size={34} />
    </SvgS>
  );
};

// =============== C: snow = mirror, UV bounces up under chin, nose, eyes ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tMi = cue('mirror.');
  const tBo = cue('bounces');
  const tCh = cue('chin,');
  const tNo = cue('nose');
  const tEy = cue('eyes.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const down = ease(prog(s, t0 - 0.1, tMi + 0.1));
  const mir = ease(prog(s, tMi - 0.3, tMi + 0.4));
  const fx = 660;
  const fy = 930;
  const sc = 0.6;
  const targets = [
    {t: tCh, x: fx, y: fy + 384 * sc + 10, label: 'CHIN'},
    {t: tNo, x: fx, y: fy + 128 * sc, label: 'NOSE'},
    {t: tEy, x: fx - 100 * sc, y: fy + 6, label: 'EYES'},
  ];
  const gy = 1440;
  return (
    <SvgS cam={camZoom(push, 540, 1150)}>
      <SnowDefs />
      <Slope s={s} gy={gy} sunX={170} sunY={720} />
      <g opacity={mir}>
        <rect x={-300} y={gy} width={W + 600} height={H - gy + 300} fill="#FFFFFF" opacity={0.28} />
        {Array.from({length: 7}).map((_, i) => {
          const x = ((i * 220 + s * 90) % 1500) - 200;
          return <path key={i} d={`M${x} ${gy + 30} L ${x + 160} ${gy + 30} L ${x + 60} ${H + 100} L ${x - 100} ${H + 100} Z`} fill="#FFFFFF" opacity={0.18} />;
        })}
      </g>
      <g opacity={mir}>
        <ellipse cx={280} cy={1640} rx={200} ry={60} fill={C.goldHot} opacity={0.55} filter="url(#blur12)" />
        <ellipse cx={280} cy={1640} rx={90} ry={26} fill="#FFF6DC" opacity={0.9} />
        <text x={330} y={1560} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={C.plum} letterSpacing={3}>SUN IN THE SNOW</text>
      </g>
      <Face id="fc" s={s} x={fx} y={fy} sc={sc} hat={1} scarf={0} cheeks={0.3} accent={ICE} />
      <Beam d={wavePath(220, 800, 380, 1600, 14, 70, s * 7, down)} color={UV} o={1} w={8} />
      {targets.map((g, i) => {
        const k = ease(prog(s, Math.min(g.t, tBo + 0.3 * i) - 0.3, g.t + 0.1));
        const d = wavePath(380 + i * 30, 1600, g.x, g.y, 12, 60, s * 7 + i, k);
        const hit = ease(prog(s, g.t - 0.05, g.t + 0.35));
        return (
          <g key={i}>
            <Beam d={d} color={UV} o={0.95} w={7} />
            <g opacity={hit}>
              <circle cx={g.x} cy={g.y} r={60} fill={UV} opacity={0.35} filter="url(#blur12)" />
              <circle cx={g.x} cy={g.y} r={22} fill="#fff" opacity={0.7} />
            </g>
            <Chip x={i === 2 ? g.x - 300 : g.x + 250} y={g.y + (i === 0 ? 60 : 0)} k={hit} text={g.label} color={UV} size={30} />
          </g>
        );
      })}
      <g opacity={mir} transform="translate(380 1600)">
        <ellipse rx={120 + 20 * Math.sin(s * 5)} ry={30} fill="#fff" opacity={0.7} filter="url(#blur12)" />
      </g>
      <Chip x={540} y={600} k={at(s, tMi, 0.4, 0.3) * (1 - at(s, tBo, 0.2, 0.3))} text="SNOW = A MIRROR" color={C.white} size={34} />
      <Chip x={540} y={600} k={at(s, tBo, 0.2, 0.3)} text="UV BOUNCES BACK UP" color={UV} size={32} />
    </SvgS>
  );
};

// =============== D: up the mountain, thinner air filters less ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tTh = cue('thinner.');
  const tFi = cue('filtered');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const climb = ease(prog(s, t0, tTh + 0.2));
  const thin = ease(prog(s, tTh - 0.4, tTh + 0.4));
  const filt = ease(prog(s, tFi - 0.4, tFi + 0.5));
  const peakX = 700;
  const peakY = 820;
  const baseY = 1640;
  const skierY = mix(1560, peakY + 20, climb);
  const skierX = mix(250, peakX - 10, climb);
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <SnowDefs />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill="url(#skyS)" />
      <Sun x={880} y={700} s={s} k={0.8} />
      <CapShade />
      {Array.from({length: 8}).map((_, i) => {
        const y = 1700 - i * 110;
        const dens = 1 - i / 8;
        return <rect key={i} x={-200} y={y - 50} width={W + 400} height={70} rx={35} fill={ICE} opacity={(0.05 + 0.16 * dens) * inK * (1 - 0.6 * thin * (i > 4 ? 1 : 0))} />;
      })}
      <path d={`M-200 ${baseY} L 200 1180 L 380 1300 L ${peakX} ${peakY} L 1000 1250 L 1300 ${baseY} Z`} fill="url(#mtnG)" />
      <path d={`M${peakX - 90} ${peakY + 110} L ${peakX} ${peakY} L ${peakX + 100} ${peakY + 120} L ${peakX + 40} ${peakY + 100} L ${peakX} ${peakY + 130} L ${peakX - 40} ${peakY + 96} Z`} fill="#fff" />
      <rect x={-200} y={baseY} width={W + 400} height={400} fill="url(#snowG)" />
      <Beam d={wavePath(860, 760, 220, 1600, 12, 70, s * 7, 1)} color={UV} o={inK * mix(0.85, 0.22, filt)} w={mix(8, 4, filt)} />
      <Beam d={wavePath(860, 760, peakX + 10, peakY - 10, 12, 70, s * 7 + 1, 1)} color={UV} o={inK * (0.5 + 0.5 * thin)} w={mix(6, 11, thin)} />
      <g transform={`translate(${skierX} ${skierY})`} opacity={inK}>
        <circle r={40} fill={C.plum} stroke={C.white} strokeWidth={5} />
        <circle cy={-6} r={12} fill={C.white} />
        <path d="M-14 22 L 0 4 L 14 22" stroke={C.white} strokeWidth={6} fill="none" strokeLinecap="round" />
      </g>
      <g transform="translate(90 0)" opacity={inK}>
        <rect x={-14} y={800} width={28} height={860} rx={14} fill="rgba(23,10,16,0.6)" stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        <rect x={-10} y={mix(1650, 810, climb)} width={20} height={mix(0, 840, climb)} rx={10} fill={ICE} />
        <text x={40} y={mix(1660, 830, climb)} fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.white}>
          ALTITUDE
        </text>
      </g>
      <Chip x={540} y={600} k={at(s, tTh, 0.5, 0.2) * (1 - filt)} text="THINNER AIR" color={ICE} size={34} />
      <Chip x={540} y={600} k={filt} text="LESS UV FILTERED OUT" color={UV} size={32} />
    </SvgS>
  );
};

// =============== E: hit twice — sky + snow ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tTw = cue('twice.');
  const tSky = cue('sky,');
  const tBe = cue('below.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(5)));
  const k1 = ease(prog(s, tSky - 0.7, tSky + 0.1));
  const k2 = ease(prog(s, tBe - 0.7, tBe + 0.1));
  const fx = 540;
  const fy = 980;
  const sc = 0.62;
  const burn = 0.25 + 0.35 * k1 + 0.4 * k2;
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <SnowDefs />
      <Slope s={s} gy={1450} sunX={860} sunY={720} />
      <Face id="fe" s={s} x={fx} y={fy} sc={sc} hat={1} cheeks={burn} nose={burn * 0.9} accent={ICE} />
      {[-1, 1].map((m) => (
        <Beam key={m} d={wavePath(fx + m * 140, 470, fx + m * 90, fy - 40, 12, 70, s * 7 + m, k1)} color={UV} o={1} w={8} />
      ))}
      {[-1, 1].map((m) => (
        <Beam key={m} d={wavePath(fx + m * 330, 1700, fx + m * 60, fy + 230, 12, 60, s * 7 + m, k2)} color={UV} o={1} w={8} />
      ))}
      <Pill x={230} y={760} k={k1} text="1 · SKY" color={C.white} size={34} />
      <Pill x={230} y={1460} k={k2} text="2 · SNOW" color={UV} size={34} />
      <Chip x={540} y={600} k={at(s, tTw, 0.5, 0.2) * (1 - k1)} text="HIT TWICE" color={C.white} size={36} />
    </SvgS>
  );
};

// =============== F: the study — 32 ski areas, 57% reflected, UV up to 10 ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t32 = cue('32');
  const tAv = cue('average,');
  const t57 = cue('57%');
  const tDi = cue('Direct', 5, 1);
  const t10 = cue('10.', 5);
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const pins = Math.round(32 * easeOut(prog(s, t32 - 0.2, t32 + 0.9)));
  const mapK = 1 - ease(prog(s, tAv - 0.3, tAv + 0.3));
  const barsK = ease(prog(s, tAv - 0.2, tAv + 0.4)) * (1 - ease(prog(s, tDi - 0.3, tDi + 0.2)));
  const b57 = easeOut(prog(s, t57 - 0.15, t57 + 0.5));
  const dialK = ease(prog(s, tDi - 0.2, tDi + 0.3));
  const v = 10 * easeOut(prog(s, tDi, t10 + 0.05));
  const base = 1460;
  const hMax = 640;
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <SnowDefs />
      <Bg s={s} seed={51} cy={1050} glow={0.4} bokeh={ICE} />
      {mapK > 0.01 && (
        <g opacity={mapK * inK}>
          <path d="M-100 1500 L 160 1060 L 300 1200 L 520 860 L 760 1180 L 900 1020 L 1200 1500 Z" fill="url(#mtnG)" opacity={0.9} />
          <rect x={-100} y={1500} width={1300} height={300} fill="url(#snowG)" opacity={0.85} />
          {Array.from({length: 32}).map((_, i) => {
            const x = 100 + rand(i * 3 + 2) * 880;
            const y = 1120 + rand(i * 7 + 5) * 520;
            const k = i < pins ? 1 : 0;
            return (
              <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
                <path d="M0 0 C -22 -30 -22 -56 0 -60 C 22 -56 22 -30 0 0 Z" fill={UV} stroke="#fff" strokeWidth={3} />
                <circle cy={-40} r={8} fill="#fff" />
              </g>
            );
          })}
          <text x={540} y={800} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={120} fill={C.white}>
            {pins}
          </text>
          <text x={540} y={856} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.blush} letterSpacing={4}>
            SKI AREAS
          </text>
        </g>
      )}
      {barsK > 0.01 && (
        <g opacity={barsK}>
          {[
            {x: 330, v: 1, k: 1, label: 'DIRECT SUN', col: C.goldHot, val: '100%'},
            {x: 750, v: 0.57, k: b57, label: 'OFF THE SNOW', col: UV, val: '57%'},
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x - 120} y={base - hMax} width={240} height={hMax} rx={24} fill="rgba(238,221,226,0.08)" stroke="rgba(238,221,226,0.3)" strokeWidth={3} />
              <rect x={b.x - 120} y={base - hMax * b.v * b.k} width={240} height={hMax * b.v * b.k} rx={24} fill={b.col} />
              <text x={b.x} y={base - hMax * b.v * b.k - 30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={64} fill={C.white} opacity={clamp(b.k * 2 - 0.6)}>
                {b.val}
              </text>
              <text x={b.x} y={base + 60} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={2}>
                {b.label}
              </text>
            </g>
          ))}
          <text x={540} y={base + 120} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={3}>
            AVERAGE UV READING
          </text>
        </g>
      )}
      <UVDial x={540} y={1250} v={v} k={dialK} sc={1.3} label="DIRECT UV, MAX" numK={at(s, t10, 0.1, 0.2)} />
      <Chip x={540} y={600} k={inK * mapK} text="UV MEASURED ON THE SLOPES" color={C.white} size={30} />
      <Chip x={540} y={600} k={barsK} text="UV OFF THE SNOW" color={UV} size={34} />
      <Chip x={540} y={600} k={dialK * (1 - at(s, t10, 0.1, 0.2))} text="DIRECT UV, PEAK" color={C.goldHot} size={32} />
      <Chip x={540} y={600} k={at(s, t10, 0.1, 0.2)} text="DIRECT UV PEAKED AT 10" color={C.goldHot} size={32} />
      <CiteB text="Andersen et al., Arch Dermatol, 2010 · 32 ski areas" k={inK} y={1700} />
    </SvgS>
  );
};

// =============== G: the fix — protect from UV 3 ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const t3 = cue('3.');
  const tSpf = cue('50+');
  const tChin = cue('chin.');
  const tLip = cue('lip');
  const tGog = cue('goggles,');
  const t2 = cue('2');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const dialK = 1 - ease(prog(s, tSpf - 0.6, tSpf - 0.1));
  const tilesK = ease(prog(s, tSpf - 0.6, tSpf));
  const v = 3 * easeOut(prog(s, t0, t3 + 0.05));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.2));
  const pos = [
    [290, 850],
    [790, 850],
    [290, 1240],
    [790, 1240],
    [540, 1500],
  ];
  const tiles = [
    {
      t: tSpf,
      label: 'SPF 50+',
      icon: (
        <g transform="rotate(-12)">
          <path d="M-36 -64 L 36 -64 L 30 52 L -30 52 Z" fill={C.blush} />
          <rect x={-20} y={52} width={40} height={24} rx={6} fill={C.plum} />
          <text y={4} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.plum}>
            50+
          </text>
        </g>
      ),
    },
    {
      t: tChin,
      label: 'UNDER THE CHIN',
      icon: (
        <g>
          <path d="M-30 -70 C 10 -74 34 -50 36 -20 L 52 6 L 36 12 L 38 30 C 36 44 24 50 8 50 L -6 52 L -10 76" stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={12} cy={-24} r={5} fill={C.blush} />
          <path d={wavePath(60, 100, 18, 60, 5, 20, s * 7)} stroke={UV} strokeWidth={6} fill="none" />
          <circle cx={14} cy={58} r={12} fill={UV} />
        </g>
      ),
    },
    {
      t: tLip,
      label: 'SPF LIP BALM',
      icon: (
        <g transform="rotate(-20)">
          <rect x={-22} y={-20} width={44} height={80} rx={8} fill={C.blush} />
          <path d="M-18 -20 L -18 -50 Q 0 -74 18 -56 L 18 -20 Z" fill={C.rose} />
        </g>
      ),
    },
    {
      t: tGog,
      label: 'GOGGLES',
      icon: (
        <g>
          <rect x={-74} y={-30} width={148} height={60} rx={28} fill="#2B1E2A" />
          <rect x={-66} y={-23} width={132} height={46} rx={22} fill="url(#gogG)" />
          <path d="M-50 -10 Q -10 -20 30 -8" stroke="#fff" strokeWidth={5} opacity={0.6} fill="none" strokeLinecap="round" />
        </g>
      ),
    },
    {
      t: t2,
      label: 'EVERY 2 H',
      icon: (
        <g>
          <circle r={56} fill="none" stroke={C.blush} strokeWidth={7} />
          <circle r={56} fill="none" stroke={ICE} strokeWidth={9} strokeDasharray={`${352 * prog(s, t2 - 0.3, t2 + 1.2)} 352`} transform="rotate(-90)" strokeLinecap="round" />
          <path d="M0 -34 L 0 0 L 24 14" stroke={C.white} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      ),
    },
  ];
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <SnowDefs />
      <Slope s={s} gy={1500} sunX={900} sunY={740} sun={0.7} />
      <rect x={-300} y={-300} width={W + 600} height={H + 600} fill={C.plumDeep} opacity={0.55 * tilesK} />
      <UVDial x={540} y={1200} v={v} k={inK * dialK} sc={1.3} label="UV INDEX" mark3={at(s, t3, 0.3, 0.3)} numK={at(s, t3, 0.1, 0.2)} />
      {tilesK > 0.01 &&
        tiles.map((it, i) => (
          <Tile key={i} x={pos[i][0]} y={pos[i][1]} k={k(it.t)} base={0} label={it.label} sc={1.08}>
            {it.icon}
          </Tile>
        ))}
      <Chip x={540} y={600} k={at(s, t3, 0.4, 0.3) * dialK} text="PROTECT FROM UV 3" color={C.white} size={34} />
      <Chip x={540} y={600} k={tilesK} text="ON SNOW" color={C.white} size={34} />
      <Snow s={s} n={40} k={0.7 * tilesK} wind={30} seed={11} />
      <CiteB text={tilesK > 0.5 ? 'Better Health Channel (Victoria), 2024' : 'WHO, UV fact sheet, 2022'} k={inK} y={1790} />
    </SvgS>
  );
};

// =============== H: loop — same freezing slope; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tBurn = cue('burn');
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const burn = ease(prog(s, tBurn - 0.4, tBurn + 0.5));
  const scan = prog(s, tBurn + 0.6, tGlowi + 0.3);
  const uvK = ease(prog(s, tBurn + 0.6, tBurn + 1.1));
  return (
    <>
      <SvgS cam={camZoom(push, 540, 1150)}>
        <SnowDefs />
        <Slope s={s} gy={1500} sunX={200} sunY={720} />
        <Face id="fh" s={s} x={FACE.x} y={FACE.y} sc={FACE.sc} hat={1} scarf={0} cheeks={0.25 + 0.75 * burn} nose={0.2 + 0.8 * burn} scan={scan} accent={ICE} />
        <FaceBeams s={s} k={1 - cardK} hit={0.4 + 0.6 * burn} />
        <Snow s={s} n={55} k={0.9} wind={40} seed={3} />
        <Thermo x={880} y={1520} t={0.18} k={1 - uvK} sc={0.9} />
        <Chip x={880} y={1700} k={1 - uvK} text="−8 °C" color={ICE} size={34} />
        <UVDial x={830} y={1500} v={7} k={uvK * (1 - cardK)} sc={0.55} label="CHECK UV" num={false} />
      </SvgS>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
