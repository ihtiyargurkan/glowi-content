// Shared drawn props for Glowi explainers (2026-12-21): textured hand, face (child→adult morph, winter outfit), faucet, vessel, cushions, wind, snow.
import React from 'react';
import {C, W, H, clamp, ease, rand} from './theme';
import {Defs, Bokeh} from './parts';

export const mix = (a: number, b: number, k: number) => a + (b - a) * k;

export const Svg: React.FC<{children: React.ReactNode; cam?: string; accent: string}> = ({children, cam, accent}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="accG">
        <stop offset="0" stopColor={accent} stopOpacity="0.6" />
        <stop offset="1" stopColor={accent} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="redG">
        <stop offset="0" stopColor="#F0455E" stopOpacity="0.85" />
        <stop offset="0.55" stopColor="#F0455E" stopOpacity="0.45" />
        <stop offset="1" stopColor="#F0455E" stopOpacity="0" />
      </radialGradient>
      <radialGradient id="goldG">
        <stop offset="0" stopColor={C.goldHot} stopOpacity="0.7" />
        <stop offset="1" stopColor={C.gold} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="steelG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8E7A84" />
        <stop offset="0.35" stopColor="#F6EDF0" />
        <stop offset="0.6" stopColor="#B9A4AE" />
        <stop offset="1" stopColor="#6F5A65" />
      </linearGradient>
      <linearGradient id="waterV" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8CCDE8" stopOpacity="0.75" />
        <stop offset="0.45" stopColor="#F1FBFF" stopOpacity="0.9" />
        <stop offset="1" stopColor="#7FC3E2" stopOpacity="0.75" />
      </linearGradient>
      <linearGradient id="cellG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBE3E0" />
        <stop offset="1" stopColor="#E0A6AB" />
      </linearGradient>
      <linearGradient id="padG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF0C4" />
        <stop offset="0.5" stopColor="#F4CC7C" />
        <stop offset="1" stopColor="#CF9440" />
      </linearGradient>
      <linearGradient id="tubeG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#D9BCC5" />
        <stop offset="0.35" stopColor="#FFF7F9" />
        <stop offset="1" stopColor="#CDA9B4" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

export const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number; bokeh?: string}> = ({s, seed, cy = 1050, glow = 0.3, bokeh = C.blush}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={840} fill={C.plum} opacity={0.85} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={620} ry={560} fill="url(#accG)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.55} color={bokeh} />
  </g>
);

export const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <rect x={W / 2 - text.length * 7.0 - 30} y={y - 32} width={text.length * 14.0 + 60} height={48} rx={24} fill="rgba(23,10,16,0.78)" />
      <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={25} fill={C.blush} opacity={0.95}>
        {text}
      </text>
    </g>
  ) : null;

export const Chip: React.FC<{x: number; y: number; text: string; k: number; color?: string; size?: number}> = ({x, y, text, k: k0, color = C.white, size = 30}) => {
  const k = clamp(k0 * 2 - 1); // a label swap (k / 1-k) never shows two labels at once
  if (k < 0.01) return null;
  const w = text.length * size * 0.7 + 52;
  return (
    <g opacity={k} transform={`translate(${x} ${y})`}>
      <rect x={-w / 2} y={-size * 1.05} width={w} height={size * 1.9} rx={size * 0.95} fill="rgba(23,10,16,0.82)" stroke={color} strokeWidth={2.5} />
      <text y={size * 0.27} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={size} fill={color} letterSpacing={2}>
        {text}
      </text>
    </g>
  );
};

export const Arrow: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; color: string; w?: number}> = ({x0, y0, x1, y1, k, color, w = 12}) => {
  if (k < 0.02) return null;
  const x = mix(x0, x1, k);
  const y = mix(y0, y1, k);
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <g opacity={clamp(k * 2)}>
      <line x1={x0} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${-w * 2.4} ${-w * 2.1} L 0 0 L ${-w * 2.4} ${w * 2.1}`} transform={`translate(${x} ${y}) rotate(${a})`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

// ---------------------------------------------------------------- HAND (back of a hand, fingers up). ~900 px tall at sc=1
const FINGERS = [
  {d: 'M-108 -110 C -118 -200 -130 -290 -140 -392', w: 88, tip: [-140, -392], pip: [-126, -262], rot: -6},
  {d: 'M-36 -130 C -38 -240 -42 -340 -46 -452', w: 92, tip: [-46, -452], pip: [-41, -300], rot: -2},
  {d: 'M42 -125 C 46 -230 52 -320 58 -420', w: 88, tip: [58, -420], pip: [51, -280], rot: 4},
  {d: 'M116 -90 C 128 -170 142 -240 158 -322', w: 74, tip: [158, -322], pip: [140, -212], rot: 11},
];
const THUMB = 'M-96 150 C -170 100 -226 20 -272 -92';
const PALM = 'M-150 -110 C -120 -170 120 -170 152 -90 C 172 0 168 120 122 230 C 100 280 -90 280 -112 230 C -160 120 -172 0 -150 -110 Z';
const HandShapes: React.FC<{stroke: string; fill: string; grow?: number}> = ({stroke, fill, grow = 0}) => (
  <g strokeLinecap="round" strokeLinejoin="round" fill="none">
    <path d="M-128 190 C -118 290 -100 330 -104 420 L -112 800 L 128 800 L 116 420 C 112 330 122 290 134 190 Z" fill={fill} stroke={stroke} strokeWidth={grow || 1} />
    <path d={PALM} fill={fill} stroke={stroke} strokeWidth={grow || 1} />
    <path d={THUMB} stroke={stroke} strokeWidth={98 + grow} />
    {FINGERS.map((f, i) => (
      <path key={i} d={f.d} stroke={stroke} strokeWidth={f.w + grow} />
    ))}
  </g>
);
const CRACKS = [
  [-108, -112, 1.1], [-34, -138, 1.3], [44, -132, 1.15], [116, -92, 0.95],
  [-126, -262, 0.8], [-41, -300, 0.9], [51, -280, 0.8], [140, -212, 0.7],
  [-60, 20, 1.0], [40, 60, 0.95], [100, 40, 0.8], [-20, 150, 0.8],
] as const;
export const Hand: React.FC<{id: string; x: number; y: number; sc?: number; rot?: number; crack?: number; red?: number; film?: number; scan?: number; glowRim?: string}> = ({id, x, y, sc = 1, rot = 0, crack = 0, red = 0, film = 0, scan = 0, glowRim}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <defs>
      <linearGradient id={`${id}sk`} gradientUnits="userSpaceOnUse" x1="-260" y1="-420" x2="240" y2="420">
        <stop offset="0" stopColor="#FAE0D6" />
        <stop offset="0.45" stopColor="#EFC2B6" />
        <stop offset="1" stopColor="#C98C88" />
      </linearGradient>
      <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-420} y={-560} width={840} height={1400}>
        <HandShapes stroke="#fff" fill="#fff" />
      </mask>
      <filter id={`${id}mot`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={3} seed={4} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.75  0 0 0 0 0.35  0 0 0 0 0.38  0 0 0 0.9 -0.32" />
      </filter>
      <filter id={`${id}gr`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.38" numOctaves={2} seed={9} />
        <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.25  0 0 0 0 0.28  0 0 0 0.6 -0.24" />
      </filter>
    </defs>
    {glowRim && (
      <g opacity={0.5} filter="url(#blur30)">
        <HandShapes stroke={glowRim} fill={glowRim} grow={60} />
      </g>
    )}
    <HandShapes stroke="#7E3F4E" fill="#7E3F4E" grow={12} />
    {/* fingers slightly shaded against each other */}
    <HandShapes stroke={`url(#${id}sk)`} fill={`url(#${id}sk)`} />
    <g mask={`url(#${id}m)`}>
      {/* finger side shading */}
      {FINGERS.map((f, i) => (
        <path key={i} d={f.d} transform={`translate(${f.w * 0.36} 0)`} stroke="#A9616B" strokeWidth={f.w * 0.3} opacity={0.28} fill="none" filter="url(#blur12)" />
      ))}
      <path d={THUMB} transform="translate(34 24)" stroke="#A9616B" strokeWidth={36} opacity={0.35} fill="none" filter="url(#blur12)" />
      {/* tendons */}
      {[[-96, -90, -40, 170], [-32, -110, -12, 190], [42, -105, 14, 190], [108, -70, 40, 170]].map(([a, b, c, d], i) => (
        <g key={i}>
          <path d={`M${a} ${b} L ${c} ${d}`} stroke="#FFF1EA" strokeWidth={16} opacity={0.3} filter="url(#blur4)" />
          <path d={`M${a + 18} ${b} L ${c + 14} ${d}`} stroke="#A9616B" strokeWidth={12} opacity={0.22} filter="url(#blur4)" />
        </g>
      ))}
      {/* knuckles */}
      {FINGERS.map((f, i) => {
        const [mx, my] = [[-108, -112], [-36, -138], [44, -130], [116, -92]][i];
        return (
          <g key={i}>
            <ellipse cx={mx} cy={my} rx={34} ry={26} fill="#E08A8C" opacity={0.35} filter="url(#blur12)" />
            <ellipse cx={mx - 6} cy={my - 8} rx={20} ry={12} fill="#FFF4EE" opacity={0.4} filter="url(#blur4)" />
            {[-12, 0, 11].map((dy) => (
              <path key={dy} d={`M${f.pip[0] - f.w * 0.3} ${f.pip[1] + dy} q ${f.w * 0.3} ${dy < 0 ? -10 : dy > 0 ? 10 : 2} ${f.w * 0.6} 0`} stroke="#B06A72" strokeWidth={2.6} fill="none" opacity={0.6} strokeLinecap="round" />
            ))}
            <path d={`M${mix(f.pip[0], f.tip[0], 0.55) - f.w * 0.26} ${mix(f.pip[1], f.tip[1], 0.55)} q ${f.w * 0.26} -6 ${f.w * 0.52} 0`} stroke="#B06A72" strokeWidth={2.4} fill="none" opacity={0.5} />
          </g>
        );
      })}
      <rect x={-420} y={-560} width={840} height={1400} filter={`url(#${id}mot)`} opacity={0.5} />
      {red > 0 && (
        <g opacity={red}>
          {CRACKS.map(([cx, cy, k], i) => (
            <ellipse key={i} cx={cx} cy={cy} rx={70 * k} ry={52 * k} fill="url(#redG)" opacity={0.6} />
          ))}
        </g>
      )}
      <rect x={-420} y={-560} width={840} height={1400} filter={`url(#${id}gr)`} opacity={0.65} />
      {/* cracks */}
      {crack > 0 &&
        CRACKS.map(([cx, cy, k], i) => {
          const g = ease(clamp(crack * 1.6 - i * 0.05));
          const j = (n: number) => (rand(i * 7 + n) - 0.5) * 16;
          const d = `M${cx - 34 * k} ${cy + j(1)} l ${16 * k} ${j(2) + 6} l ${18 * k} ${-10 + j(3)} l ${17 * k} ${9 + j(4)} l ${18 * k} ${-6 + j(5)} M${cx - 2 * k} ${cy + 2} l ${8 * k} ${22 * k} l ${-8 * k} ${16 * k}`;
          return (
            <g key={i} opacity={g}>
              <path d={d} stroke="#FFE9E2" strokeWidth={11 * k} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={0.55} transform="translate(0 3)" />
              <path d={d} stroke="#8E1F33" strokeWidth={6.5 * k * g} fill="none" strokeLinejoin="round" strokeLinecap="round" />
              <path d={d} stroke="#4E0F1D" strokeWidth={2.4 * k * g} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            </g>
          );
        })}
      {/* cream film sweeping down */}
      {film > 0 && (
        <g>
          <defs>
            <linearGradient id={`${id}fl`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#FFF8F4" stopOpacity="0.34" />
              <stop offset="0.62" stopColor="#FFF8F4" stopOpacity="0.34" />
              <stop offset="1" stopColor="#FFF8F4" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x={-420} y={-560} width={840} height={1300 * film} fill={`url(#${id}fl)`} />
          <path d="M-70 -60 C -30 -90 60 -90 100 -40" stroke="#fff" strokeWidth={26} opacity={0.45 * film} fill="none" strokeLinecap="round" filter="url(#blur12)" />
        </g>
      )}
      {scan > 0 && scan < 1 && (
        <g>
          <rect x={-420} y={-520 + 1000 * scan - 3} width={840} height={6} fill={C.blush} />
          <rect x={-420} y={-520 + 1000 * scan - 50} width={840} height={100} fill={C.blush} opacity={0.3} filter="url(#blur12)" />
        </g>
      )}
    </g>
    {/* nails */}
    {FINGERS.map((f, i) => (
      <g key={i} transform={`translate(${f.tip[0]} ${f.tip[1]}) rotate(${f.rot})`}>
        <rect x={-f.w * 0.27} y={-34} width={f.w * 0.54} height={52} rx={f.w * 0.24} fill="#F9D3CF" stroke="#C98489" strokeWidth={2.5} />
        <path d={`M${-f.w * 0.2} -20 Q 0 -40 ${f.w * 0.2} -20`} stroke="#fff" strokeWidth={7} opacity={0.8} fill="none" strokeLinecap="round" />
        <rect x={-f.w * 0.17} y={-14} width={6} height={24} rx={3} fill="#fff" opacity={0.6} />
      </g>
    ))}
    <g transform="translate(-270 -90) rotate(-28)">
      <rect x={-26} y={-36} width={50} height={54} rx={22} fill="#F9D3CF" stroke="#C98489" strokeWidth={2.5} />
      <path d="M-17 -22 Q -1 -40 15 -22" stroke="#fff" strokeWidth={7} opacity={0.8} fill="none" strokeLinecap="round" />
    </g>
  </g>
);

// ---------------------------------------------------------------- props
export const GelPump: React.FC<{x: number; y: number; sc?: number; accent: string; press?: number; label?: string; s: number}> = ({x, y, sc = 1, accent, press = 0, label = 'GEL', s}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={186} rx={130} ry={20} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <g transform={`translate(0 ${18 * press})`}>
      <rect x={-12} y={-250} width={24} height={90} fill="url(#steelG)" />
      <path d="M-34 -268 L 34 -268 Q 44 -268 44 -256 L 44 -240 L -100 -240 Q -112 -240 -112 -228 L -112 -214 L -128 -214 L -128 -236 Q -126 -268 -96 -268 Z" fill="#F4E6EA" stroke="#A98592" strokeWidth={3} />
    </g>
    <rect x={-44} y={-176} width={88} height={40} rx={10} fill="#D9BCC5" stroke="#A98592" strokeWidth={3} />
    <rect x={-105} y={-140} width={210} height={320} rx={42} fill="rgba(238,240,244,0.22)" stroke="rgba(255,255,255,0.75)" strokeWidth={4} />
    <rect x={-95} y={-90} width={190} height={260} rx={34} fill={accent} opacity={0.55} />
    {Array.from({length: 12}).map((_, i) => (
      <circle key={i} cx={-75 + rand(i * 3) * 150} cy={150 - ((rand(i * 5) * 220 + s * 14) % 220)} r={4 + rand(i) * 8} fill="#fff" opacity={0.4} />
    ))}
    <rect x={-70} y={-30} width={140} height={110} rx={18} fill="rgba(255,250,251,0.94)" />
    <text y={42} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={48} fill={C.plum} letterSpacing={2}>
      {label}
    </text>
    <rect x={-88} y={-120} width={16} height={250} rx={8} fill="#fff" opacity={0.4} />
  </g>
);

export const CreamTube: React.FC<{x: number; y: number; sc?: number; rot?: number; label?: string; squeeze?: number}> = ({x, y, sc = 1, rot = 0, label = 'CREAM', squeeze = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <path d={`M-90 -200 L 90 -200 C ${88 - 20 * squeeze} -40 80 60 52 130 L -52 130 C -80 60 ${-88 + 20 * squeeze} -40 -90 -200 Z`} fill="url(#tubeG)" stroke="#A98592" strokeWidth={3} />
    <rect x={-94} y={-222} width={188} height={34} rx={6} fill="#E3C8D0" stroke="#A98592" strokeWidth={3} />
    {Array.from({length: 11}).map((_, i) => (
      <line key={i} x1={-80 + i * 16} y1={-216} x2={-80 + i * 16} y2={-194} stroke="#A98592" strokeWidth={2} opacity={0.6} />
    ))}
    <rect x={-46} y={130} width={92} height={56} rx={10} fill={C.roseDeep} />
    <text y={-40} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={label.length > 5 ? 26 : 29} fill={C.plum} letterSpacing={1}>
      {label}
    </text>
    <rect x={-36} y={-20} width={72} height={6} rx={3} fill={C.rose} />
    <path d="M-70 -180 C -66 -60 -60 40 -44 110" stroke="#fff" strokeWidth={12} opacity={0.7} fill="none" strokeLinecap="round" />
  </g>
);

export const Faucet: React.FC<{x: number; y: number; sc?: number; s: number; flow?: number; len?: number; col?: number; pipe?: boolean}> = ({x, y, sc = 1, s, flow = 1, len = 420, col = 420, pipe = true}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    {flow > 0.01 && (
      <g opacity={flow}>
        <path d={`M-24 40 C -26 ${len * 0.4} -20 ${len * 0.7} -26 ${len} L 26 ${len} C 20 ${len * 0.7} 26 ${len * 0.4} 24 40 Z`} fill="url(#waterV)" />
        {Array.from({length: 5}).map((_, i) => {
          const ph = (s * 1.7 + i / 5) % 1;
          return <path key={i} d={`M${-12 + i * 6} ${50 + ph * (len - 90)} l 0 50`} stroke="#fff" strokeWidth={4} opacity={0.75 * Math.sin(ph * Math.PI)} strokeLinecap="round" />;
        })}
        {Array.from({length: 12}).map((_, i) => {
          const ph = (s * 1.5 + rand(i)) % 1;
          const a = -Math.PI * (0.1 + 0.8 * rand(i * 3));
          return <circle key={i} cx={Math.cos(a) * ph * 130} cy={len + Math.sin(a) * ph * 90 + ph * ph * 80} r={5 + rand(i * 7) * 6} fill="#D8F2FC" opacity={(1 - ph) * 0.9} />;
        })}
      </g>
    )}
    {pipe && (
      <g>
    <path d={"M0 40 L 0 -40 C 0 -150 70 -180 150 -180 C 240 -180 270 -130 270 -60 L 270 420".replace("420", String(col))} stroke="#5E4A55" strokeWidth={76} fill="none" strokeLinecap="butt" />
    <path d={"M0 40 L 0 -40 C 0 -150 70 -180 150 -180 C 240 -180 270 -130 270 -60 L 270 420".replace("420", String(col))} stroke="#BFAAB4" strokeWidth={62} fill="none" />
    <path d="M-12 34 L -12 -40 C -12 -160 66 -194 150 -194 C 246 -194 284 -140 284 -60" stroke="#FFF7FA" strokeWidth={14} fill="none" opacity={0.8} strokeLinecap="round" />
    <rect x={-42} y={24} width={84} height={26} rx={8} fill="url(#steelG)" stroke="#5E4A55" strokeWidth={3} />
    <rect x={254} y={-250} width={32} height={80} rx={12} fill="url(#steelG)" />
    <rect x={236} y={-274} width={110} height={34} rx={17} fill="url(#steelG)" stroke="#5E4A55" strokeWidth={3} />
      </g>
    )}
  </g>
);

export const Bubbles: React.FC<{s: number; x: number; y: number; w: number; h: number; n?: number; k: number; seed?: number}> = ({s, x, y, w, h, n = 26, k, seed = 1}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {Array.from({length: n}).map((_, i) => {
        const r = 14 + rand(i * 3 + seed) * 30;
        const cx = x + rand(i * 5 + seed) * w + Math.sin(s * 1.2 + i) * 6;
        const cy = y + rand(i * 7 + seed) * h + Math.cos(s * 1.4 + i) * 5;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill="rgba(247,243,245,0.3)" stroke="rgba(255,255,255,0.85)" strokeWidth={2.5} />
            <path d={`M${cx - r * 0.55} ${cy - r * 0.2} A ${r * 0.6} ${r * 0.6} 0 0 1 ${cx} ${cy - r * 0.6}`} stroke="#fff" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  ) : null;

export const Snow: React.FC<{s: number; n?: number; k?: number; wind?: number; seed?: number}> = ({s, n = 60, k = 1, wind = 60, seed = 1}) => (
  <g opacity={k}>
    {Array.from({length: n}).map((_, i) => {
      const z = 0.4 + rand(i * 3 + seed);
      const y = ((rand(i * 7 + seed) * 2000 + s * 130 * z) % 2000) - 60;
      const x = (((rand(i * 5 + seed) * 1300 + s * wind * z + Math.sin(s + i) * 20) % 1300) + 1300) % 1300 - 110;
      const r = 3 + z * 6;
      return <circle key={i} cx={x} cy={y} r={r} fill="#F4F8FF" opacity={(0.35 + 0.4 * rand(i)) * (y > 200 && y < 450 ? 0 : clamp(Math.min(Math.abs(y - 200), Math.abs(y - 450)) / 60))} filter={z > 1.1 ? 'url(#blur4)' : undefined} />;
    })}
  </g>
);

export const Wind: React.FC<{s: number; k: number; y0?: number; y1?: number; n?: number; color?: string; speed?: number}> = ({s, k, y0 = 560, y1 = 1500, n = 9, color = '#E6EFFF', speed = 620}) =>
  k > 0.01 ? (
    <g opacity={k} stroke={color} fill="none" strokeLinecap="round">
      {Array.from({length: n}).map((_, i) => {
        const y = y0 + ((y1 - y0) * i) / (n - 1) + (rand(i) - 0.5) * 50;
        const L = 260 + rand(i * 3) * 240;
        const x = ((rand(i * 5) * 1700 + s * speed * (0.7 + rand(i * 7) * 0.6)) % 1900) - 600;
        return <path key={i} d={`M${x} ${y} q ${L * 0.25} -26 ${L * 0.5} 0 t ${L * 0.5} 0 ${i % 3 === 0 ? 'q 46 -4 44 -34 q -10 -26 -36 -14' : ''}`} strokeWidth={5 + rand(i) * 5} opacity={0.35 + 0.4 * rand(i * 9)} />;
      })}
    </g>
  ) : null;

// horizontal blood vessel with red cells. r = half-width along the middle (narrow 0..1)
export const Vessel: React.FC<{s: number; id: string; y: number; r: number; narrow: number; x0?: number; x1?: number; speed?: number; frost?: number}> = ({s, id, y, r, narrow, x0 = -80, x1 = W + 80, speed = 150, frost = 0}) => {
  const half = (x: number) => {
    const u = (x - x0) / (x1 - x0);
    return r * (1 - narrow * 0.8 * Math.pow(Math.sin(clamp(u) * Math.PI), 0.6));
  };
  const xs = Array.from({length: 41}).map((_, i) => x0 + ((x1 - x0) * i) / 40);
  const up = xs.map((x) => `${x.toFixed(1)} ${(y - half(x)).toFixed(1)}`).join(' L ');
  const dn = [...xs].reverse().map((x) => `${x.toFixed(1)} ${(y + half(x)).toFixed(1)}`).join(' L ');
  const wall = 26;
  const upW = xs.map((x) => `${x.toFixed(1)} ${(y - half(x) - wall).toFixed(1)}`).join(' L ');
  const dnW = [...xs].reverse().map((x) => `${x.toFixed(1)} ${(y + half(x) + wall).toFixed(1)}`).join(' L ');
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={`M ${up} L ${dn} Z`} />
        </clipPath>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#D8465A" />
          <stop offset="0.5" stopColor="#8E1F33" />
          <stop offset="1" stopColor="#C93A4F" />
        </linearGradient>
        <radialGradient id={`${id}r`}>
          <stop offset="0" stopColor="#B42436" />
          <stop offset="0.5" stopColor="#E8495C" />
          <stop offset="1" stopColor="#C42E42" />
        </radialGradient>
      </defs>
      <path d={`M ${upW} L ${dnW} Z`} fill="#E79AA2" stroke="#F9D0D2" strokeWidth={4} />
      {xs.filter((_, i) => i % 2 === 0).map((x, i) => (
        <g key={i}>
          <ellipse cx={x} cy={y - half(x) - wall / 2} rx={20} ry={7} fill="#B95F70" opacity={0.7} />
          <ellipse cx={x} cy={y + half(x) + wall / 2} rx={20} ry={7} fill="#B95F70" opacity={0.7} />
        </g>
      ))}
      <path d={`M ${up} L ${dn} Z`} fill={`url(#${id}l)`} />
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: 26}).map((_, i) => {
          const sp = speed * (1 - 0.6 * narrow);
          const x = ((rand(i * 3 + 2) * (x1 - x0) + s * sp) % (x1 - x0)) + x0;
          const hh = half(x);
          const yy = y + (rand(i * 7 + 1) - 0.5) * 1.7 * Math.max(4, hh - 14);
          const q = Math.min(1, hh / 34);
          return (
            <g key={i} transform={`translate(${x} ${yy}) rotate(${rand(i) * 70 - 35 + s * 20})`}>
              <ellipse rx={26} ry={18 * q} fill={`url(#${id}r)`} stroke="#F58A96" strokeWidth={1.5} />
            </g>
          );
        })}
      </g>
      {frost > 0 && (
        <g opacity={frost} stroke="#EAF2FF" strokeWidth={4} strokeLinecap="round">
          {xs.filter((_, i) => i % 5 === 2).map((x, i) => {
            const yy = y - half(x) - wall - 26;
            return (
              <g key={i} transform={`translate(${x} ${yy}) rotate(${i * 20 + s * 12})`}>
                <line x1={-18} x2={18} y1={0} y2={0} />
                <line x1={-9} x2={9} y1={-15} y2={15} />
                <line x1={9} x2={-9} y1={-15} y2={15} />
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

// soft fat cushion; vol 1 = plump, lower = deflated + wrinkled
export const Cushion: React.FC<{x: number; y: number; w: number; h: number; vol: number; ghost?: number; s?: number; seed?: number}> = ({x, y, w, h, vol, ghost = 0, s = 0, seed = 1}) => {
  const shape = (v: number) => {
    const hh = (h / 2) * v;
    const ww = (w / 2) * (0.94 + 0.06 * v);
    return `M${-ww} 0 C ${-ww} ${-hh * 1.05} ${-ww * 0.62} ${-hh * 1.12} 0 ${-hh} C ${ww * 0.62} ${-hh * 1.12} ${ww} ${-hh * 1.05} ${ww} 0 C ${ww} ${hh * 1.05} ${ww * 0.62} ${hh * 1.1} 0 ${hh} C ${-ww * 0.62} ${hh * 1.1} ${-ww} ${hh * 1.05} ${-ww} 0 Z`;
  };
  const id = `cu${seed}`;
  const limp = clamp((1 - vol) * 4);
  return (
    <g transform={`translate(${x} ${y})`}>
      <clipPath id={id}>
        <path d={shape(vol)} />
      </clipPath>
      <ellipse cy={(h / 2) * vol} rx={w * 0.46} ry={16} fill="#3E1822" opacity={0.35} filter="url(#blur12)" />
      <path d={shape(vol)} fill="url(#padG)" stroke="#B57F35" strokeWidth={4} />
      <g clipPath={`url(#${id})`}>
        {Array.from({length: Math.round((w * h) / 2600)}).map((_, i) => {
          const cx = (rand(i * 3 + seed) - 0.5) * w;
          const cy = (rand(i * 7 + seed) - 0.5) * h * vol;
          const r = 16 + rand(i * 5 + seed) * 20;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r={r} fill="url(#globule)" opacity={0.62} stroke="#D9A04E" strokeWidth={1.5} />
              <circle cx={cx - r * 0.3} cy={cy - r * 0.3} r={r * 0.22} fill="#FFFBEA" opacity={0.8} />
            </g>
          );
        })}
        {limp > 0.05 &&
          [-0.3, -0.08, 0.16, 0.34].map((u, i) => (
            <path key={i} d={`M${u * w} ${-h * 0.45 * vol} q ${14 * (i % 2 ? 1 : -1)} ${h * 0.2} 4 ${h * 0.42}`} stroke="#9C6A2A" strokeWidth={6} opacity={0.5 * limp} fill="none" strokeLinecap="round" />
          ))}
        <ellipse cx={-w * 0.16} cy={-h * 0.3 * vol} rx={w * 0.26} ry={h * 0.09} fill="#fff" opacity={0.45} filter="url(#blur4)" />
      </g>
      {ghost > 0.01 && <path d={shape(1)} fill="none" stroke="#fff" strokeWidth={5} strokeDasharray="16 14" opacity={ghost} strokeDashoffset={-s * 20} />}
    </g>
  );
};

// ---------------------------------------------------------------- FACE. a: 0 child → 1 adult. ~900 px tall at sc=1
export type FaceProps = {
  id: string; s: number; x: number; y: number; sc?: number; a?: number; cheeks?: number; nose?: number; pale?: number; hat?: number; scarf?: number; film?: number; lines?: number; scan?: number;
  accent?: string; knit?: string; smile?: number; ears?: number; hollow?: number; rot?: number; hair?: string;
};
export const Face: React.FC<FaceProps> = ({id, s, x, y, sc = 1, a = 1, cheeks = 0, nose = 0, pale = 0, hat = 0, scarf = 0, film = 0, lines = 0, scan = 0, accent = '#BFD4F5', knit = '#8FA9D6', smile: smileIn = 1.1, ears = 0, hollow = 0, rot = 0, hair = '#4A2A2E'}) => {
  const smile = smileIn + 2.4 * (1 - a);
  const lipA = a > 0.5 ? '#C2596A' : '#CF7F84';
  const lipB = a > 0.5 ? '#DB7C88' : '#E59C9C';
  const Wt = mix(248, 226, a);
  const Wc = mix(266, 222, a) - 8 * hollow;
  const Yc = mix(66, 60, a);
  const Wj = mix(206, 158, a);
  const Yj = mix(226, 268, a);
  const Ych = mix(322, 384, a);
  const side = (m: number) => ({t: m * Wt, c: m * Wc, j: m * Wj, m});
  const R = side(1);
  const L = side(-1);
  const skin = `M0 -350 C ${R.t * 0.72} -350 ${R.t} -250 ${R.t} -90 C ${R.t} -20 ${R.c} 10 ${R.c} ${Yc} C ${R.c} ${Yc + mix(70, 90, a)} ${R.j + 26} ${Yj - mix(44, 60, a)} ${R.j} ${Yj} C ${R.j - 46} ${Yj + mix(52, 80, a)} ${mix(110, 58, a)} ${Ych} 0 ${Ych} C ${-mix(110, 58, a)} ${Ych} ${L.j + 46} ${Yj + mix(52, 80, a)} ${L.j} ${Yj} C ${L.j - 26} ${Yj - mix(44, 60, a)} ${L.c} ${Yc + mix(70, 90, a)} ${L.c} ${Yc} C ${L.c} 10 ${L.t} -20 ${L.t} -90 C ${L.t} -250 ${L.t * 0.72} -350 0 -350 Z`;
  const ey = mix(22, -8, a);
  const ex = mix(112, 100, a);
  const es = mix(1.3, 1, a);
  const ny = mix(110, 118, a);
  const my = mix(200, 226, a);
  const blink = (s * 0.37) % 1 > 0.965 ? 0.12 : 1;
  const chX = mix(168, 142, a);
  const chY = mix(130, 98, a);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <defs>
        <radialGradient id={`${id}f`} gradientUnits="userSpaceOnUse" cx={-70} cy={-90} r={560}>
          <stop offset="0" stopColor="#FCE5DB" />
          <stop offset="0.5" stopColor="#F2C8BC" />
          <stop offset="1" stopColor="#C98A86" />
        </radialGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A4A46" />
          <stop offset="0.5" stopColor={hair} />
          <stop offset="1" stopColor="#2A1519" />
        </linearGradient>
        <linearGradient id={`${id}k`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#F2F6FF" />
          <stop offset="0.5" stopColor={accent} />
          <stop offset="1" stopColor={knit} />
        </linearGradient>
        <pattern id={`${id}p`} width="28" height="24" patternUnits="userSpaceOnUse">
          <path d="M2 2 L 14 16 L 26 2" stroke="#3D4A72" strokeWidth="4" opacity="0.22" fill="none" />
          <path d="M2 10 L 14 24 L 26 10" stroke="#fff" strokeWidth="3" opacity="0.3" fill="none" />
        </pattern>
        <clipPath id={`${id}c`}>
          <path d={skin} />
        </clipPath>
        <filter id={`${id}mo`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves={3} seed={6} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.78  0 0 0 0 0.38  0 0 0 0 0.4  0 0 0 0.9 -0.36" />
        </filter>
        <filter id={`${id}g`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.42" numOctaves={2} seed={3} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.25  0 0 0 0 0.28  0 0 0 0.55 -0.24" />
        </filter>
      </defs>
      {a < 0.98 && <path d="M-290 -120 C -330 60 -318 200 -262 250 C -230 276 -196 240 -200 180 L 200 180 C 196 240 230 276 262 250 C 318 200 330 60 290 -120 Z" fill={`url(#${id}h)`} opacity={1 - a} />}
      {/* back hair + neck + shoulders */}
      {a > 0.02 && <path d={`M-262 -120 C -320 120 -300 380 ${mix(-250, -286, a)} ${mix(280, 520, a)} C -120 ${mix(330, 600, a)} 120 ${mix(330, 600, a)} ${mix(250, 286, a)} ${mix(280, 520, a)} C 300 380 320 120 262 -120 Z`} fill={`url(#${id}h)`} opacity={clamp(a * 3)} />}
      <path d={`M-96 250 L -100 480 C -200 520 -360 540 -430 700 L 430 700 C 360 540 200 520 100 480 L 96 250 Z`} fill="#D59C95" />
      <path d="M-98 330 C -60 420 60 420 98 330 L 98 470 L -98 470 Z" fill="#8E4B55" opacity={0.4} filter="url(#blur12)" />
      <path d="M-470 760 C -440 580 -260 530 -130 486 C -60 540 60 540 130 486 C 260 530 440 580 470 760 Z" fill={hat > 0 ? '#5B6C98' : '#A8566A'} />
      <path d="M-470 760 C -440 580 -260 530 -130 486 C -60 540 60 540 130 486 C 260 530 440 580 470 760 Z" fill={`url(#${id}p)`} />
      {/* ears */}
      {[-1, 1].map((m) => (
        <g key={m}>
          <ellipse cx={m * (Wt + 12)} cy={ey + 26} rx={36} ry={62} fill="#E9B3AA" stroke="#B9737F" strokeWidth={3} />
          <path d={`M${m * (Wt + 24)} ${ey - 8} q ${-m * 26} 26 ${-m * 8} 64`} stroke="#B9737F" strokeWidth={6} fill="none" opacity={0.6} strokeLinecap="round" />
          {ears > 0 && <ellipse cx={m * (Wt + 12)} cy={ey + 26} rx={36} ry={62} fill="#E8EEFF" opacity={0.75 * ears} />}
        </g>
      ))}
      <path d={skin} fill={`url(#${id}f)`} stroke="#A8616E" strokeWidth={3} />
      <g clipPath={`url(#${id}c)`}>
        {pale > 0 && <path d={skin} fill="#E9EEFA" opacity={0.45 * pale} />}
        {/* form shading */}
        <ellipse cx={Wt} cy={40} rx={90} ry={320} fill="#9E5562" opacity={0.3} filter="url(#blur30)" />
        <ellipse cx={-Wt - 20} cy={80} rx={60} ry={280} fill="#9E5562" opacity={0.2} filter="url(#blur30)" />
        <ellipse cx={0} cy={Ych + 10} rx={190} ry={50} fill="#9E5562" opacity={0.28} filter="url(#blur30)" />
        <ellipse cx={-chX} cy={chY - 34} rx={78} ry={36} fill="#FFF6F0" opacity={0.5 + 0.2 * (1 - a)} filter="url(#blur12)" />
        <ellipse cx={chX - 14} cy={chY - 34} rx={62} ry={28} fill="#FFF6F0" opacity={0.32} filter="url(#blur12)" />
        {hollow > 0 && [-1, 1].map((m) => <ellipse key={m} cx={m * (Wc - 62)} cy={chY + 86} rx={46} ry={84} fill="#8E4B55" opacity={0.42 * hollow} filter="url(#blur30)" transform={`rotate(${m * 18} ${m * (Wc - 62)} ${chY + 86})`} />)}
        <rect x={-320} y={-380} width={640} height={800} filter={`url(#${id}mo)`} opacity={0.42} />
        {/* natural child / resting blush + flush */}
        {[-1, 1].map((m) => (
          <g key={m}>
            <ellipse cx={m * chX} cy={chY} rx={92} ry={70} fill="url(#redG)" opacity={0.16 + 0.12 * (1 - a) + 0.75 * cheeks} />
            {cheeks > 0.3 &&
              Array.from({length: 9}).map((_, i) => {
                const px = m * chX + (rand(i * 3 + 1) - 0.5) * 120;
                const py = chY + (rand(i * 7 + 1) - 0.5) * 84;
                return <path key={i} d={`M${px} ${py} q ${8 * (rand(i) - 0.5) * 4} 8 ${22 * (rand(i * 5) - 0.5) * 2} 16`} stroke="#C22740" strokeWidth={1.8} opacity={0.4 * cheeks} fill="none" />;
              })}
          </g>
        ))}
        {nose > 0 && <ellipse cx={0} cy={ny - 6} rx={62} ry={50} fill="url(#redG)" opacity={0.7 * nose} />}
        <rect x={-320} y={-380} width={640} height={800} filter={`url(#${id}g)`} opacity={0.5} />
      </g>
      {/* lines */}
      {lines > 0 && (
        <g stroke="#A35F69" fill="none" strokeLinecap="round" opacity={0.75 * lines}>
          <path d={`M-52 ${ny + 26} C -84 ${ny + 60} -92 ${my - 20} -86 ${my + 6}`} strokeWidth={5} />
          <path d={`M52 ${ny + 26} C 84 ${ny + 60} 92 ${my - 20} 86 ${my + 6}`} strokeWidth={5} />
          <path d={`M-140 ${ey + 40} Q -104 ${ey + 60} -66 ${ey + 46} M140 ${ey + 40} Q 104 ${ey + 60} 66 ${ey + 46}`} strokeWidth={3.5} />
        </g>
      )}
      {/* eyes */}
      {[-1, 1].map((m) => (
        <g key={m} transform={`translate(${m * ex} ${ey}) scale(${es})`}>
          <ellipse cx={0} cy={2} rx={62} ry={36} fill="#A8616E" opacity={0.22} filter="url(#blur4)" />
          <g transform={`scale(1 ${blink})`}>
            <path d="M-48 6 Q -12 -32 26 -20 Q 44 -12 50 4 Q 22 28 -8 24 Q -34 20 -48 6 Z" transform={`scale(${m} 1)`} fill="#FFFBFA" />
            <circle cx={0} cy={0} r={22} fill="#7A4B3A" />
            <circle cx={0} cy={0} r={22} fill="none" stroke="#4A2A22" strokeWidth={4} />
            <circle cx={0} cy={0} r={10} fill="#1E0F10" />
            <circle cx={-7} cy={-8} r={6} fill="#fff" />
          </g>
          <path d="M-52 8 Q -14 -36 26 -24 Q 48 -16 58 -4" transform={`scale(${m} 1)`} stroke="#3A1D20" strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M-36 -34 Q 0 -52 40 -36" transform={`scale(${m} 1)`} stroke="#B9737F" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
          <path d={`M-54 ${-66 + 6 * (1 - a)} Q -6 ${-96 + 10 * (1 - a)} 62 -66 Q 4 -80 -54 -58 Z`} transform={`scale(${m} 1)`} fill="#5A3234" stroke="#5A3234" strokeWidth={mix(5, 7, a)} strokeLinejoin="round" />
        </g>
      ))}
      {/* nose */}
      <path d={`M${-18} ${ey + 14} C -22 ${ny - 50} -34 ${ny - 20} -36 ${ny + 4}`} stroke="#C58088" strokeWidth={5} fill="none" opacity={0.45 * a} strokeLinecap="round" />
      <path d={`M-38 ${ny + 10} C -36 ${ny + 28} -16 ${ny + 20} 0 ${ny + 28} C 16 ${ny + 20} 36 ${ny + 28} 38 ${ny + 10}`} stroke="#A35F69" strokeWidth={6} fill="none" strokeLinecap="round" />
      <ellipse cx={-5} cy={ny - 14} rx={14} ry={18} fill="#fff" opacity={0.42} filter="url(#blur4)" />
      {/* mouth */}
      <g transform={`translate(0 ${my}) scale(${mix(0.8, 1, a)} ${mix(0.72, 1, a)})`}>
        <path d={`M-74 ${-10 * smile} C -44 -20 -18 -26 0 -14 C 18 -26 44 -20 74 ${-10 * smile} C 40 ${4 + 10 * smile} -40 ${4 + 10 * smile} -74 ${-10 * smile} Z`} fill={lipA} />
        <path d={`M-74 ${-10 * smile} C -40 ${4 + 10 * smile} 40 ${4 + 10 * smile} 74 ${-10 * smile} C 48 ${34 + 6 * smile} -48 ${34 + 6 * smile} -74 ${-10 * smile} Z`} fill={lipB} />
        <path d={`M-74 ${-10 * smile} C -40 ${4 + 10 * smile} 40 ${4 + 10 * smile} 74 ${-10 * smile}`} stroke="#7E2F41" strokeWidth={4} fill="none" strokeLinecap="round" />
        <ellipse cx={-10} cy={18} rx={26} ry={6} fill="#fff" opacity={0.4} />
      </g>
      {/* moisturizer film */}
      {film > 0 && (
        <g clipPath={`url(#${id}c)`} opacity={film}>
          <path d={`M${-chX - 70} ${chY - 40} q 60 -40 130 -6 M${chX - 60} ${chY - 46} q 60 -34 130 6`} stroke="#fff" strokeWidth={30} opacity={0.6} fill="none" strokeLinecap="round" filter="url(#blur12)" />
          <path d={skin} fill="#FFF7F0" opacity={0.18} />
        </g>
      )}
      {/* front hair */}
      {hat < 0.5 && (
        <g>
          <path d={`M-4 -372 C -190 -384 -296 -250 ${-mix(268, 262, a)} ${mix(-60, 60, a)} C ${-mix(262, 250, a)} ${mix(-110, -60, a)} -214 -160 -150 ${mix(-196, -210, a)} C -90 ${mix(-222, -240, a)} -30 -262 -4 -318 C 30 -262 100 ${mix(-222, -240, a)} 156 ${mix(-196, -210, a)} C 214 -160 ${mix(262, 250, a)} ${mix(-110, -60, a)} ${mix(268, 262, a)} ${mix(-60, 60, a)} C 296 -250 190 -384 -4 -372 Z`} fill={`url(#${id}h)`} />
          {Array.from({length: 7}).map((_, i) => (
            <path key={i} d={`M${-14 - i * 5} ${-356 + i * 4} C ${-120 - i * 16} -340 ${-200 - i * 8} ${-260 + i * 12} ${-226 - i * 4} ${-150 + i * 14}`} stroke="#A8716A" strokeWidth={3} opacity={0.35} fill="none" />
          ))}
          {Array.from({length: 6}).map((_, i) => (
            <path key={i} d={`M${14 + i * 5} ${-356 + i * 4} C ${120 + i * 16} -340 ${200 + i * 8} ${-260 + i * 12} ${228 + i * 4} ${-150 + i * 14}`} stroke="#8A544F" strokeWidth={3} opacity={0.35} fill="none" />
          ))}
        </g>
      )}
      {a < 0.98 && hat < 0.5 && (
        <g opacity={clamp((0.42 - a) * 4)}>
          <path d="M-262 -40 C -286 -250 -160 -372 0 -372 C 160 -372 286 -250 262 -40 C 246 -90 232 -120 214 -138 C 190 -112 150 -98 112 -112 C 84 -92 40 -90 6 -112 C -30 -90 -78 -90 -108 -112 C -150 -96 -190 -112 -214 -138 C -232 -120 -246 -90 -262 -40 Z" fill={`url(#${id}h)`} />
          {[-180, -110, -40, 40, 110, 180].map((q, i) => <path key={i} d={`M${q * 0.35} -350 Q ${q * 0.9} -260 ${q} -140`} stroke="#B9827A" strokeWidth={4} opacity={0.4} fill="none" />)}
        </g>
      )}
      {hat >= 0.5 && (
        <g>
          <path d="M-250 -150 C -240 -60 -262 40 -250 130 C -226 40 -224 -60 -206 -140 Z M250 -150 C 240 -60 262 40 250 130 C 226 40 224 -60 206 -140 Z" fill={`url(#${id}h)`} />
          <path d="M-262 -150 C -280 -400 -150 -520 0 -520 C 150 -520 280 -400 262 -150 Z" fill={`url(#${id}k)`} />
          <path d="M-262 -150 C -280 -400 -150 -520 0 -520 C 150 -520 280 -400 262 -150 Z" fill={`url(#${id}p)`} />
          <rect x={-280} y={-226} width={560} height={104} rx={40} fill={`url(#${id}k)`} stroke="#6E82B0" strokeWidth={3} />
          {Array.from({length: 17}).map((_, i) => (
            <line key={i} x1={-252 + i * 31.5} y1={-214} x2={-252 + i * 31.5} y2={-134} stroke="#4C5C88" strokeWidth={5} opacity={0.28} strokeLinecap="round" />
          ))}
          <g>
            {Array.from({length: 40}).map((_, i) => {
              const aa = rand(i * 3) * Math.PI * 2;
              const rr = 34 + rand(i * 5) * 36;
              return <line key={i} x1={0} y1={-548} x2={Math.cos(aa) * rr} y2={-548 + Math.sin(aa) * rr} stroke={i % 3 ? '#F4F7FF' : accent} strokeWidth={10} strokeLinecap="round" />;
            })}
          </g>
        </g>
      )}
      {/* scarf rises over cheeks */}
      {scarf > 0.01 && (
        <g transform={`translate(0 ${(1 - scarf) * 330})`} opacity={clamp(scarf * 3)}>
          <path d="M-262 96 C -160 176 160 176 262 96 C 312 220 330 380 296 520 C 150 610 -150 610 -296 520 C -330 380 -312 220 -262 96 Z" fill={`url(#${id}k)`} stroke="#6E82B0" strokeWidth={3} />
          <path d="M-262 96 C -160 176 160 176 262 96 C 312 220 330 380 296 520 C 150 610 -150 610 -296 520 C -330 380 -312 220 -262 96 Z" fill={`url(#${id}p)`} />
          <path d="M-290 230 C -160 330 160 330 290 230 M-308 360 C -170 460 170 460 308 360" stroke="#4C5C88" strokeWidth={14} fill="none" opacity={0.35} strokeLinecap="round" />
          <path d="M-262 96 C -160 176 160 176 262 96" stroke="#fff" strokeWidth={10} opacity={0.5} fill="none" strokeLinecap="round" />
        </g>
      )}
      {scan > 0 && scan < 1 && (
        <g clipPath={`url(#${id}c)`}>
          <rect x={-320} y={-360 + 760 * scan - 3} width={640} height={6} fill={C.blush} />
          <rect x={-320} y={-360 + 760 * scan - 50} width={640} height={100} fill={C.blush} opacity={0.32} filter="url(#blur12)" />
        </g>
      )}
    </g>
  );
};

// Glowi scan nodes on any object
export const Nodes: React.FC<{pts: [number, number][]; k: number}> = ({pts, k}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {pts.map(([x, y], i) => {
        const [x2, y2] = pts[(i * 3 + 2) % pts.length];
        return <line key={i} x1={x} y1={y} x2={x2} y2={y2} stroke={C.white} strokeWidth={2} opacity={0.5} />;
      })}
      {pts.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={16} fill={C.white} opacity={0.2} />
          <circle cx={x} cy={y} r={7} fill={C.white} />
        </g>
      ))}
    </g>
  ) : null;
