import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// accent for this topic: map lilac (the "face map")
const LIL = '#C9B6FF';
const LIL_HOT = '#ECE4FF';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="lilGlow">
        <stop offset="0" stopColor={LIL} stopOpacity="0.7" />
        <stop offset="1" stopColor={LIL} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pimG" cx="0.4" cy="0.32">
        <stop offset="0" stopColor="#FBE0DA" />
        <stop offset="0.55" stopColor="#EBA3A6" />
        <stop offset="1" stopColor="#C9606F" />
      </radialGradient>
      <linearGradient id="gelG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF1C2" />
        <stop offset="1" stopColor={C.oil} />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.16}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#lilGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={LIL_HOT} />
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

// one pimple seen from above
const Pim: React.FC<{x: number; y: number; r?: number; k?: number}> = ({x, y, r = 14, k = 1}) =>
  k > 0.02 ? (
    <g transform={`translate(${x} ${y}) scale(${0.4 + 0.6 * k})`} opacity={k}>
      <circle r={r * 2} fill="#E9505F" opacity={0.35} filter="url(#blur4)" />
      <circle r={r} fill="url(#pimG)" />
      <circle cy={-r * 0.1} r={r * 0.32} fill="#FBF0E4" opacity={0.9} />
    </g>
  ) : null;

// zones in face coordinates (face centre = 0,0; face rx 270, ry 360)
const Z = {
  forehead: {x: 0, y: -235, rx: 170, ry: 70},
  cheekL: {x: -150, y: 50, rx: 80, ry: 80},
  cheekR: {x: 150, y: 50, rx: 80, ry: 80},
  chin: {x: 0, y: 285, rx: 120, ry: 55},
};
const SPOTS = {
  forehead: [[-90, -240], [-20, -215], [60, -250], [110, -220]],
  cheekL: [[-170, 30], [-130, 80], [-160, 100]],
  cheekR: [[150, 20], [180, 75], [120, 90]],
  chin: [[-60, 280], [10, 300], [70, 275], [-20, 320]],
  jawL: [[-215, 210], [-180, 260]],
  jawR: [[215, 210], [180, 262]],
};
type SpotKey = keyof typeof SPOTS;

const FaceIllo: React.FC<{cx: number; cy: number; sc?: number; id: string; s: number; spots?: Partial<Record<SpotKey, number>>; red?: number; children?: React.ReactNode; glands?: number}> = ({cx, cy, sc = 1, id, s, spots = {}, red = 0.15, children, glands = 0}) => (
  <g transform={`translate(${cx} ${cy}) scale(${sc})`}>
    <ellipse cx={0} cy={40} rx={360} ry={450} fill={C.goldHot} opacity={0.07} filter="url(#blur30)" />
    {/* neck */}
    <path d="M-110 300 L -120 520 L 120 520 L 110 300 Z" fill="#D9A29E" />
    <clipPath id={id}>
      <ellipse cx={0} cy={0} rx={270} ry={360} />
    </clipPath>
    <g clipPath={`url(#${id})`}>
      <SkinMacro cx={0} cy={0} r={0} shape="rect" w={560} h={740} seed={5} redness={red} rim="rgba(0,0,0,0)" />
      <ellipse cx={-80} cy={-140} rx={200} ry={240} fill="#fff" opacity={0.08} filter="url(#blur30)" />
      <ellipse cx={0} cy={380} rx={300} ry={120} fill="#8E4257" opacity={0.18} filter="url(#blur30)" />
    </g>
    <ellipse cx={0} cy={0} rx={270} ry={360} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={3} />
    {/* hair */}
    <path d="M-285 -60 C -300 -330, -150 -420, 0 -415 C 150 -420, 300 -330, 285 -60 C 270 -200, 200 -300, 0 -300 C -200 -300, -270 -200, -285 -60 Z" fill="#4A2431" />
    {/* features (minimal, eyes closed) */}
    <g stroke="#7A3A4A" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.85}>
      <path d="M-150 -95 q 50 -22 100 0" />
      <path d="M50 -95 q 50 -22 100 0" />
      <path d="M-140 -40 q 40 22 80 0" />
      <path d="M60 -40 q 40 22 80 0" />
      <path d="M0 -20 L -16 90 q 16 12 32 0" />
      <path d="M-60 170 q 60 30 120 0" strokeWidth={9} />
    </g>
    {glands > 0 &&
      Array.from({length: 26}).map((_, i) => {
        const a = rand(i * 3 + 1) * Math.PI * 2;
        const rr = Math.sqrt(rand(i * 7 + 3));
        const x = Math.cos(a) * rr * 230;
        const y = Math.sin(a) * rr * 320;
        const pulse = 0.6 + 0.4 * Math.sin(s * 3 + i);
        return (
          <g key={i} opacity={clamp(glands * 26 - i * 0.6) * pulse}>
            <circle cx={x} cy={y} r={22} fill={C.oil} opacity={0.35} filter="url(#blur4)" />
            <circle cx={x} cy={y} r={9} fill="url(#globule)" />
          </g>
        );
      })}
    {(Object.keys(spots) as SpotKey[]).map((k) =>
      SPOTS[k].map(([x, y], i) => <Pim key={`${k}${i}`} x={x} y={y} r={13} k={clamp((spots[k] ?? 0) * 1.6 - i * 0.15)} />),
    )}
    {children}
  </g>
);

// organ icons used by face maps
const Organ: React.FC<{kind: 'gut' | 'lungs' | 'hormone' | 'liver'; x: number; y: number; k: number; cross?: number}> = ({kind, x, y, k, cross = 0}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * k})`} opacity={k}>
      <circle r={62} fill="rgba(23,10,16,0.75)" stroke={LIL} strokeWidth={4} />
      <g stroke={LIL_HOT} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'gut' && <path d="M-26 -26 L 26 -26 Q 34 -26 34 -16 Q 34 -6 24 -6 L -24 -6 Q -34 -6 -34 4 Q -34 14 -24 14 L 24 14 Q 34 14 34 24 Q 30 32 18 30" />}
        {kind === 'lungs' && (
          <g>
            <path d="M0 -34 L 0 0 M0 0 L -12 10 M0 0 L 12 10" />
            <path d="M-10 -10 C -40 -10, -40 30, -34 34 C -24 38, -12 30, -10 20 Z" />
            <path d="M10 -10 C 40 -10, 40 30, 34 34 C 24 38, 12 30, 10 20 Z" />
          </g>
        )}
        {kind === 'hormone' && (
          <g>
            <polygon points={Array.from({length: 6}).map((_, j) => `${Math.cos((j * Math.PI) / 3) * 22},${Math.sin((j * Math.PI) / 3) * 22}`).join(' ')} />
            <path d="M22 0 L 40 0 M-22 0 L -40 0" />
          </g>
        )}
        {kind === 'liver' && <path d="M-36 -8 C -30 -30, 30 -34, 38 -14 C 30 14, -4 30, -30 16 Z" />}
      </g>
      {cross > 0 && <path d="M-50 -50 L 50 50 M50 -50 L -50 50" stroke={C.uvb} strokeWidth={10} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cross} />}
    </g>
  ) : null;

// the classic face map overlay: dashed zones + leader lines + organs
const FMX = W / 2;
const FMY = 1110;
const MAP = [
  {zone: Z.forehead, kind: 'gut' as const, label: 'GUT?', ox: 330, oy: -700},
  {zone: Z.cheekL, kind: 'lungs' as const, label: 'LUNGS?', ox: -600, oy: 60},
  {zone: Z.cheekR, kind: 'liver' as const, label: 'LIVER?', ox: 600, oy: 60},
  {zone: Z.chin, kind: 'hormone' as const, label: 'HORMONES?', ox: 560, oy: 470},
];
const FaceMap: React.FC<{s: number; ks: number[]; cross?: number; fade?: number}> = ({s, ks, cross = 0, fade = 1}) => (
  <g transform={`translate(${FMX} ${FMY})`} opacity={fade}>
    {MAP.map((m, i) => {
      const k = ks[i] ?? 0;
      if (k <= 0.01) return null;
      const lx = m.ox * 0.62;
      const ly = m.oy * 0.62;
      return (
        <g key={i}>
          <ellipse cx={m.zone.x} cy={m.zone.y} rx={m.zone.rx} ry={m.zone.ry} fill={LIL} fillOpacity={0.16 * k} stroke={LIL} strokeWidth={4} strokeDasharray="12 9" opacity={k} strokeDashoffset={-s * 30} />
          <path d={`M${m.zone.x + (m.ox > 0 ? m.zone.rx * 0.7 : m.ox < 0 ? -m.zone.rx * 0.7 : 0)} ${m.zone.y + (m.oy < 0 ? -m.zone.ry : m.oy > 200 ? m.zone.ry * 0.6 : 0)} L ${lx} ${ly}`} stroke={LIL} strokeWidth={3} opacity={0.8 * k} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
          <Organ kind={m.kind} x={lx} y={ly} k={k} cross={cross} />
          <text x={lx} y={ly + 96} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={LIL_HOT} letterSpacing={2} opacity={k * (1 - 0.5 * cross)}>
            {m.label}
          </text>
        </g>
      );
    })}
  </g>
);

// =============== A: hook — chin = hormones? forehead = gut? ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tChin = cue('chin');
  const tHorm = cue('hormones,');
  const tFore = cue('forehead');
  const tGut = cue('gut?');
  const push = 1.04 + 0.06 * ease(prog(s, 0, S(1)));
  const k = (t: number) => ease(prog(s, t - 0.3, t + 0.25));
  const base = 0.5;
  const ks = [Math.max(base, k(tFore)), base, base, Math.max(base, k(tHorm))];
  return (
    <Svg cam={camZoom(push, W / 2, FMY)}>
      <Bg s={s} seed={5} cy={FMY} glow={0.18} />
      <FaceIllo cx={FMX} cy={FMY} sc={0.92} id="faceA" s={s} spots={{chin: 0.35 + 0.65 * k(tChin), forehead: 0.3 + 0.7 * k(tFore)}} />
      <g transform={`translate(${FMX} ${FMY}) scale(0.92) translate(${-FMX} ${-FMY})`}>
        <FaceMap s={s} ks={ks} />
      </g>
      {/* scanning ring that hunts for "the meaning" */}
      <circle cx={FMX + 230 * Math.sin(s * 1.4)} cy={FMY + 180 * Math.cos(s * 1.1)} r={70} fill="none" stroke={LIL_HOT} strokeWidth={4} opacity={0.55 * (1 - k(tGut))} />
    </Svg>
  );
};

// =============== B: face mapping is all over your feed — most dermatologists don't use organ maps ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tFeed = cue('feed.');
  const tDerm = cue('dermatologists');
  const tMaps = cue('maps.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const feed = ease(prog(s, tFeed - 0.8, tFeed + 0.2));
  const derm = ease(prog(s, tDerm - 0.3, tDerm + 0.3));
  const cross = ease(prog(s, tDerm - 0.1, tDerm + 0.4));
  const scroll = (s - t0) * 140 * (0.4 + feed);
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={13} cy={1100} glow={0.14} />
      <g opacity={inK}>
        {/* phone */}
        <rect x={260} y={610} width={560} height={1010} rx={70} fill="#1F1218" stroke="rgba(238,221,226,0.6)" strokeWidth={6} />
        <clipPath id="phoneB">
          <rect x={285} y={650} width={510} height={940} rx={46} />
        </clipPath>
        <g clipPath="url(#phoneB)">
          <rect x={285} y={650} width={510} height={940} fill="#2E1A24" />
          {Array.from({length: 6}).map((_, i) => {
            const y = 640 + i * 420 - (scroll % 420);
            const hot = i % 2 === 0;
            return (
              <g key={i} transform={`translate(540 ${y + 190})`}>
                <rect x={-230} y={-190} width={460} height={390} rx={26} fill="#3B2430" />
                <g transform="scale(0.36)">
                  <ellipse cx={0} cy={0} rx={270} ry={360} fill="#E9BDB4" />
                  <path d="M-285 -60 C -300 -330, -150 -420, 0 -415 C 150 -420, 300 -330, 285 -60 C 270 -200, 200 -300, 0 -300 C -200 -300, -270 -200, -285 -60 Z" fill="#4A2431" />
                  {[Z.forehead, Z.cheekL, Z.cheekR, Z.chin].map((z, j) => (
                    <ellipse key={j} cx={z.x} cy={z.y} rx={z.rx} ry={z.ry} fill={[LIL, C.gold, C.uvb, C.water][(j + i) % 4]} opacity={0.6} />
                  ))}
                </g>
                <rect x={-200} y={150} width={hot ? 260 : 200} height={16} rx={8} fill={C.blush} opacity={0.5} />
                <g transform="translate(180 -150)">
                  <path d="M0 10 C -20 -10, -30 -20, -15 -30 C -5 -36, 0 -28, 0 -24 C 0 -28, 5 -36, 15 -30 C 30 -20, 20 -10, 0 10 Z" fill={C.uvb} />
                </g>
              </g>
            );
          })}
        </g>
        <rect x={470} y={628} width={140} height={14} rx={7} fill="#000" opacity={0.6} />
      </g>
      {/* verdict */}
      {cross > 0 && (
        <g transform={`translate(${W / 2} 1100) rotate(-10) scale(${1.5 - 0.5 * cross})`} opacity={cross}>
          <rect x={-300} y={-90} width={600} height={180} rx={26} fill="rgba(23,10,16,0.82)" stroke={LIL} strokeWidth={10} />
          <text y={-16} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={LIL} letterSpacing={4}>
            MOST DERMATOLOGISTS
          </text>
          <text y={58} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={56} fill={LIL_HOT} letterSpacing={4}>
            DON'T MAP
          </text>
        </g>
      )}
      <Pill x={W / 2} y={545} k={Math.max(feed, 0.6 * inK) * (1 - cross)} text="#FACEMAPPING" color={C.plum} fill={LIL} size={36} />
      <CiteB text="Dr. Amy Kassouf, dermatologist · Cleveland Clinic, 2022" k={derm} y={1680} />
    </Svg>
  );
};

// =============== C: every pimple starts the same way: oil + dead skin plug a pore → inflamed ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tOil = cue('Oil');
  const tPlug = cue('plug');
  const tInf = cue('inflamed.');
  const top = 1080;
  const fx = W / 2;
  const y0 = surfY(fx, top);
  const push = 1.02 + 0.07 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const oil = ease(prog(s, tOil - 0.4, tOil + 0.4));
  const plug = ease(prog(s, tPlug - 0.4, tPlug + 0.4));
  const inf = ease(prog(s, tInf - 0.9, tInf));
  return (
    <Svg cam={camZoom(push, fx, 1200)}>
      <Bg s={s} seed={23} cy={850} glow={0.12} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={12} follicles={[fx]} flush={0.6 * inf} />
        {/* oil rising up the canal */}
        {Array.from({length: 7}).map((_, i) => {
          const ph = (s * 0.4 + i / 7) % 1;
          const y = top + 380 - ph * 330 * (1 - 0.5 * plug);
          return <circle key={i} cx={fx + Math.sin(ph * 8 + i) * 6} cy={y} r={12 * (1 - 0.3 * ph)} fill="url(#globule)" opacity={oil * (ph < 0.85 ? 1 : (1 - ph) * 6.6)} />;
        })}
        {/* dead-skin plug */}
        {plug > 0 && (
          <g opacity={plug}>
            {Array.from({length: 6}).map((_, i) => (
              <rect key={i} x={fx - 30 + (i % 2) * 6} y={y0 + 6 + i * 16 - 20 * (1 - plug)} width={56 - (i % 3) * 4} height={13} rx={6} fill="#F7E9CF" stroke="#C9A47E" strokeWidth={1.5} />
            ))}
          </g>
        )}
        {inf > 0 && (
          <g>
            <ellipse cx={fx} cy={y0 + 120} rx={190 * inf} ry={230 * inf} fill="#FF4F5E" opacity={0.3 * inf} filter="url(#blur30)" />
            <path d={`M${fx - 150} ${y0 + 2} Q ${fx} ${y0 - 130 * inf} ${fx + 150} ${y0 + 2} Z`} fill="#EBA3A6" stroke="#FFF6F2" strokeWidth={4} opacity={inf} />
            <circle cx={fx} cy={y0 - 50 * inf} r={24 * inf} fill="#FBF0E4" opacity={inf} />
          </g>
        )}
      </g>
      <Label x={70} y={top + 330} text="OIL GLAND" size={24} anchor="start" k={oil * (1 - inf)} color={C.goldHot} />
      <Pill x={W / 2} y={640} k={ease(prog(s, t0 - 0.2, t0 + 0.3)) * (1 - ease(prog(s, tOil - 0.5, tOil - 0.2)))} text="SAME START, ANY ZONE" color={C.blush} size={34} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tOil - 0.2, tOil + 0.2)) * (1 - ease(prog(s, tInf - 0.9, tInf - 0.6)))} text="OIL + DEAD SKIN → PLUG" color={C.plum} fill={LIL} size={34} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tInf - 0.6, tInf - 0.2))} text="INFLAMED" color={C.uvb} size={40} />
    </Svg>
  );
};

// =============== D: hormones do play a part — chin can flare with the cycle — but they drive oil glands across the whole face ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tPart = cue('part,');
  const tChin = cue('chin', 3);
  const tCycle = cue('cycle.');
  const tDrive = cue('drive');
  const tWhole = cue('whole', 3);
  const push = 1.06 - 0.06 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const part = ease(prog(s, t0 - 0.5, t0 + 0.1)) + 0 * tPart;
  const chin = ease(prog(s, tChin - 0.3, tChin + 0.3));
  const cyc = ease(prog(s, tCycle - 0.6, tCycle + 0.2));
  const glands = ease(prog(s, tDrive - 0.3, tWhole + 0.3));
  const whole = ease(prog(s, tWhole - 0.3, tWhole + 0.3));
  const day = Math.floor((s * 6) % 28);
  return (
    <Svg cam={camZoom(push, W / 2, FMY)}>
      <Bg s={s} seed={33} cy={FMY} glow={0.12 + 0.15 * whole} />
      <g opacity={inK}>
        <FaceIllo cx={FMX} cy={FMY} sc={0.92} id="faceD" s={s} glands={glands} red={0.1 + 0.15 * glands} spots={{chin: chin * (1 - 0.6 * whole)}} />
        {/* chin zone highlight */}
        <g transform={`translate(${FMX} ${FMY + 262})`} opacity={chin * (1 - glands)}>
          <ellipse rx={130} ry={70} fill={LIL} fillOpacity={0.15} stroke={LIL} strokeWidth={5} strokeDasharray="12 9" strokeDashoffset={-s * 30} />
        </g>
        {/* hormone messengers coming up from below */}
        {Array.from({length: 16}).map((_, i) => {
          const ph = (s * 0.35 + rand(i * 3)) % 1;
          const tx = (rand(i * 7) - 0.5) * 420 * (0.25 + 0.75 * glands);
          const ty = glands > 0.3 ? (rand(i * 11) - 0.5) * 560 : 260;
          const x = FMX + tx * ph;
          const y = 1750 + (FMY + ty - 1750) * ph;
          return (
            <g key={i} opacity={part * (1 - ph * 0.5)}>
              <circle cx={x} cy={y} r={11} fill={LIL_HOT} />
              <circle cx={x} cy={y} r={24} fill={LIL} opacity={0.35} filter="url(#blur4)" />
            </g>
          );
        })}
        {whole > 0 && <ellipse cx={FMX} cy={FMY} rx={270 * 0.92 + 30} ry={360 * 0.92 + 30} fill="none" stroke={LIL} strokeWidth={6} opacity={whole * (0.6 + 0.4 * Math.sin(s * 4))} />}
      </g>
      {/* cycle ring */}
      <g transform="translate(880 720)" opacity={cyc * (1 - whole)}>
        <circle r={105} fill="rgba(23,10,16,0.7)" stroke="rgba(238,221,226,0.3)" strokeWidth={3} />
        {Array.from({length: 28}).map((_, i) => {
          const a = (i / 28) * Math.PI * 2 - Math.PI / 2;
          const on = i === day;
          const late = i >= 21;
          return <circle key={i} cx={Math.cos(a) * 80} cy={Math.sin(a) * 80} r={on ? 10 : 6} fill={on ? C.white : late ? LIL : 'rgba(238,221,226,0.45)'} />;
        })}
        <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={2}>CYCLE</text>
      </g>
      <Pill x={W / 2} y={560} k={part * (1 - chin)} text="HORMONES PLAY A PART" color={C.blush} size={34} />
      <Pill x={W / 2} y={560} k={chin * (1 - glands)} text="CHIN CAN FLARE WITH YOUR CYCLE" color={C.plum} fill={LIL} size={30} />
      <Pill x={W / 2} y={560} k={glands} text="OIL GLANDS: WHOLE FACE" color={C.plum} fill={LIL} size={34} />
      <CiteB text="Ju et al., Clin Dermatol, 2017 · Cleveland Clinic (Kassouf), 2022" k={inK} y={1660} />
    </Svg>
  );
};

// =============== E1/E2: 374 women with adult acne — 90% several zones; only 11% jawline alone ===============
const Donut: React.FC<{x: number; y: number; v: number; k: number; label: string; sub: string; hot?: boolean; children?: React.ReactNode}> = ({x, y, v, k, label, sub, hot, children}) => (
  <g transform={`translate(${x} ${y})`} opacity={k}>
    <circle r={190} fill="rgba(23,10,16,0.55)" />
    <circle r={170} fill="none" stroke="rgba(238,221,226,0.18)" strokeWidth={30} />
    <circle r={170} fill="none" stroke={hot ? LIL : C.blush} strokeWidth={30} strokeLinecap="round" transform="rotate(-90)" pathLength={1} strokeDasharray={`${v} 1`} />
    {children}
    <text y={270} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={70} fill={C.white}>
      {label}
    </text>
    <text y={318} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
      {sub}
    </text>
  </g>
);
const MiniFace: React.FC<{zones: SpotKey[]; s: number; id: string}> = ({zones, s, id}) => (
  <g transform="scale(0.36)">
    <FaceIllo cx={0} cy={0} id={id} s={s} spots={Object.fromEntries(zones.map((z) => [z, 1]))} />
  </g>
);

export const SceneE1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t374 = cue('374');
  const t90 = cue('90%');
  const tZones = cue('zones');
  const push = 1 + 0.05 * ease(prog(s, t0, cue('Only', 4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const ring = easeOut(prog(s, t90 - 0.05, t90 + 0.55));
  const pct = Math.round(90 * ring);
  const lit = ease(prog(s, tZones - 0.4, tZones + 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} cy={1100} glow={0.12 + 0.2 * lit} />
      <g transform="translate(540 1000) scale(1.25) translate(-540 -1000)"><Donut x={W / 2} y={1000} v={0.9 * ring} k={inK} label={ring > 0.01 ? `${pct}%` : ''} sub="SEVERAL ZONES AT ONCE" hot={lit > 0.5}>
        <MiniFace zones={['forehead', 'cheekL', 'cheekR', 'chin', 'jawL']} s={s} id="mfE1" />
      </Donut></g>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 - 0.2, t0 + 0.3))} text="374 WOMEN · ADULT ACNE" color={C.blush} size={34} />
      <CiteB text="Dréno et al., J Eur Acad Dermatol Venereol, 2015 · 374 women, 25+" k={inK} y={1660} />
    </Svg>
  );
};

export const SceneE2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('Only', 4);
  const t11 = cue('11%');
  const tJaw = cue('jawline');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const ring = easeOut(prog(s, t11 - 0.6, t11 + 0.1));
  const pct = Math.round(11 * ring);
  const jaw = ease(prog(s, tJaw - 0.3, tJaw + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={57} cy={1100} glow={0.12} />
      <g opacity={inK}>
        <g transform="translate(290 1000) scale(0.8)">
          <Donut x={0} y={0} v={0.9} k={1} label="90%" sub="SEVERAL ZONES" />
          <g transform="scale(1)">
            <MiniFace zones={['forehead', 'cheekL', 'cheekR', 'chin', 'jawL']} s={s} id="mfE2a" />
          </g>
        </g>
        <g transform="translate(790 1000) scale(0.8)">
          <Donut x={0} y={0} v={0.112 * ring} k={1} label={ring > 0.01 ? `${pct}%` : ''} sub="JAWLINE ONLY" hot>
            <MiniFace zones={['jawL', 'jawR']} s={s} id="mfE2b" />
          </Donut>
        </g>
      </g>
      <Pill x={W / 2} y={560} k={inK} text="ONE ZONE ALONE IS RARE" color={C.plum} fill={LIL} size={34} />
      <CiteB text="Dréno et al., J Eur Acad Dermatol Venereol, 2015 · 374 women, 25+" k={inK} y={1660} />
    </Svg>
  );
};

// =============== F1: clues — oily hair products clog pores along the hairline ===============
export const SceneF1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tClue = cue('clues.');
  const tOily = cue('Oily');
  const tHair = cue('hairline,');
  const push = 1.02 + 0.08 * ease(prog(s, t0, cue('helmet')));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const clue = ease(prog(s, tClue - 0.4, tClue + 0.2));
  const gel = ease(prog(s, tOily - 0.3, tHair));
  const bumps = ease(prog(s, tHair - 0.5, tHair + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 900)}>
      <Bg s={s} seed={63} cy={1000} glow={0.12} />
      <g opacity={inK}>
        <FaceIllo cx={FMX} cy={1150} sc={1.0} id="faceF1" s={s} spots={{forehead: bumps}} />
        {/* gel dripping from the hair onto the hairline */}
        {gel > 0 &&
          [-160, -90, -20, 50, 120, 180].map((dx, i) => {
            const ph = (s * 0.5 + i * 0.17) % 1;
            const x = FMX + dx;
            const y0 = 1150 - 300 + Math.abs(dx) * 0.12;
            return (
              <g key={i} opacity={gel}>
                <ellipse cx={x} cy={y0 - 6} rx={26} ry={12} fill="url(#gelG)" opacity={0.9} />
                <path d={`M${x - 8} ${y0} q 8 ${30 + 40 * ph} 16 0`} fill={C.oil} opacity={0.85} />
              </g>
            );
          })}
        {/* magnifier on the hairline */}
        <g transform={`translate(${FMX + 230} ${1150 - 260})`} opacity={clue}>
          <circle r={95} fill="rgba(255,255,255,0.1)" stroke={C.goldHot} strokeWidth={10} />
          <path d="M66 66 L 130 130" stroke={C.goldHot} strokeWidth={22} strokeLinecap="round" />
        </g>
        {/* product bottle */}
        <g transform={`translate(${170} ${700}) rotate(-20)`} opacity={gel}>
          <rect x={-46} y={-60} width={92} height={150} rx={22} fill={C.gold} />
          <rect x={-22} y={-96} width={44} height={40} rx={8} fill={C.blush} />
          <rect x={-30} y={-20} width={60} height={60} rx={10} fill="#fff" opacity={0.5} />
        </g>
      </g>
      <Pill x={W / 2} y={560} k={clue * (1 - gel)} text="LOCATION CAN GIVE CLUES" color={C.blush} size={34} />
      <Pill x={W / 2} y={560} k={gel} text="HAIR PRODUCTS → HAIRLINE" color={C.plum} fill={LIL} size={34} />
      <CiteB text="American Academy of Dermatology (accessed 2026) · hair care & sports gear" k={inK} y={1660} />
    </Svg>
  );
};

// =============== F2: helmet straps cause breakouts where they rub ===============
export const SceneF2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('helmet');
  const tStrap = cue('straps');
  const tRub = cue('rub.');
  const push = 1.06 - 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const strap = ease(prog(s, t0 - 0.3, tStrap + 0.3));
  const rub = ease(prog(s, tRub - 0.6, tRub + 0.3));
  const jig = Math.sin(s * 9) * 8 * strap;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={67} cy={1100} glow={0.12} />
      <g opacity={inK}>
        <FaceIllo cx={FMX} cy={1150} sc={1.0} id="faceF2" s={s} spots={{jawL: rub, jawR: rub, chin: rub * 0.7}} />
        {/* helmet shell */}
        <g opacity={strap} transform={`translate(0 ${-60 * (1 - strap)})`}>
          <path d={`M${FMX - 330} ${1150 - 80} C ${FMX - 340} ${1150 - 520}, ${FMX + 340} ${1150 - 520}, ${FMX + 330} ${1150 - 80} L ${FMX + 280} ${1150 - 60} C ${FMX + 260} ${1150 - 300}, ${FMX - 260} ${1150 - 300}, ${FMX - 280} ${1150 - 60} Z`} fill="#6A4A6E" stroke={C.blush} strokeWidth={4} />
          <path d={`M${FMX - 250} ${1150 - 380} Q ${FMX} ${1150 - 470} ${FMX + 250} ${1150 - 380}`} stroke="#fff" strokeWidth={10} opacity={0.25} fill="none" strokeLinecap="round" />
          {/* chin strap */}
          <path d={`M${FMX - 300} ${1150 - 70} C ${FMX - 260 + jig} ${1150 + 260}, ${FMX - 120 + jig} ${1150 + 340}, ${FMX + jig} ${1150 + 345} C ${FMX + 120 + jig} ${1150 + 340}, ${FMX + 260 + jig} ${1150 + 260}, ${FMX + 300} ${1150 - 70}`} stroke="#2A1820" strokeWidth={30} fill="none" strokeLinecap="round" />
          <path d={`M${FMX - 300} ${1150 - 70} C ${FMX - 260 + jig} ${1150 + 260}, ${FMX - 120 + jig} ${1150 + 340}, ${FMX + jig} ${1150 + 345} C ${FMX + 120 + jig} ${1150 + 340}, ${FMX + 260 + jig} ${1150 + 260}, ${FMX + 300} ${1150 - 70}`} stroke={LIL} strokeWidth={6} fill="none" strokeDasharray="14 12" opacity={0.8} />
        </g>
        {/* friction marks */}
        {rub > 0 &&
          [[-230, 230], [230, 230], [0, 360]].map(([dx, dy], i) => (
            <g key={i} opacity={rub * (0.5 + 0.5 * Math.sin(s * 10 + i))}>
              <path d={`M${FMX + dx - 30} ${1150 + dy + 30} l 20 -10 M${FMX + dx + 10} ${1150 + dy + 40} l 20 -10`} stroke={C.uvb} strokeWidth={6} strokeLinecap="round" />
            </g>
          ))}
      </g>
      <Pill x={W / 2} y={560} k={strap * (1 - rub)} text="HELMET & CHIN STRAPS" color={C.blush} size={34} />
      <Pill x={W / 2} y={560} k={rub} text="BREAKOUTS WHERE THEY RUB" color={C.plum} fill={LIL} size={34} />
      <CiteB text="American Academy of Dermatology (accessed 2026) · hair care & sports gear" k={inK} y={1660} />
    </Svg>
  );
};

// =============== G: check what touches that spot; wash off hair products; clean what rubs; care for the whole face ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tCheck = cue('check');
  const tWash = cue('Wash');
  const tClean = cue('clean');
  const tCare = cue('care');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const base = 0.6 * inK;
  const active = s < tWash - 0.2 ? 0 : s < tClean - 0.2 ? 1 : s < tCare - 0.2 ? 2 : 3;
  const care = k(tCare);
  const touch = s < tWash ? 1 : 0;
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={69} cy={1200} glow={0.14 + 0.15 * care} />
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <g opacity={inK}>
        <FaceIllo cx={FMX} cy={1250} sc={0.78} id="faceG" s={s} spots={{forehead: 0.6 * (1 - care), jawL: 0.6 * (1 - care), jawR: 0.6 * (1 - care)}} red={0.15 * (1 - care)} />
        {/* touch points: phone, hair, strap, pillow */}
        {touch > 0 &&
          [[-300, -240], [300, 60], [-290, 160], [0, -400]].map(([dx, dy], i) => {
            const kk = ease(prog(s, tCheck - 0.3 + i * 0.12, tCheck + 0.2 + i * 0.12));
            return <circle key={i} cx={FMX + dx * 0.78} cy={1250 + dy * 0.78} r={34 + 6 * Math.sin(s * 4 + i)} fill="none" stroke={LIL} strokeWidth={5} opacity={kk} />;
          })}
        {care > 0 && <ellipse cx={FMX} cy={1250} rx={240 * care} ry={320 * care} fill="#FFF7F2" opacity={0.18 * care} />}
        {care > 0 && <ellipse cx={FMX} cy={1250} rx={250} ry={330} fill="none" stroke={C.goldHot} strokeWidth={6} opacity={care * 0.8} />}
      </g>
      <Tile x={235} y={660} k={active === 0 ? k(tCheck) : 0.55} base={base} label="WHAT TOUCHES IT" sc={0.9}>
        <g>
          <circle cx={-8} cy={-8} r={34} fill="none" stroke={C.blush} strokeWidth={8} />
          <path d="M18 18 L 46 46" stroke={C.blush} strokeWidth={12} strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={540} y={660} k={active === 1 ? k(tWash) : active > 1 ? 0.55 : 0} base={base} label="WASH IT OFF" sc={0.9}>
        <g>
          <rect x={-30} y={-40} width={60} height={90} rx={14} fill={C.gold} />
          <rect x={-14} y={-62} width={28} height={24} rx={6} fill={C.blush} />
          <path d="M40 -20 q 10 16 0 26 M54 0 q 10 16 0 26" stroke={C.water} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={845} y={660} k={active === 2 ? k(tClean) : active > 2 ? 0.55 : 0} base={base} label="CLEAN WHAT RUBS" sc={0.9}>
        <g>
          <rect x={-56} y={-30} width={112} height={64} rx={22} fill={C.blush} />
          <path d="M-30 -50 l 8 -14 l 8 14 M20 -56 l 6 -10 l 6 10" stroke={C.goldHot} strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      </Tile>
      <Pill x={W / 2} y={1590} k={care} text="CARE FOR THE WHOLE FACE" color={C.plum} fill={LIL} size={32} />
    </Svg>
  );
};

// =============== H: loop — not a map of your organs; the pattern is worth watching; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tOrg = cue('organs.');
  const tPat = cue('pattern');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const cross = ease(prog(s, tOrg - 0.6, tOrg + 0.1));
  const mapOut = ease(prog(s, tPat - 0.6, tPat - 0.1));
  const pat = ease(prog(s, tPat - 0.2, tPat + 0.6));
  const scan = prog(s, tPat, tGlowi - 0.1);
  const sy = FMY - 340 + 680 * scan;
  return (
    <>
      <Svg cam={camZoom(push, W / 2, FMY)}>
        <g opacity={fade}>
          <Bg s={s} seed={5} cy={FMY} glow={0.2} />
          <FaceIllo cx={FMX} cy={FMY} sc={0.92} id="faceH" s={s} spots={{chin: 1, forehead: 1, jawL: pat}} />
          <g transform={`translate(${FMX} ${FMY}) scale(0.92) translate(${-FMX} ${-FMY})`}>
            <FaceMap s={s} ks={[1, 1, 1, 1]} cross={cross} fade={1 - mapOut} />
          </g>
          {/* breakout pattern over time: dated markers */}
          {pat > 0 &&
            [
              [-90, -240, 'WK 1'],
              [10, 300, 'WK 2'],
              [-215, 210, 'WK 3'],
            ].map(([x, y, t], i) => {
              const kk = clamp(pat * 3 - i);
              const X = FMX + (x as number) * 0.92;
              const Y = FMY + (y as number) * 0.92;
              return (
                <g key={i} opacity={kk}>
                  <circle cx={X} cy={Y} r={30} fill="none" stroke={LIL} strokeWidth={5} />
                  <text x={X + (i === 2 ? -50 : 50)} y={Y + 10} textAnchor={i === 2 ? 'end' : 'start'} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={LIL_HOT}>
                    {t}
                  </text>
                </g>
              );
            })}
          {scan > 0 && scan < 1 && (
            <g>
              <rect x={FMX - 280} y={sy - 3} width={560} height={6} fill={C.blush} opacity={0.9} />
              <rect x={FMX - 280} y={sy - 50} width={560} height={100} fill={C.blush} opacity={0.22} filter="url(#blur12)" />
            </g>
          )}
          <Pill x={W / 2} y={1620 - 40} k={ease(prog(s, t0, t0 + 0.4)) * (1 - ease(prog(s, tPat - 0.6, tPat - 0.3)))} text="NOT A MAP OF YOUR ORGANS" color={C.blush} size={30} />
          <Pill x={W / 2} y={1620 - 40} k={ease(prog(s, tPat - 0.3, tPat + 0.1)) * (1 - cardK)} text="WATCH THE PATTERN" color={C.plum} fill={LIL} size={34} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE1, SceneE2, SceneF1, SceneF2, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), cue('Only', 4), S(5), cue('helmet'), S(6), S(7), end];
