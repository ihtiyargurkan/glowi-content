import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh, HORIZON} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: botanical sage
const LEAF = '#A8D5A2';
const LEAF_D = '#5E8F5A';
const AMBER = '#B8733A';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <linearGradient id="glassG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#6E3A1E" />
        <stop offset="0.35" stopColor={AMBER} />
        <stop offset="0.6" stopColor="#D9945A" />
        <stop offset="1" stopColor="#5E2E16" />
      </linearGradient>
      <linearGradient id="oilG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFE3A8" />
        <stop offset="1" stopColor="#E0A040" />
      </linearGradient>
      <radialGradient id="leafGlow">
        <stop offset="0" stopColor={LEAF} stopOpacity="0.45" />
        <stop offset="1" stopColor={LEAF} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="redG">
        <stop offset="0" stopColor="#FF4F5E" stopOpacity="0.7" />
        <stop offset="1" stopColor="#FF4F5E" stopOpacity="0" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Leaf: React.FC<{x: number; y: number; sc?: number; rot?: number; color?: string}> = ({x, y, sc = 1, rot = 0, color = LEAF}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <path d="M0 0 C 30 -20, 40 -70, 0 -110 C -40 -70, -30 -20, 0 0 Z" fill={color} />
    <path d="M0 -4 L 0 -100" stroke={LEAF_D} strokeWidth={4} strokeLinecap="round" />
    {[-30, -55, -78].map((yy, i) => (
      <g key={i}>
        <path d={`M0 ${yy} l 16 -14`} stroke={LEAF_D} strokeWidth={2.5} strokeLinecap="round" />
        <path d={`M0 ${yy} l -16 -14`} stroke={LEAF_D} strokeWidth={2.5} strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// molecule ring; harsh 0..1 turns it into a spiky coral allergen
const Molecule: React.FC<{x: number; y: number; sc?: number; harsh?: number; rot?: number; o?: number; color?: string}> = ({x, y, sc = 1, harsh = 0, rot = 0, o = 1, color = C.gold}) => {
  const col = harsh > 0.5 ? C.uvb : color;
  const pts = Array.from({length: 6}).map((_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return [Math.cos(a) * 34, Math.sin(a) * 34];
  });
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
      <circle r={70} fill={col} opacity={0.18} filter="url(#blur12)" />
      <polygon points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={col} strokeWidth={6} strokeLinejoin="round" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={8} fill={col} />
      ))}
      <line x1={pts[0][0]} y1={pts[0][1]} x2={pts[0][0] + 30} y2={pts[0][1]} stroke={col} strokeWidth={6} />
      <circle cx={pts[0][0] + 36} cy={pts[0][1]} r={9} fill={col} />
      {harsh > 0 &&
        Array.from({length: 8}).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + 0.2;
          return <path key={i} d={`M${Math.cos(a) * 44} ${Math.sin(a) * 44} L ${Math.cos(a) * (44 + 26 * harsh)} ${Math.sin(a) * (44 + 26 * harsh)}`} stroke={C.uvb} strokeWidth={6} strokeLinecap="round" opacity={harsh} />;
        })}
    </g>
  );
};

const BODY = 'M-60 -200 L 60 -200 L 60 -160 C 150 -150, 160 -110, 160 -60 L 160 210 C 160 240, 140 250, 110 250 L -110 250 C -140 250, -160 240, -160 210 L -160 -60 C -160 -110, -150 -150, -60 -160 Z';

const Bottle: React.FC<{x: number; y: number; sc?: number; rot?: number; label?: string; label2?: string; peel?: number; xray?: number; s: number; o?: number; open?: number; children?: React.ReactNode}> = ({
  x,
  y,
  sc = 1,
  rot = 0,
  label = '100% NATURAL',
  label2 = 'BOTANICAL OIL',
  peel = 0,
  xray = 0,
  s,
  o = 1,
  open = 0,
  children,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={300} ry={330} fill="url(#leafGlow)" />
    <ellipse cx={0} cy={250} rx={170} ry={26} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <g transform={`translate(0 ${-200 - 160 * open})`}>
      <rect x={-48} y={-30} width={96} height={56} rx={10} fill="#E8C27A" />
      <rect x={-48} y={-30} width={96} height={14} rx={6} fill="#FFF0C8" opacity={0.6} />
      <path d="M-36 -30 C -40 -110, 40 -110, 36 -30 Z" fill={C.plum} />
      <ellipse cx={-12} cy={-80} rx={8} ry={16} fill="#FFFFFF" opacity={0.25} />
      {open > 0 && <rect x={-8} y={26} width={16} height={200} rx={8} fill="rgba(255,255,255,0.4)" />}
    </g>
    <path d={BODY} fill="url(#glassG)" />
    <path d="M-150 -40 L -150 200 C -150 230, -140 240, -110 240 L 110 240 C 140 240, 150 230, 150 200 L 150 -10 Z" fill="url(#oilG)" opacity={0.35} />
    {xray > 0 && (
      <g opacity={xray}>
        <path d={BODY} fill="#1A0D14" opacity={0.75} />
        {children}
      </g>
    )}
    <rect x={-130} y={-150} width={26} height={360} rx={13} fill="#FFFFFF" opacity={0.18} />
    <g transform={`translate(${-140 * peel} ${700 * peel * peel}) rotate(${-50 * peel} 0 40)`} opacity={(1 - clamp((peel - 0.7) / 0.3)) * (1 - 0.85 * xray)}>
      <rect x={-130} y={-40} width={260} height={190} rx={16} fill="#FBF3EA" />
      <rect x={-130} y={-40} width={260} height={190} rx={16} fill="none" stroke={LEAF_D} strokeWidth={4} />
      <Leaf x={0} y={60} sc={0.55} />
      <text y={98} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={27} fill={LEAF_D}>
        {label}
      </text>
      <text y={130} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={17} fill={C.plum} letterSpacing={3}>
        {label2}
      </text>
    </g>
  </g>
);

// =============== A: hook — a "natural" drop reddens the skin ===============
const BottleScene: React.FC<{s: number; flush: number; scan?: number; dropOn?: number}> = ({s, flush, scan = 0, dropOn = 1}) => {
  const ph = (s * 0.8) % 1;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={300} bottom={HORIZON + 200} seed={5} color={LEAF} o={0.55} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={4} fx={{flush, scan}} />
      </g>
      <ellipse cx={720} cy={1560} rx={420 * (0.4 + 0.6 * flush)} ry={150 * (0.4 + 0.6 * flush)} fill="url(#redG)" opacity={flush} />
      <ellipse cx={720} cy={1560} rx={230 * (0.4 + 0.6 * flush)} ry={80 * (0.4 + 0.6 * flush)} fill="#E8394E" opacity={0.45 * flush} filter="url(#blur12)" />
      {Array.from({length: 14}).map((_, i) => (
        <circle key={i} cx={720 + (rand(i * 3) - 0.5) * 380} cy={1560 + (rand(i * 7) - 0.5) * 120} r={6 + rand(i) * 6} fill="#D9364A" opacity={0.7 * clamp(flush * 1.5 - 0.5)} />
      ))}
      <Bottle x={430} y={1020} sc={1.05} rot={-8} s={s} />
      {dropOn > 0 && (
        <g opacity={dropOn}>
          <path d="M0 -22 C 10 -8, 16 2, 16 10 a 16 16 0 0 1 -32 0 c 0 -8 6 -18 16 -32 Z" fill="url(#oilG)" transform={`translate(${700} ${1180 + ph * 360})`} opacity={1 - clamp((ph - 0.85) / 0.15)} />
          <ellipse cx={720} cy={1560} rx={40 + 120 * ph} ry={12 + 36 * ph} fill="none" stroke="#FFE3A8" strokeWidth={4} opacity={(1 - ph) * 0.8} />
        </g>
      )}
    </g>
  );
};

export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tIrr = cue('irritate');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const flush = 0.15 + 0.85 * ease(prog(s, tIrr - 0.4, tIrr + 0.8));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <BottleScene s={s} flush={flush} />
      <Pill x={720} y={1700} k={ease(prog(s, tIrr - 0.2, tIrr + 0.4))} text="IRRITATED" color={C.uvb} size={28} />
    </Svg>
  );
};

// =============== B: natural ≠ gentle; label falls; skin reacts to molecules ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tGentle = cue('gentle.');
  const tLabel = cue('label.');
  const tMol = cue('molecules.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const strike = ease(prog(s, tGentle - 0.3, tGentle + 0.3));
  const peel = ease(prog(s, tLabel - 0.5, tLabel + 0.8));
  const mol = ease(prog(s, cue('reacts') - 0.3, tMol + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={800} fill={C.plum} opacity={0.75} filter="url(#blur30)" />
      <Bokeh s={s} seed={21} o={0.5} color={LEAF} />
      <g opacity={inK}>
        <SkinSection s={s} top={1430} epi={150} seed={3} />
        <Bottle x={W / 2} y={1000} sc={1.05} s={s} peel={peel} />
        {Array.from({length: 7}).map((_, i) => {
          const a = -Math.PI / 2 + (i - 3) * 0.45;
          const d = 80 + 330 * mol + 10 * Math.sin(s * 2 + i);
          const x = W / 2 + Math.cos(a) * d * 1.1;
          const yy = 960 + Math.sin(a) * d * 0.55 + 380 * mol * (i % 2);
          return <Molecule key={i} x={x} y={Math.min(yy, 1390)} sc={0.75} rot={s * 20 + i * 40} o={mol} />;
        })}
      </g>
      <g opacity={ease(prog(s, t0 + 0.2, t0 + 0.8))}>
        <Pill x={W / 2} y={560} k={1} text="NATURAL = GENTLE?" color={LEAF} size={34} />
        {strike > 0 && <line x1={W / 2 - 230} y1={560} x2={W / 2 - 230 + 460 * strike} y2={560} stroke={C.uvb} strokeWidth={8} strokeLinecap="round" />}
      </g>
      <Pill x={W / 2} y={1660} k={mol} text="SKIN REACTS TO MOLECULES" color={C.gold} size={28} />
    </Svg>
  );
};

const Plant: React.FC<{x: number; y: number; sc?: number; s: number}> = ({x, y, sc = 1, s}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <path d={`M0 0 C ${10 + 6 * Math.sin(s)} -120, -20 -260, 0 -420`} stroke={LEAF_D} strokeWidth={10} fill="none" strokeLinecap="round" />
    {[
      [-120, -40, 1],
      [-200, 40, 0.9],
      [-280, -50, 0.8],
      [-360, 30, 0.7],
    ].map(([yy, r, k], i) => (
      <Leaf key={i} x={i % 2 ? 4 : -4} y={yy} sc={k} rot={r + 4 * Math.sin(s * 1.2 + i)} />
    ))}
    <Leaf x={0} y={-410} sc={0.6} rot={4 * Math.sin(s)} />
  </g>
);
const IvyLeaflet: React.FC<{rot: number; len: number}> = ({rot, len}) => (
  <g transform={`rotate(${rot})`}>
    <path d={`M0 0 C 110 ${-len * 0.15}, 120 ${-len * 0.7}, 0 ${-len} C -60 ${-len * 0.82}, -70 ${-len * 0.72}, -92 ${-len * 0.62} C -80 ${-len * 0.5}, -110 ${-len * 0.4}, -95 ${-len * 0.3} C -80 ${-len * 0.15}, -50 ${-len * 0.05}, 0 0 Z`} fill="#6FAE5E" />
    <path d={`M0 -6 L 0 ${-len + 12}`} stroke="#3E6B38" strokeWidth={5} />
    {[0.3, 0.5, 0.7].map((u, i) => (
      <g key={i}>
        <path d={`M0 ${-len * u} l 30 -26`} stroke="#3E6B38" strokeWidth={3} />
        <path d={`M0 ${-len * u} l -30 -26`} stroke="#3E6B38" strokeWidth={3} />
      </g>
    ))}
  </g>
);

// =============== C: plants make defence chemicals; poison ivy is natural ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tDef = cue('defend');
  const tIvy = cue('ivy');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const def = ease(prog(s, tDef - 0.4, tDef + 0.5));
  const ivy = ease(prog(s, tIvy - 0.5, tIvy + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={31} o={0.5} color={LEAF} />
      <g opacity={inK * (1 - ivy)}>
        <circle cx={W / 2} cy={1050} r={380} fill="url(#leafGlow)" />
        <Plant x={W / 2} y={1380} sc={1.25} s={s} />
        {Array.from({length: 8}).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + s * 0.4;
          const r = 230 + 140 * def;
          return <Molecule key={i} x={W / 2 + Math.cos(a) * r} y={1080 + Math.sin(a) * r * 1.15} sc={0.55} rot={s * 30 + i * 20} o={0.25 + 0.75 * def} harsh={0.3 * def} />;
        })}
        <Pill x={W / 2} y={1600} k={def} text="DEFENSE CHEMICALS" color={C.gold} size={30} />
      </g>
      {ivy > 0 && (
        <g opacity={ivy}>
          <circle cx={W / 2} cy={1040} r={420} fill="url(#leafGlow)" />
          <g transform={`translate(${W / 2} 1240) scale(${0.85 + 0.15 * ivy}) rotate(${3 * Math.sin(s)})`}>
            <path d="M0 0 L 0 160" stroke="#3E6B38" strokeWidth={10} strokeLinecap="round" />
            <path d="M0 0 L 0 -150" stroke="#3E6B38" strokeWidth={8} strokeLinecap="round" />
            <g transform="translate(-14 -10) rotate(-78)"><g transform="translate(0 -30)"><IvyLeaflet rot={0} len={250} /></g></g>
            <g transform="translate(14 -10) rotate(78)"><g transform="translate(0 -30)"><IvyLeaflet rot={0} len={250} /></g></g>
            <g transform="translate(0 -150)"><IvyLeaflet rot={0} len={290} /></g>
          </g>
          <Pill x={W / 2} y={1560} k={ease(prog(s, tIvy, tIvy + 0.5))} text="POISON IVY · 100% NATURAL" color={LEAF} size={30} />
        </g>
      )}
    </Svg>
  );
};

// =============== D: essential oils concentrate it — nearly 80 have caused allergies ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tDrops = cue('drops.');
  const t80 = cue('80');
  const tTea = cue('tea');
  const tOr = cue('orange');
  const tYl = cue('ylang-ylang.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const flow = ease(prog(s, t0, tDrops));
  const sw = ease(prog(s, t80 - 0.5, t80 + 0.1));
  const count = ease(prog(s, t80 - 0.2, t80 + 1.2));
  const n = Math.round(80 * count);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={41} o={0.5} color={C.goldHot} />
      <g opacity={inK * (1 - sw)}>
        {Array.from({length: 9}).map((_, i) => (
          <g key={i} transform={`translate(${120 + i * 105} ${1480 + (i % 2) * 30}) scale(0.45)`}>
            <Plant x={0} y={0} s={s + i} />
          </g>
        ))}
        {Array.from({length: 9}).map((_, i) => {
          const x0 = 120 + i * 105;
          return <path key={i} d={`M${x0} 1290 C ${x0} 1100, ${W / 2} 1100, ${W / 2} 930`} stroke={C.gold} strokeWidth={6} fill="none" opacity={0.6} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - flow} />;
        })}
        <path d="M0 -60 C 34 -20, 52 8, 52 30 a 52 52 0 0 1 -104 0 c 0 -22 18 -50 52 -90 Z" fill="url(#oilG)" transform={`translate(${W / 2} 820) scale(${0.5 + 1.0 * flow})`} />
        <circle cx={W / 2} cy={830} r={120 * flow} fill={C.goldHot} opacity={0.25 * flow} filter="url(#blur30)" />
        <Pill x={W / 2} y={560} k={ease(prog(s, tDrops - 0.4, tDrops + 0.2))} text="CONCENTRATED" color={C.gold} size={30} />
      </g>
      {sw > 0 && (
        <g opacity={sw}>
          {Array.from({length: 80}).map((_, i) => {
            const r = Math.floor(i / 8);
            const c = i % 8;
            const on = i < n;
            const hl = (i === 12 && s > tTea - 0.2) || (i === 37 && s > tOr - 0.2) || (i === 61 && s > tYl - 0.2);
            return <path key={i} d="M0 -18 C 7 -7, 12 0, 12 6 a 12 12 0 0 1 -24 0 c 0 -6 5 -13 12 -24 Z" fill={hl ? C.uvb : on ? C.gold : 'rgba(238,221,226,0.18)'} transform={`translate(${200 + c * 97} ${640 + r * 78}) scale(${hl ? 1.9 : 1.5})`} />;
          })}
          <g transform={`translate(${W / 2} 1480) scale(${0.85 + 0.15 * count})`} opacity={count}>
            <rect x={-260} y={-60} width={520} height={110} rx={55} fill={C.blush} />
            <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill={C.plum}>
              ~{n} OILS
            </text>
          </g>
          <Pill x={250} y={1610} k={ease(prog(s, tTea - 0.2, tTea + 0.3))} text="TEA TREE" color={C.uvb} size={24} />
          <Pill x={540} y={1610} k={ease(prog(s, tOr - 0.2, tOr + 0.3))} text="ORANGE" color={C.uvb} size={24} />
          <Pill x={830} y={1610} k={ease(prog(s, tYl - 0.2, tYl + 0.3))} text="YLANG-YLANG" color={C.uvb} size={24} />
        </g>
      )}
      <Cite text="de Groot & Schmidt, Dermatitis, 2016 · mostly from pure or concentrated oils" k={inK} y={1700} />
    </Svg>
  );
};

const Lavender: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <path d="M0 60 L 0 -60" stroke={LEAF_D} strokeWidth={5} />
    {Array.from({length: 7}).map((_, i) => (
      <g key={i}>
        <ellipse cx={-9} cy={-56 + i * 12} rx={8} ry={6} fill="#B79CE6" />
        <ellipse cx={9} cy={-50 + i * 12} rx={8} ry={6} fill="#9C7FD6" />
      </g>
    ))}
  </g>
);
const Citrus: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <circle r={52} fill="#F7A23B" />
    <circle r={42} fill="#FFD08A" />
    {Array.from({length: 8}).map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 42} y2={Math.sin(a) * 42} stroke="#F7A23B" strokeWidth={4} />;
    })}
    <circle r={7} fill="#FFF3D6" />
  </g>
);

// =============== E: oxidation — air turns scent molecules into stronger allergens ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tHarsh = cue('harsher');
  const tLav = cue('lavender');
  const tCit = cue('citrus');
  const tAir = cue('air');
  const tStr = cue('stronger');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const open = ease(prog(s, t0 + 0.2, tHarsh + 0.4));
  const air = ease(prog(s, tAir - 0.6, tAir + 0.5));
  const harsh = ease(prog(s, tStr - 0.5, tStr + 0.4));
  const lav = ease(prog(s, tLav - 0.3, tLav + 0.3));
  const cit = ease(prog(s, tCit - 0.3, tCit + 0.3));
  const mols = [
    [330, 1000],
    [540, 900],
    [750, 1000],
    [430, 1180],
    [650, 1180],
  ];
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1050} r={820} fill={C.plum} opacity={0.75} filter="url(#blur30)" />
      <Bokeh s={s} seed={51} o={0.45} color={C.water} />
      <g opacity={inK}>
        <Bottle x={W / 2} y={1520} sc={0.55} s={s} open={open} />
        {mols.map(([x, y], i) => (
          <Molecule key={i} x={x + 12 * Math.sin(s * 0.8 + i)} y={y + 10 * Math.cos(s * 0.7 + i)} sc={0.95} rot={s * 15 + i * 30} harsh={harsh} />
        ))}
        {Array.from({length: 10}).map((_, i) => {
          const [mx, my] = mols[i % mols.length];
          const sx = i % 2 ? -80 : W + 80;
          const sy = 620 + rand(i * 3) * 700;
          const k = clamp(air * 1.3 - (i / 10) * 0.3);
          const x = sx + (mx + 50 - sx) * k;
          const y = sy + (my - 40 - sy) * k;
          return (
            <g key={i} opacity={Math.min(1, air * 2)}>
              <circle cx={x - 11} cy={y} r={13} fill={C.water} />
              <circle cx={x + 11} cy={y} r={13} fill={C.water} />
            </g>
          );
        })}
        <Label x={1000} y={640} text="AIR" k={air} color={C.water} size={26} anchor="end" />
        <g opacity={lav}>
          <Lavender x={180} y={720} sc={1.1} />
          <Label x={180} y={830} text="LAVENDER" size={22} />
        </g>
        <g opacity={cit}>
          <Citrus x={900} y={1330} sc={1} />
          <Label x={900} y={1430} text="CITRUS" size={22} />
        </g>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tHarsh - 0.3, tHarsh + 0.3)) * (1 - harsh)} text="OPEN BOTTLE + AIR" color={C.water} size={30} />
      <Pill x={W / 2} y={560} k={harsh} text="STRONGER ALLERGENS" color={C.uvb} size={30} />
      <Cite text="Matura et al., Contact Dermatitis, 2005 · oxidized fragrance terpenes" k={inK} y={1720} />
    </Svg>
  );
};

const FragMol: React.FC<{x: number; y: number; sc?: number; rot?: number}> = ({x, y, sc = 1, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <circle r={40} fill={C.uvb} opacity={0.25} filter="url(#blur12)" />
    {Array.from({length: 5}).map((_, i) => {
      const a = (i / 5) * Math.PI * 2;
      return <circle key={i} cx={Math.cos(a) * 16} cy={Math.sin(a) * 16} r={11} fill={C.uvb} />;
    })}
    <circle r={9} fill={C.goldHot} />
  </g>
);

// =============== F: "unscented"/botanical can still hide fragrance ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tUn = cue('"unscented"');
  const tHide = cue('hide');
  const tFr = cue('fragrance', 5);
  const push = 1 + 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const lab = ease(prog(s, tUn - 0.3, tUn + 0.3));
  const scanX = -260 + 520 * ease(prog(s, tHide - 0.6, tFr + 0.6));
  const xray = ease(prog(s, tHide - 0.4, tFr + 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={61} o={0.55} color={LEAF} />
      <g opacity={inK}>
        {Array.from({length: 12}).map((_, i) => {
          const ph = (s * 0.35 + rand(i * 5)) % 1;
          const x = W / 2 + (rand(i * 3) - 0.5) * 120 + Math.sin(ph * 6 + i) * 60 * ph;
          const y = 760 - ph * 300;
          return <ellipse key={i} cx={x} cy={y} rx={9} ry={5} fill={i % 3 ? C.blush : LEAF} opacity={0.7 * (1 - ph) * Math.min(1, ph * 4)} transform={`rotate(${ph * 300 + i * 30} ${x} ${y})`} />;
        })}
        <Bottle x={W / 2} y={1050} sc={1.25} rot={3 * Math.sin(s * 0.9)} s={s} label={lab > 0.5 ? 'UNSCENTED' : '100% NATURAL'} label2="BOTANICAL" xray={xray}>
          {Array.from({length: 7}).map((_, i) => (
            <FragMol key={i} x={-90 + (i % 3) * 90 + (i > 2 && i < 6 ? 0 : 0)} y={-80 + Math.floor(i / 3) * 110 + 8 * Math.sin(s * 2 + i)} sc={0.9} rot={s * 30 + i * 40} />
          ))}
        </Bottle>
        {xray > 0 && xray < 1 && (
          <g transform={`translate(${W / 2 + scanX * 1.25} 0)`}>
            <rect x={-6} y={700} width={12} height={720} fill={C.blush} opacity={0.9} />
            <rect x={-60} y={700} width={120} height={720} fill={C.blush} opacity={0.2} filter="url(#blur12)" />
          </g>
        )}
      </g>
      <Pill x={W / 2} y={1600} k={ease(prog(s, tFr - 0.2, tFr + 0.4))} text="MAY HIDE FRAGRANCE" color={C.uvb} size={32} />
      <Cite text="American Academy of Dermatology, 2021 · How to test skin care products" k={inK} y={1710} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tList = cue('list,');
  const tArm = cue('inner');
  const t7 = cue('7');
  const tFF = cue('fragrance-free.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.18 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const calm = ease(prog(s, tFF - 0.3, tFF + 1.2));
  const days = Math.min(10, Math.floor(prog(s, t7 - 0.2, t7 + 1.4) * 10));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={71} o={0.6} color={LEAF} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={3} fx={{film: calm * 0.8, filmSheen: prog(s, tFF, tFF + 3)}} />
      </g>
      <g opacity={k(tArm)} transform={`translate(0 ${30 * (1 - k(tArm))})`}>
        <path d="M-80 1640 C 200 1560, 600 1500, 1160 1420" stroke="#E9B9AF" strokeWidth={170} fill="none" strokeLinecap="round" />
        <path d="M-80 1600 C 200 1520, 600 1460, 1160 1380" stroke="#F6D4CC" strokeWidth={40} fill="none" strokeLinecap="round" opacity={0.6} />
        <circle cx={560} cy={1520} r={44} fill="#FFF7EE" stroke={LEAF} strokeWidth={6} />
        <circle cx={560} cy={1520} r={70 + 6 * Math.sin(s * 3)} fill="none" stroke={LEAF} strokeWidth={3} opacity={0.6} />
        <Label x={560} y={1640} text="TEST SPOT" size={26} color={C.plum} />
      </g>
      <Tile x={300} y={700} k={Math.max(k(tList), ease(prog(s, t0 - 0.2, t0 + 0.4)))} base={base} label="READ THE LIST">
        <g>
          <rect x={-42} y={-54} width={84} height={108} rx={10} fill="#FBF3EA" />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={-28} y={-38 + i * 18} width={i === 2 ? 34 : 56} height={7} rx={3.5} fill={i === 2 ? C.uvb : C.plum} opacity={0.8} />
          ))}
        </g>
      </Tile>
      <Tile x={780} y={700} k={k(tArm)} base={base} label="INNER ARM TEST">
        <g>
          <path d="M-70 30 C -30 10, 20 -10, 70 -30" stroke="#EDBFB6" strokeWidth={40} fill="none" strokeLinecap="round" />
          <circle cx={4} cy={-2} r={14} fill="#FFF7EE" stroke={LEAF} strokeWidth={4} />
        </g>
      </Tile>
      <Tile x={300} y={1100} k={k(cue('twice'))} base={base} label="2× A DAY · 7–10 DAYS">
        <g>
          <rect x={-56} y={-44} width={112} height={96} rx={12} fill="none" stroke={C.blush} strokeWidth={6} />
          <path d="M-56 -18 L 56 -18" stroke={C.blush} strokeWidth={5} />
          {Array.from({length: 10}).map((_, i) => (
            <circle key={i} cx={-40 + (i % 5) * 20} cy={2 + Math.floor(i / 5) * 24} r={7} fill={i < days ? LEAF : 'rgba(238,221,226,0.25)'} />
          ))}
        </g>
      </Tile>
      <Tile x={780} y={1100} k={k(cue('choose') - 0.1)} base={base} label="FRAGRANCE-FREE">
        <g>
          {Array.from({length: 5}).map((_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return <circle key={i} cx={Math.cos(a) * 20} cy={Math.sin(a) * 20} r={14} fill={C.uvb} opacity={0.75} />;
          })}
          <circle r={58} fill="none" stroke={C.blush} strokeWidth={7} />
          <line x1={-40} y1={-40} x2={40} y2={40} stroke={C.blush} strokeWidth={8} strokeLinecap="round" />
        </g>
      </Tile>
      <Cite text="Patch-test guidance: American Academy of Dermatology, 2021" k={k(t7)} y={1360} />
    </Svg>
  );
};

// =============== H: loop (bottle over skin) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tChem = cue('chemistry.');
  const tGlowi = cue('Glowi');
  const scan = prog(s, tChem - 0.6, tGlowi - 0.1);
  const push = 1 + 0.12 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const chem = ease(prog(s, tChem - 0.4, tChem + 0.4));
  const mesh = ease(prog(s, tChem - 0.2, tChem + 0.6)) * (1 - cardK);
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1150)}>
        <g opacity={fade}>
          <BottleScene s={s} flush={0} scan={scan} dropOn={1 - chem} />
          {[0, 1, 2, 3].map((i) => {
            const a = (i / 4) * Math.PI * 2 + s * 0.5;
            return <Molecule key={i} x={430 + Math.cos(a) * 300} y={980 + Math.sin(a) * 300} sc={0.6} rot={s * 20 + i * 30} o={chem} />;
          })}
          <ScanMesh k={mesh} scan={scan} top={1100} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
