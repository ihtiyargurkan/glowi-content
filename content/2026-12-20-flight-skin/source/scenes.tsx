import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh, Cloud} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: altitude sky blue (dry cabin air)
const SKY = '#9EC9FF';
const SKY_HOT = '#DCEBFF';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="skyGlow">
        <stop offset="0" stopColor={SKY} stopOpacity="0.7" />
        <stop offset="1" stopColor={SKY} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="winSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1C2350" />
        <stop offset="0.55" stopColor="#5A5C8E" />
        <stop offset="1" stopColor="#E8B7A8" />
      </linearGradient>
      <linearGradient id="hullG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F4EEF2" />
        <stop offset="1" stopColor="#C9BCC6" />
      </linearGradient>
      <linearGradient id="spongeG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE7A8" />
        <stop offset="1" stopColor="#E9B95C" />
      </linearGradient>
      <linearGradient id="spongeDry" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F3E3C8" />
        <stop offset="1" stopColor="#CDB38C" />
      </linearGradient>
      <linearGradient id="tubeW" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CFF0FB" stopOpacity="0.95" />
        <stop offset="1" stopColor={C.waterDeep} stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="creamG2" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="1" stopColor={SKY_HOT} stopOpacity="0.7" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.16}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#skyGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={SKY_HOT} />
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

const dropPath = (x: number, y: number, r: number) => `M${x} ${y - r * 1.6} C ${x + r * 0.9} ${y - r * 0.4}, ${x + r} ${y + r * 0.2}, ${x} ${y + r} C ${x - r} ${y + r * 0.2}, ${x - r * 0.9} ${y - r * 0.4}, ${x} ${y - r * 1.6} Z`;

// airplane window with clouds drifting by and the wing
const PlaneWindow: React.FC<{s: number; x: number; y: number; sc?: number; id: string; landing?: number}> = ({s, x, y, sc = 1, id, landing = 0}) => {
  const rx = 190;
  const ry = 240;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <rect x={-rx - 70} y={-ry - 70} width={2 * rx + 140} height={2 * ry + 140} rx={rx} fill="#E9E1E7" />
      <rect x={-rx - 70} y={-ry - 70} width={2 * rx + 140} height={2 * ry + 140} rx={rx} fill="none" stroke="#fff" strokeWidth={4} opacity={0.6} />
      <rect x={-rx - 20} y={-ry - 20} width={2 * rx + 40} height={2 * ry + 40} rx={rx + 10} fill="#B9AEB8" />
      <clipPath id={id}>
        <rect x={-rx} y={-ry} width={2 * rx} height={2 * ry} rx={rx} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={-rx} y={-ry} width={2 * rx} height={2 * ry} fill="url(#winSky)" />
        <circle cx={-60} cy={-130} r={40} fill={C.goldHot} opacity={0.5} filter="url(#blur12)" />
        {[0, 1, 2, 3].map((i) => {
          const cx = ((-s * 120 + i * 260) % 1040 + 1040) % 1040 - 520;
          return <Cloud key={i} x={cx} y={80 + (i % 2) * 70 - landing * 60} sc={0.55 + (i % 2) * 0.2} o={0.9} />;
        })}
        <path d={`M-260 ${120 - 120 * landing} L 220 ${40 - 120 * landing} L 240 ${70 - 120 * landing} L -260 ${200 - 120 * landing} Z`} fill="#DCD4DC" />
        <path d={`M-260 ${120 - 120 * landing} L 220 ${40 - 120 * landing}`} stroke="#fff" strokeWidth={4} opacity={0.7} />
        <rect x={-rx} y={-ry} width={60} height={2 * ry} fill="#fff" opacity={0.08} />
      </g>
      <path d={`M${-rx + 30} ${-ry + 80} Q ${-rx + 10} 0 ${-rx + 40} ${ry - 80}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.25} strokeLinecap="round" />
    </g>
  );
};

// close-up skin lens that dries out (fine lines + flakes + escaping water)
const DryLens: React.FC<{s: number; cx: number; cy: number; r: number; id: string; dry: number; wet?: number; scan?: number; rim?: string}> = ({s, cx, cy, r, id, dry, wet = 0, scan = 0, rim = 'rgba(255,255,255,0.45)'}) => {
  const sy = cy - r + 2 * r * scan;
  const nodes = Array.from({length: 18}).map((_, i) => ({x: cx + (rand(i * 3 + 1) - 0.5) * 1.6 * r, y: cy + (rand(i * 7 + 2) - 0.5) * 1.6 * r}));
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 120} fill={SKY} opacity={0.1} filter="url(#blur30)" />
      <SkinMacro cx={cx} cy={cy} r={r} seed={7} redness={0.1 + 0.25 * dry} rim={rim} />
      <clipPath id={id}>
        <circle cx={cx} cy={cy} r={r} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <circle cx={cx} cy={cy} r={r} fill="#E9DCD6" opacity={0.3 * dry} />
        {/* fine dry lines */}
        <g stroke="#9B5565" strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.75 * dry}>
          {Array.from({length: 16}).map((_, i) => {
            const x = cx + (rand(i * 3 + 5) - 0.5) * 1.7 * r;
            const y = cy + (rand(i * 5 + 3) - 0.5) * 1.7 * r;
            const a = rand(i * 7) * Math.PI;
            const L = (40 + rand(i * 9) * 60) * dry;
            return <path key={i} d={`M${x} ${y} l ${Math.cos(a) * L} ${Math.sin(a) * L * 0.5} l ${Math.cos(a + 0.7) * L * 0.5} ${Math.sin(a + 0.7) * L * 0.3}`} />;
          })}
        </g>
        {/* lifted flakes */}
        {Array.from({length: 14}).map((_, i) => {
          const x = cx + (rand(i * 11 + 2) - 0.5) * 1.6 * r;
          const y = cy + (rand(i * 13 + 4) - 0.5) * 1.6 * r;
          const k = clamp(dry * 1.6 - rand(i) * 0.6);
          return k > 0 ? <path key={i} d={`M${x - 14} ${y} q 14 -${10 * k} 28 0 z`} fill="#FBF1EC" stroke="#D9B7B3" strokeWidth={1.5} opacity={k} /> : null;
        })}
        {/* water escaping upward */}
        {dry > 0.05 &&
          Array.from({length: 10}).map((_, i) => {
            const ph = (s * 0.55 + rand(i * 3)) % 1;
            const x = cx + (rand(i * 7 + 1) - 0.5) * 1.4 * r;
            const y = cy + r * 0.6 - ph * r * 1.7;
            return <path key={i} d={dropPath(x, y, 10 * (1 - 0.5 * ph))} fill={C.water} opacity={dry * (1 - ph) * 0.9} />;
          })}
        {wet > 0 && (
          <g opacity={wet}>
            <circle cx={cx} cy={cy} r={r} fill="#FFF7F2" opacity={0.2} />
            <rect x={cx - r - 300 + ((s * 220) % (2 * r + 600))} y={cy - r} width={180} height={2 * r} fill="#fff" opacity={0.35} transform={`skewX(-24)`} filter="url(#blur30)" />
          </g>
        )}
        {scan > 0 && scan < 1 && (
          <g>
            <rect x={cx - r} y={sy - 3} width={2 * r} height={6} fill={C.blush} opacity={0.9} />
            <rect x={cx - r} y={sy - 50} width={2 * r} height={100} fill={C.blush} opacity={0.25} filter="url(#blur12)" />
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

const Gauge: React.FC<{x: number; y: number; v: number; k: number; label?: string}> = ({x, y, v, k, label = 'HUMIDITY'}) => (
  <g transform={`translate(${x} ${y})`} opacity={k}>
    <circle r={120} fill="rgba(23,10,16,0.7)" stroke="rgba(238,221,226,0.4)" strokeWidth={4} />
    <path d="M-90 40 A 100 100 0 1 1 90 40" stroke="rgba(238,221,226,0.25)" strokeWidth={16} fill="none" strokeLinecap="round" />
    <path d="M-90 40 A 100 100 0 1 1 90 40" stroke={C.water} strokeWidth={16} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${0.03 + 0.97 * v} 1`} />
    <g transform={`rotate(${-130 + 260 * v})`}>
      <line x1={0} y1={0} x2={0} y2={-80} stroke={C.white} strokeWidth={7} strokeLinecap="round" />
    </g>
    <circle r={12} fill={C.white} />
    <text y={78} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={2}>
      {label}
    </text>
  </g>
);

// side-view airliner
const Plane: React.FC<{x: number; y: number; sc?: number; rot?: number}> = ({x, y, sc = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <ellipse cx={0} cy={50} rx={330} ry={26} fill="#000" opacity={0.18} filter="url(#blur12)" />
    <path d="M-330 0 C -330 -36, -290 -46, -240 -46 L 250 -46 C 300 -46, 345 -20, 350 0 C 345 20, 300 34, 250 34 L -240 34 C -290 34, -330 26, -330 0 Z" fill="url(#hullG)" />
    <path d="M-300 -40 L -350 -150 L -290 -150 L -220 -44 Z" fill="#D9CED6" />
    <path d="M-40 10 L -150 120 L -90 120 L 70 10 Z" fill="#CFC3CC" />
    <rect x={-80} y={28} width={90} height={34} rx={17} fill="#B9AEB8" />
    {Array.from({length: 14}).map((_, i) => (
      <rect key={i} x={-200 + i * 30} y={-24} width={14} height={18} rx={6} fill="#5A5C8E" />
    ))}
    <path d="M300 -30 Q 330 -24 340 -8" stroke="#5A5C8E" strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// =============== A: hook — tight, dry skin after a flight ===============
const LCX = W / 2;
const LCY = 1370;
const LCR = 250;
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tTight = cue('tight');
  const tFlight = cue('flight?');
  const push = 1.02 + 0.07 * ease(prog(s, 0, S(1)));
  const hrs = 9 * easeOut(prog(s, 0, tFlight));
  const dry = 0.25 + 0.75 * ease(prog(s, 0.1, tTight + 0.5));
  const done = ease(prog(s, tFlight - 0.3, tFlight + 0.1));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={5} cy={1100} />
      <PlaneWindow s={s} x={W / 2} y={790} sc={0.8} id="winA" />
      <DryLens s={s} cx={LCX} cy={LCY} r={LCR} id="lensA" dry={dry} />
      <g opacity={1 - done} transform={`translate(${W / 2} 1078)`}>
        <rect x={-230} y={-38} width={460} height={76} rx={38} fill="rgba(23,10,16,0.7)" stroke={C.blush} strokeWidth={3} />
        <text x={-200} y={11} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={2}>IN FLIGHT</text>
        <line x1={-20} y1={0} x2={200} y2={0} stroke="rgba(238,221,226,0.3)" strokeWidth={8} strokeLinecap="round" />
        <line x1={-20} y1={0} x2={-20 + 220 * (hrs / 9)} y2={0} stroke={SKY} strokeWidth={8} strokeLinecap="round" />
        <circle cx={-20 + 220 * (hrs / 9)} cy={0} r={12} fill={SKY_HOT} />
      </g>
      <Pill x={W / 2} y={1078} k={done} text="TIGHT & DRY" color={C.plum} fill={SKY} size={34} />
    </Svg>
  );
};

// =============== B: it isn't jet lag — it's the cabin air ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tJet = cue('jet');
  const tCabin = cue('cabin');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const jet = ease(prog(s, tJet - 0.2, tJet + 0.4));
  const cab = ease(prog(s, tCabin - 0.4, tCabin + 0.2));
  const cx = W / 2;
  const cy = 1175;
  const R = 330;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={13} cy={cy} glow={0.12 + 0.2 * cab} />
      <g opacity={inK}>
        {/* fuselage cross-section */}
        <circle cx={cx} cy={cy} r={R + 30} fill="url(#hullG)" />
        <circle cx={cx} cy={cy} r={R} fill="#3A2430" />
        <clipPath id="fusB">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <g clipPath="url(#fusB)">
          <rect x={cx - R} y={cy + 120} width={2 * R} height={R} fill="#2A1820" />
          <rect x={cx - R} y={cy + 116} width={2 * R} height={8} fill="#6B4A58" />
          {[-250, -150, 150, 250].map((dx, i) => (
            <g key={i}>
              <rect x={cx + dx - 40} y={cy - 10} width={80} height={130} rx={18} fill="#6A4A6E" />
              <rect x={cx + dx - 46} y={cy + 60} width={92} height={40} rx={12} fill="#7B5A80" />
              <circle cx={cx + dx} cy={cy - 50} r={30} fill="#8D6E7A" />
            </g>
          ))}
          <path d={`M${cx - R} ${cy - 170} L ${cx - 150} ${cy - 170} L ${cx - 150} ${cy - 110} L ${cx - R} ${cy - 80} Z M${cx + R} ${cy - 170} L ${cx + 150} ${cy - 170} L ${cx + 150} ${cy - 110} L ${cx + R} ${cy - 80} Z`} fill="#5A3E4A" />
          {/* circulating air */}
          {Array.from({length: 18}).map((_, i) => {
            const ph = (s * 0.35 + i / 18) % 1;
            const a = -Math.PI / 2 + ph * Math.PI * 2 * (i % 2 ? 1 : -1);
            const rr = 200 + (i % 3) * 50;
            const x = cx + Math.cos(a) * rr * 0.9;
            const y = cy - 40 + Math.sin(a) * rr * 0.6;
            return <circle key={i} cx={x} cy={y} r={7} fill={SKY_HOT} opacity={(0.3 + 0.7 * cab) * (0.4 + 0.6 * Math.sin(ph * Math.PI))} />;
          })}
          <g opacity={cab} stroke={SKY} strokeWidth={6} fill="none" strokeLinecap="round">
            {[-120, 0, 120].map((dx, i) => (
              <path key={i} d={`M${cx + dx} ${cy - 200} q ${20} ${50 + 20 * Math.sin(s * 2 + i)} 0 ${110}`} opacity={0.7} />
            ))}
          </g>
        </g>
        {[-1, 1].map((d, i) => (
          <ellipse key={i} cx={cx + d * (R + 14)} cy={cy - 60} rx={10} ry={26} fill="#5A5C8E" />
        ))}
      </g>
      <Tile x={W / 2} y={640} k={0.6 + 0.4 * jet} base={0.35 * inK} label="JET LAG" sc={0.78}>
        <g>
          <circle r={50} fill="none" stroke={C.blush} strokeWidth={7} />
          <path d="M0 0 L 0 -32 M0 0 L 24 12" stroke={C.blush} strokeWidth={7} strokeLinecap="round" />
          <path d="M-80 -80 L 80 80 M80 -80 L -80 80" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - jet} />
        </g>
      </Tile>
      <Pill x={W / 2} y={1595} k={cab} text="IT'S THE CABIN AIR" color={C.plum} fill={SKY} size={38} />
    </Svg>
  );
};

// =============== C1: at cruising altitude the outside air is freezing, holds almost no water ===============
export const SceneC1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tAlt = cue('altitude,');
  const tFreeze = cue('freezing');
  const tWater = cue('water.', 2);
  const push = 1.0 + 0.06 * ease(prog(s, t0, cue('The', 2, 1)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const climb = ease(prog(s, t0 - 0.6, tAlt + 0.4));
  const frz = ease(prog(s, tFreeze - 0.4, tFreeze + 0.2));
  const wat = ease(prog(s, tWater - 0.45, tWater + 0.05));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={23} cy={900} glow={0.2} />
      {/* cloud layer far below */}
      <g opacity={inK}>
        {[0, 1, 2, 3, 4].map((i) => {
          const x = ((-s * 60 + i * 300) % 1500 + 1500) % 1500 - 200;
          return <Cloud key={i} x={x} y={1500 + (i % 2) * 60 + 200 * (1 - climb)} sc={0.9} o={0.55} />;
        })}
        <Plane x={W / 2} y={1150 + 140 * (1 - climb)} sc={1.35} rot={-8 * (1 - climb)} />
        {/* outside air: ice crystals, almost no droplets */}
        {Array.from({length: 26}).map((_, i) => {
          const x = ((rand(i * 3) * 1200 - s * 160 * (0.6 + rand(i))) % 1200 + 1200) % 1200 - 60;
          const y = 640 + rand(i * 7) * 380;
          return (
            <g key={i} transform={`translate(${x} ${y}) rotate(${s * 30 + i * 20}) scale(${0.6 + rand(i) * 0.6})`} opacity={(0.3 + 0.7 * frz) * 0.85}>
              <path d="M-14 0 L 14 0 M-7 -12 L 7 12 M7 -12 L -7 12" stroke={SKY_HOT} strokeWidth={4} strokeLinecap="round" />
            </g>
          );
        })}
        {wat > 0 &&
          [0, 1].map((i) => {
            const x = 300 + i * 420 + Math.sin(s + i) * 20;
            const y = 820 + i * 60;
            return (
              <g key={i} opacity={wat}>
                <path d={dropPath(x, y, 16)} fill={C.water} />
                <circle cx={x} cy={y - 4} r={46} fill="none" stroke={C.water} strokeWidth={3} strokeDasharray="8 8" />
              </g>
            );
          })}
      </g>
      <Pill x={W / 2} y={620} k={ease(prog(s, tAlt - 0.4, tAlt + 0.1)) * (1 - frz)} text="CRUISING ALTITUDE" color={C.blush} size={36} />
      <Pill x={W / 2} y={620} k={frz * (1 - ease(prog(s, tWater - 0.8, tWater - 0.5)))} text="FREEZING AIR" color={C.plum} fill={SKY} size={40} />
      <Pill x={W / 2} y={620} k={wat} text="ALMOST NO WATER" color={C.plum} fill={SKY} size={38} />
    </Svg>
  );
};

// =============== C2: the plane pulls it in and warms it → bone dry ===============
export const SceneC2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('The', 2, 1);
  const tPull = cue('pulls');
  const tWarm = cue('warms');
  const tBone = cue('bone');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const pull = ease(prog(s, tPull - 0.3, tPull + 0.4));
  const warm = ease(prog(s, tWarm - 0.3, tWarm + 0.5));
  const bone = ease(prog(s, tBone - 0.5, tBone + 0.3));
  const duct = `M-60 900 C 200 900, 260 1060, 420 1060 L 760 1060 C 880 1060, 900 1200, 900 1320`;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} cy={1100} glow={0.12} />
      <g opacity={inK}>
        <path d={duct} stroke="rgba(238,221,226,0.18)" strokeWidth={110} fill="none" strokeLinecap="round" />
        <path d={duct} stroke="rgba(238,221,226,0.35)" strokeWidth={4} fill="none" />
        {/* warming coil */}
        <g opacity={0.4 + 0.6 * warm}>
          <rect x={440} y={990} width={280} height={140} rx={30} fill="rgba(23,10,16,0.7)" stroke={warm > 0.5 ? C.gold : 'rgba(238,221,226,0.4)'} strokeWidth={4} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${470 + i * 50} 1010 q 20 25 0 50 q -20 25 0 50`} stroke={C.gold} strokeWidth={6} fill="none" opacity={0.3 + 0.7 * warm} />
          ))}
          <circle cx={580} cy={1060} r={150} fill={C.gold} opacity={0.25 * warm} filter="url(#blur30)" />
        </g>
        {/* air parcels flowing along the duct: blue → warm → empty */}
        {Array.from({length: 14}).map((_, i) => {
          const ph = (s * 0.28 * (0.5 + pull) + i / 14) % 1;
          const x = -60 + ph * 960;
          const y = x < 300 ? 900 + (x / 300) * 140 : x < 760 ? 1060 : 1060 + ((x - 760) / 140) * 120;
          const hot = clamp((x - 440) / 200) * warm;
          return (
            <g key={i}>
              <circle cx={x} cy={y} r={20} fill={hot > 0.5 ? C.goldHot : SKY} opacity={0.85} />
              {hot < 0.5 && <circle cx={x + 6} cy={y - 4} r={5} fill={C.water} />}
            </g>
          );
        })}
        {/* cabin: seats + travellers */}
        <g transform="translate(0 0)">
          <rect x={620} y={1320} width={420} height={300} rx={40} fill="rgba(23,10,16,0.55)" stroke="rgba(238,221,226,0.4)" strokeWidth={3} />
          {[700, 830, 960].map((x, i) => (
            <g key={i}>
              <rect x={x - 40} y={1430} width={80} height={130} rx={18} fill="#6A4A6E" />
              <circle cx={x} cy={1400} r={28} fill="#8D6E7A" />
            </g>
          ))}
        </g>
        <Label x={830} y={1660} text="CABIN" size={24} color={C.blush} />
        <Label x={120} y={840} text="OUTSIDE AIR" size={24} anchor="start" color={SKY} k={0.9} />
      </g>
      <Gauge x={260} y={1380} v={0.35 * (1 - bone) + 0.02} k={inK} label="CABIN HUMIDITY" />
      <Pill x={W / 2} y={620} k={pull * (1 - warm)} text="PULLED IN" color={C.blush} size={38} />
      <Pill x={W / 2} y={620} k={warm * (1 - bone)} text="WARMED UP" color={C.plum} fill={C.gold} size={38} />
      <Pill x={W / 2} y={620} k={bone} text="BONE DRY" color={C.plum} fill={SKY} size={42} />
    </Svg>
  );
};

// =============== D: dry air pulls water out of the outer layer — like a sponge drying ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tPulls = cue('pulls', 3);
  const tOuter = cue('outer');
  const tSponge = cue('sponge');
  const tSun = cue('sun.');
  const top = 1150;
  const push = 1.0 + 0.07 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const out = ease(prog(s, tPulls - 0.3, tSun + 0.4));
  const outer = ease(prog(s, tOuter - 0.3, tOuter + 0.3));
  const sp = ease(prog(s, tSponge - 0.4, tSponge + 0.2));
  const spDry = ease(prog(s, tSponge, tSun + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={43} cy={900} glow={0.12} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={16} />
        {outer > 0 && <path d={`M-60 ${top + 20} ${Array.from({length: 61}).map((_, i) => `L ${-60 + i * 20} ${surfY(-60 + i * 20, top) + 22}`).join(' ')}`} stroke={SKY_HOT} strokeWidth={30} fill="none" opacity={0.45 * outer} filter="url(#blur4)" />}
        {/* water leaving the skin */}
        {Array.from({length: 16}).map((_, i) => {
          const ph = (s * 0.42 + rand(i * 3 + 2)) % 1;
          const x = 60 + rand(i * 7 + 3) * 960 + Math.sin(ph * 6 + i) * 18;
          const y = top + 150 - ph * 520;
          const vis = y < top + 20 ? out : 0.8;
          return <path key={i} d={dropPath(x, y, 13 * (1 - 0.6 * clamp((top - y) / 400)))} fill={C.water} opacity={vis * (1 - ph) * (0.4 + 0.6 * out)} />;
        })}
        {/* surface tightening: small cracks */}
        {Array.from({length: 9}).map((_, i) => {
          const x = 80 + i * 115;
          const y = surfY(x, top);
          return <path key={i} d={`M${x - 24} ${y - 2} l 16 -10 l 16 6`} stroke="#FBF1EC" strokeWidth={5} fill="none" strokeLinecap="round" opacity={out * 0.9} />;
        })}
      </g>
      {/* sponge metaphor */}
      {sp > 0 && (
        <g transform={`translate(${W / 2 - 40} ${850}) scale(${1.25 * (0.85 + 0.15 * sp)}) scale(${1 - 0.28 * spDry} ${1 - 0.4 * spDry})`} opacity={sp}>
          <circle cx={260} cy={-120} r={70} fill={C.goldHot} opacity={0.9} />
          <circle cx={260} cy={-120} r={120} fill={C.gold} opacity={0.3} filter="url(#blur12)" />
          <rect x={-200} y={-70} width={400} height={180} rx={36} fill="#A9802F" opacity={0.6} />
          <rect x={-200} y={-90} width={400} height={180} rx={36} fill={spDry > 0.5 ? 'url(#spongeDry)' : 'url(#spongeG)'} />
          <rect x={-180} y={-80} width={360} height={20} rx={10} fill="#fff" opacity={0.35} />
          {Array.from({length: 14}).map((_, i) => (
            <ellipse key={i} cx={-160 + (i % 7) * 54} cy={-40 + Math.floor(i / 7) * 70} rx={14 - 4 * spDry} ry={10 - 3 * spDry} fill="#B8892F" opacity={0.6} />
          ))}
          {spDry > 0 && spDry < 1 &&
            [0, 1, 2, 3].map((i) => <path key={i} d={dropPath(-120 + i * 80, -110 - spDry * 120 - i * 10, 10)} fill={C.water} opacity={1 - spDry} />)}
          {spDry > 0.5 && <path d="M-200 0 L -160 -20 L -120 8 M120 -40 L 160 -10" stroke="#9C7A4E" strokeWidth={4} fill="none" opacity={spDry} />}
        </g>
      )}
      <Pill x={W / 2} y={600} k={ease(prog(s, tPulls - 0.3, tPulls + 0.2)) * (1 - ease(prog(s, tOuter - 0.4, tOuter - 0.1)))} text="WATER PULLED OUT" color={C.plum} fill={SKY} size={36} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tOuter - 0.1, tOuter + 0.3)) * (1 - ease(prog(s, tSponge - 0.5, tSponge - 0.2)))} text="OUTER LAYER" color={C.blush} size={36} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tSponge - 0.2, tSponge + 0.2))} text="LIKE A DRYING SPONGE" color={C.plum} fill={SKY} size={34} />
    </Svg>
  );
};

// =============== E1: long-haul study — cabin humidity below 10% within 2 hours ===============
export const SceneE1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tHum = cue('humidity');
  const t10 = cue('10%');
  const t2 = cue('2');
  const push = 1 + 0.05 * ease(prog(s, t0, cue('Skin', 4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const draw = ease(prog(s, t0 - 0.3, t2 + 0.6));
  const thr = ease(prog(s, t10 - 0.6, t10 - 0.1));
  const mark = ease(prog(s, t2 - 0.3, t2 + 0.3));
  const gx0 = 140;
  const gx1 = 940;
  const gy0 = 1460;
  const gy1 = 760;
  // illustrative curve: ground humidity → drops below 10% by ~2 h of an ~8 h flight → stays low
  const yOf = (u: number) => {
    const h = u * 8;
    const v = 0.055 + 0.545 * Math.exp(-h / 0.55) + 0.006 * Math.sin(h * 1.3);
    return gy0 - (gy0 - gy1) * v;
  };
  const N = 80;
  const pts = Array.from({length: N + 1}).map((_, i) => `${gx0 + ((gx1 - gx0) * i) / N},${yOf(i / N).toFixed(1)}`);
  const ty = gy0 - (gy0 - gy1) * 0.1;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} cy={1100} glow={0.12 + 0.15 * thr} />
      <g opacity={inK}>
        <rect x={80} y={680} width={920} height={900} rx={40} fill="rgba(23,10,16,0.45)" stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
        <Label x={gx0} y={730} text="CABIN HUMIDITY" size={24} anchor="start" color={C.blush} />
        <line x1={gx0} y1={gy0} x2={gx1} y2={gy0} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        <line x1={gx0} y1={gy0} x2={gx0} y2={gy1} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        <Label x={gx1} y={gy0 + 50} text="HOURS AFTER TAKE-OFF" size={26} anchor="end" color={C.blush} k={0.8} />
        {[0, 2, 4, 6, 8].map((h) => (
          <text key={h} x={gx0 + ((gx1 - gx0) * h) / 8} y={gy0 + 90} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={28} fill={C.blush} opacity={0.75}>
            {h}h
          </text>
        ))}
        <g opacity={thr}>
          <line x1={gx0} y1={ty} x2={gx1} y2={ty} stroke={SKY} strokeWidth={4} strokeDasharray="14 10" />
          <text x={gx1 - 10} y={ty - 16} textAnchor="end" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={SKY}>
            10%
          </text>
        </g>
        <clipPath id="drawE">
          <rect x={gx0 - 10} y={600} width={(gx1 - gx0 + 20) * draw} height={1000} />
        </clipPath>
        <g clipPath="url(#drawE)">
          <polygon points={`${gx0},${gy0} ${pts.join(' ')} ${gx1},${gy0}`} fill={C.water} opacity={0.14} />
          <polyline points={pts.join(' ')} fill="none" stroke={C.water} strokeWidth={12} opacity={0.3} filter="url(#blur4)" />
          <polyline points={pts.join(' ')} fill="none" stroke={C.water} strokeWidth={6} strokeLinejoin="round" />
        </g>
        {mark > 0 && (
          <g opacity={mark}>
            <line x1={gx0 + (gx1 - gx0) / 4} y1={gy0} x2={gx0 + (gx1 - gx0) / 4} y2={gy1 + 60} stroke={C.white} strokeWidth={3} strokeDasharray="6 8" />
            <circle cx={gx0 + (gx1 - gx0) / 4} cy={yOf(0.25)} r={14} fill={C.white} />
          </g>
        )}
        <Label x={gx1} y={gy1 + 10} text="ILLUSTRATIVE CURVE" size={26} anchor="end" color={C.blush} k={0.75} />
      </g>
      <Pill x={W / 2} y={600} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - thr)} text="LONG-HAUL FLIGHT STUDY" color={C.blush} size={34} />
      <Pill x={W / 2} y={600} k={thr} text="BELOW 10% IN 2 HOURS" color={C.plum} fill={SKY} size={38} />
      <CiteB text="Guéhenneux et al., Skin Res Technol, 2012 · 8 women, long-haul flights" k={inK} y={1660} />
    </Svg>
  );
};

// =============== E2: cheek hydration dropped by up to 37% ===============
export const SceneE2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('Skin', 4);
  const tCheek = cue('cheeks');
  const t37 = cue('37%.');
  const push = 1 + 0.06 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const drop = ease(prog(s, tCheek - 0.2, t37 + 0.1));
  const pct = Math.round(37 * easeOut(prog(s, t37 - 0.3, t37 + 0.05)));
  const lit = ease(prog(s, t37 - 0.3, t37 + 0.2));
  const level = 0.82 * (1 - 0.37 * drop);
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={63} cy={1100} glow={0.12 + 0.2 * lit} />
      <g opacity={inK}>
        {/* face profile with cheek highlighted */}
        <g transform="translate(360 1110)">
          <path d="M-40 -340 C 130 -340, 210 -220, 205 -100 C 204 -60, 250 -10, 260 30 C 266 50, 240 56, 220 60 C 228 90, 222 110, 205 118 C 215 140, 205 160, 190 170 C 190 230, 150 280, 60 290 L 0 330 L -460 330 L -460 -330 C -300 -345, -150 -345, -40 -340 Z" fill="url(#skinPlane)" opacity={0.95} />
          <circle cx={90} cy={60} r={90 + 10 * Math.sin(s * 2)} fill={C.water} opacity={0.18 + 0.2 * (1 - drop)} filter="url(#blur12)" />
          <circle cx={90} cy={60} r={70} fill="none" stroke={drop > 0.5 ? C.uvb : SKY} strokeWidth={5} strokeDasharray="10 8" />
          <path d="M60 -100 q 30 -14 60 0" stroke="#5A2E3C" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M60 -330 C -100 -380, -300 -360, -470 -300" stroke="#5A2E3C" strokeWidth={90} fill="none" strokeLinecap="round" />
          <Label x={90} y={190} text="CHEEK" size={24} color={C.white} />
        </g>
        {/* hydration tube */}
        <g transform="translate(790 1110)">
          <rect x={-70} y={-330} width={140} height={600} rx={70} fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
          <clipPath id="tubeE2">
            <rect x={-70} y={-330} width={140} height={600} rx={70} />
          </clipPath>
          <g clipPath="url(#tubeE2)">
            <rect x={-70} y={270 - 600 * level} width={140} height={600} fill="url(#tubeW)" />
            <path d={`M-70 ${270 - 600 * level} q 35 ${-8 + 6 * Math.sin(s * 3)} 70 0 t 70 0`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.7} />
          </g>
          <line x1={-100} y1={270 - 600 * 0.82} x2={100} y2={270 - 600 * 0.82} stroke={C.white} strokeWidth={3} strokeDasharray="8 8" opacity={0.6} />
          <Label x={0} y={330} text="SKIN HYDRATION" size={22} color={C.blush} />
        </g>
      </g>
      <Pill x={W / 2} y={620} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - ease(prog(s, t37 - 0.5, t37 - 0.25)))} text="SKIN HYDRATION · CHEEKS" color={C.blush} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, t37 - 0.25, t37 + 0.1))} text={`−${pct}%`} color={C.plum} fill={SKY} size={62} sub="UP TO, ON THE CHEEKS" />
      <CiteB text="Guéhenneux et al., Skin Res Technol, 2012 · 8 women, long-haul flights" k={inK} y={1660} />
    </Svg>
  );
};

// =============== F: tight and itchy when you land ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tTight = cue('tight', 5);
  const tItch = cue('itchy');
  const tLand = cue('land.', 5);
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const tight = ease(prog(s, tTight - 0.3, tTight + 0.3));
  const itch = ease(prog(s, tItch - 0.3, tItch + 0.2));
  const land = ease(prog(s, t0 - 0.3, tLand + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={67} cy={1150} glow={0.12} />
      <g opacity={inK}>
        <PlaneWindow s={s} x={W / 2} y={790} sc={0.8} id="winF" landing={land} />
        <g transform={`translate(${LCX} ${LCY}) scale(${1 - 0.04 * tight}) translate(${-LCX} ${-LCY})`}>
          <DryLens s={s} cx={LCX} cy={LCY} r={LCR} id="lensF" dry={1} rim={itch > 0.5 ? 'rgba(255,116,104,0.8)' : 'rgba(255,255,255,0.45)'} />
        </g>
        {/* tightness arrows pulling inward */}
        {tight > 0 &&
          [0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
            const r0 = LCR + 90 - 20 * Math.sin(s * 4);
            return (
              <g key={i} transform={`translate(${LCX + Math.cos(a) * r0} ${LCY + Math.sin(a) * r0}) rotate(${(a * 180) / Math.PI + 180})`} opacity={tight}>
                <path d="M-30 0 L 30 0 M10 -18 L 30 0 L 10 18" stroke={SKY} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            );
          })}
        {itch > 0 &&
          [
            [LCX - 140, LCY - 80],
            [LCX + 120, LCY - 20],
            [LCX - 40, LCY + 140],
          ].map(([x, y], i) => {
            const on = Math.floor(s * 8 + i) % 2 === 0 ? 1 : 0.5;
            return <path key={i} d={`M${x - 30} ${y} l 18 -14 l 5 26 l 18 -14 l 5 26 l 18 -14`} stroke={C.uvb} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={itch * on} />;
          })}
      </g>
      <Pill x={W / 2} y={1078} k={inK * (1 - tight)} text="CHEEK HYDRATION −37%" color={C.plum} fill={SKY} size={32} />
      <Pill x={W / 2} y={1078} k={tight * (1 - itch)} text="TIGHT" color={C.plum} fill={SKY} size={36} />
      <Pill x={W / 2} y={1078} k={itch} text="TIGHT · ITCHY" color={C.plum} fill={SKY} size={36} />
    </Svg>
  );
};

// =============== G: moisturize before boarding, reapply mid-flight, leave strong actives at home ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tBoard = cue('board,');
  const tRe = cue('reapply');
  const tLeave = cue('Leave');
  const tRet = cue('retinoids');
  const top = 1220;
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const film = ease(prog(s, t0, tBoard + 0.5));
  const film2 = ease(prog(s, tRe - 0.2, tRe + 0.8));
  const base = 0.6 * inK;
  const active = s < tRe - 0.2 ? 0 : s < tLeave - 0.2 ? 1 : 2;
  const leave = k(tLeave);
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={69} cy={1150} glow={0.14} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={18} />
        {/* cream film: seals water in */}
        <clipPath id="filmG">
          <rect x={540 - 620 * film} y={top - 200} width={1240 * film} height={260} />
        </clipPath>
        <g clipPath="url(#filmG)">
          <path d={`M-60 ${top - 30 - 14 * film2} ${Array.from({length: 61}).map((_, i) => `L ${-60 + i * 20} ${surfY(-60 + i * 20, top) - 30 - 14 * film2}`).join(' ')} L ${W + 60} ${top + 10} L -60 ${top + 10} Z`} fill="url(#creamG2)" opacity={0.75} />
          <rect x={-200 + ((s * 300) % 1600)} y={top - 80} width={160} height={100} fill="#fff" opacity={0.4} transform="skewX(-24)" filter="url(#blur12)" />
        </g>
        {/* water now stays inside: drops bounce back below the film */}
        {Array.from({length: 12}).map((_, i) => {
          const ph = (s * 0.5 + rand(i * 3)) % 1;
          const x = 60 + rand(i * 7 + 3) * 960;
          const lift = Math.sin(ph * Math.PI) * 110;
          return <path key={i} d={dropPath(x, top + 150 - lift * (1 - 0.6 * film), 12)} fill={C.water} opacity={0.85} />;
        })}
      </g>
      <Tile x={215} y={680} k={active === 0 ? Math.max(k(t0 + 0.3), 0.6) * inK : 0.55} base={base} label="BEFORE BOARDING" sc={0.9}>
        <g>
          <rect x={-46} y={-20} width={92} height={62} rx={14} fill={C.blush} />
          <rect x={-52} y={-44} width={104} height={28} rx={9} fill={SKY} />
        </g>
      </Tile>
      <Tile x={540} y={680} k={active === 1 ? k(tRe) : active > 1 ? 0.55 : 0} base={base} label="MID-FLIGHT" sc={0.9}>
        <g>
          <path d="M-56 10 L 40 10 Q 62 10 64 0 Q 62 -10 40 -10 L -56 -10 Z" fill={C.blush} />
          <path d="M-30 -8 L -60 -40 L -40 -40 L 0 -8 Z M-30 8 L -60 40 L -40 40 L 0 8 Z" fill={C.blush} />
          <path d="M-56 -8 L -70 -26 L -60 -26 L -44 -8 Z" fill={C.blush} />
        </g>
      </Tile>
      <Tile x={865} y={680} k={active === 2 ? leave : 0} base={base} label="SKIP ACTIVES" sc={0.9}>
        <g>
          <rect x={-26} y={-30} width={52} height={80} rx={12} fill={C.blush} />
          <rect x={-14} y={-56} width={28} height={28} rx={6} fill={C.rose} />
          <path d="M-70 -70 L 70 70" stroke={C.uvb} strokeWidth={12} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k(tRet)} />
        </g>
      </Tile>
      <Pill x={W / 2} y={1660} k={film * (1 - leave)} text="SEAL THE WATER IN" color={C.plum} fill={SKY} size={32} />
    </Svg>
  );
};

// =============== H: loop — window + skin, now calm; the air changed, not your skin; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tAir = cue('did.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const calm = ease(prog(s, t0 + 0.2, tAir));
  const scan = prog(s, tAir - 0.2, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1100)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={1100} glow={0.2} />
          <PlaneWindow s={s} x={W / 2} y={790} sc={0.8} id="winH" />
          <DryLens s={s} cx={LCX} cy={LCY} r={LCR} id="lensH" dry={0.8 * (1 - calm)} wet={calm} scan={scan} rim={calm > 0.5 ? 'rgba(220,235,255,0.85)' : 'rgba(255,255,255,0.45)'} />
          <Pill x={W / 2} y={1078} k={ease(prog(s, t0, t0 + 0.4)) * (1 - ease(prog(s, tAir - 0.6, tAir - 0.3)))} text="YOUR SKIN DIDN'T CHANGE" color={C.blush} size={30} />
          <Pill x={W / 2} y={1078} k={ease(prog(s, tAir - 0.3, tAir + 0.1)) * (1 - cardK)} text="THE AIR DID" color={C.plum} fill={SKY} size={36} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC1, SceneC2, SceneD, SceneE1, SceneE2, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), cue('The', 2, 1), S(3), S(4), cue('Skin', 4), S(5), S(6), S(7), end];
