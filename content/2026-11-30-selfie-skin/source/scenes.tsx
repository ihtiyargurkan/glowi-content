import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh, HORIZON} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinMacro} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: lens lilac
const LENS = '#C7B2FF';
const HAIR = '#4B2E39';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="faceG" cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#F8DCD4" />
        <stop offset="0.65" stopColor="#EDBFB6" />
        <stop offset="1" stopColor="#D89C99" />
      </radialGradient>
      <linearGradient id="screenG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3A1F2B" />
        <stop offset="1" stopColor="#6A3A4A" />
      </linearGradient>
      <radialGradient id="mirrorG" cx="0.4" cy="0.35" r="0.8">
        <stop offset="0" stopColor="#5E3A4A" />
        <stop offset="1" stopColor="#2A1520" />
      </radialGradient>
      <radialGradient id="lensG" cx="0.4" cy="0.35" r="0.7">
        <stop offset="0" stopColor="#5A4A7A" />
        <stop offset="0.6" stopColor="#1E1430" />
        <stop offset="1" stopColor="#0C0814" />
      </radialGradient>
      <radialGradient id="lampG">
        <stop offset="0" stopColor={C.goldHot} stopOpacity="1" />
        <stop offset="0.4" stopColor={C.gold} stopOpacity="0.5" />
        <stop offset="1" stopColor={C.gold} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="reliefG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F1C7C0" />
        <stop offset="0.4" stopColor="#E3A9AE" />
        <stop offset="1" stopColor="#B8606F" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

// ---------- illustrated front face; b = selfie distortion (0..1), shade = top-light shadows, tex = visible texture ----------
const Face: React.FC<{x: number; y: number; sc?: number; b?: number; shade?: number; tex?: number; smooth?: number; seed?: number; bracket?: number; bcol?: string}> = ({x, y, sc = 1, b = 0, shade = 0, tex = 0, smooth = 0, seed = 1, bracket = 0, bcol = '#C7B2FF'}) => {
  const rx = 160 * (1 - 0.1 * b);
  const ry = 205 * (1 + 0.02 * b);
  const ex = 62 * (1 + 0.04 * b);
  const es = 1 + 0.1 * b;
  const nw = 30 * (1 + 0.3 * b); // nose base half-width (+30% at full selfie distortion)
  const ny = 62 + 8 * b;
  const ear = Math.max(0, 1 - 0.55 * b);
  const eye = (cx: number) => (
    <g transform={`translate(${cx} 0) scale(${es})`}>
      <path d="M-38 0 Q 0 -26 38 0 Q 0 22 -38 0 Z" fill="#fff" />
      <circle cx={0} cy={0} r={13} fill={C.plum} />
      <circle cx={4} cy={-4} r={4} fill="#fff" />
      <path d="M-40 0 Q 0 -16 40 0" stroke={C.plum} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d="M-36 -40 Q 0 -56 40 -42" stroke="#6A3A4A" strokeWidth={8} fill="none" strokeLinecap="round" />
    </g>
  );
  const pores = Array.from({length: 46}).map((_, i) => {
    const a = rand(i * 3 + seed) * Math.PI * 2;
    const r = 0.25 + 0.6 * Math.sqrt(rand(i * 7 + seed));
    return {px: Math.cos(a) * rx * r, py: 30 + Math.sin(a) * ry * 0.55 * r};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <ellipse cx={0} cy={-150} rx={190 * (1 - 0.06 * b)} ry={150} fill={HAIR} />
      <ellipse cx={-rx - 4} cy={10} rx={22 * ear} ry={44 * ear} fill="#E3AAA8" />
      <ellipse cx={rx + 4} cy={10} rx={22 * ear} ry={44 * ear} fill="#E3AAA8" />
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="url(#faceG)" />
      <g opacity={tex * (1 - smooth)}>
        {pores.map((p, i) => (
          <circle key={i} cx={p.px} cy={p.py} r={2.6} fill="#9A5A64" opacity={0.55} />
        ))}
        <path d={`M${-rx * 0.55} 120 Q ${-rx * 0.4} 150 ${-rx * 0.2} 160`} stroke="#B9777E" strokeWidth={3} fill="none" opacity={0.6} />
        <path d={`M${rx * 0.55} 120 Q ${rx * 0.4} 150 ${rx * 0.2} 160`} stroke="#B9777E" strokeWidth={3} fill="none" opacity={0.6} />
      </g>
      <path d={`M${-rx - 10} -60 Q ${-rx + 10} -230 0 -215 Q ${rx - 10} -230 ${rx + 10} -60 Q ${rx * 0.75} -170 0 -165 Q ${-rx * 0.75} -170 ${-rx - 10} -60 Z`} fill={HAIR} />
      <g opacity={shade * (1 - smooth)} fill="#5E2A38">
        <ellipse cx={-ex} cy={-2} rx={50} ry={20} opacity={0.35} filter="url(#blur12)" />
        <ellipse cx={ex} cy={-2} rx={50} ry={20} opacity={0.35} filter="url(#blur12)" />
        <ellipse cx={0} cy={ny + 20} rx={nw + 8} ry={9} opacity={0.22} filter="url(#blur4)" />
        <ellipse cx={0} cy={146} rx={34} ry={8} opacity={0.18} filter="url(#blur4)" />
        <ellipse cx={0} cy={ry + 6} rx={rx * 0.6} ry={22} opacity={0.18} filter="url(#blur12)" />
      </g>
      <g transform="translate(0 -20)">
        {eye(-ex)}
        {eye(ex)}
      </g>
      <path d={`M-8 -10 Q ${-12 - 6 * b} 40 ${-nw} ${ny}`} stroke="#B9777E" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d={`M${-nw} ${ny} Q 0 ${ny + 18 + 6 * b} ${nw} ${ny}`} stroke="#A8566A" strokeWidth={5} fill="none" strokeLinecap="round" />
      <ellipse cx={-nw * 0.55} cy={ny + 4} rx={7 + 2 * b} ry={4} fill="#8E4257" opacity={0.7} />
      <ellipse cx={nw * 0.55} cy={ny + 4} rx={7 + 2 * b} ry={4} fill="#8E4257" opacity={0.7} />
      <path d={`M${-44 * (1 + 0.06 * b)} 122 Q 0 ${134 + 4 * b} ${44 * (1 + 0.06 * b)} 122`} stroke="#A8566A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <ellipse cx={-92} cy={70} rx={34} ry={20} fill="#F0A0A6" opacity={0.4} />
      <ellipse cx={92} cy={70} rx={34} ry={20} fill="#F0A0A6" opacity={0.4} />
      {bracket > 0 && (
        <g opacity={bracket} stroke={bcol} strokeWidth={6} strokeLinecap="round">
          <line x1={-nw - 6} y1={ny + 36} x2={nw + 6} y2={ny + 36} />
          <line x1={-nw - 6} y1={ny + 22} x2={-nw - 6} y2={ny + 50} />
          <line x1={nw + 6} y1={ny + 22} x2={nw + 6} y2={ny + 50} />
        </g>
      )}
      {smooth > 0 && <ellipse cx={-30} cy={-40} rx={rx * 0.7} ry={ry * 0.5} fill="#FFFFFF" opacity={0.18 * smooth} filter="url(#blur30)" />}
    </g>
  );
};

// ---------- phone (front camera UI) ----------
const Phone: React.FC<{x: number; y: number; sc?: number; rot?: number; children?: React.ReactNode; id: string; o?: number; flash?: number}> = ({x, y, sc = 1, rot = 0, children, id, o = 1, flash = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <rect x={-215} y={-415} width={430} height={830} rx={64} fill="#000" opacity={0.35} filter="url(#blur30)" transform="translate(18 30)" />
    <rect x={-215} y={-415} width={430} height={830} rx={64} fill="#1A0D14" stroke="rgba(238,221,226,0.55)" strokeWidth={5} />
    <clipPath id={`scr${id}`}>
      <rect x={-195} y={-395} width={390} height={790} rx={48} />
    </clipPath>
    <g clipPath={`url(#scr${id})`}>
      <rect x={-200} y={-400} width={400} height={800} fill="url(#screenG)" />
      {children}
      <rect x={-200} y={-400} width={400} height={800} fill="#FFFFFF" opacity={0.7 * flash} />
    </g>
    <rect x={-60} y={-382} width={120} height={30} rx={15} fill="#0A0508" />
    <circle cx={34} cy={-367} r={8} fill="#2A2040" stroke={LENS} strokeWidth={2} />
    <circle cx={0} cy={330} r={44} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.9} />
    <circle cx={0} cy={330} r={34} fill="#FFFFFF" opacity={0.9} />
  </g>
);

const Mirror: React.FC<{x: number; y: number; sc?: number; children?: React.ReactNode; glint?: number}> = ({x, y, sc = 1, children, glint = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={0} rx={250} ry={340} fill={C.goldHot} opacity={0.12} filter="url(#blur30)" />
    <ellipse cx={0} cy={0} rx={226} ry={316} fill="none" stroke={C.gold} strokeWidth={16} />
    <clipPath id="mirClip">
      <ellipse cx={0} cy={0} rx={216} ry={306} />
    </clipPath>
    <g clipPath="url(#mirClip)">
      <rect x={-230} y={-320} width={460} height={640} fill="url(#mirrorG)" />
      {children}
      <rect x={-300 + 600 * glint} y={-400} width={90} height={800} fill="#FFFFFF" opacity={0.22} transform="skewX(-20)" filter="url(#blur12)" />
    </g>
  </g>
);

// =============== A: hook — selfie vs mirror ===============
const HookImage: React.FC<{s: number; worse: number; truth?: number}> = ({s, worse, truth = 0}) => {
  const b = (0.7 + 0.3 * worse) * (1 - truth);
  return (
    <g>
      <Mirror x={740} y={950} sc={0.86} glint={(s * 0.25) % 1}>
        <Face x={0} y={40} sc={0.95} tex={0.15} seed={3} />
      </Mirror>
      <Phone x={340} y={1150} sc={0.92} rot={-7 + Math.sin(s * 0.9) * 1.2} id="hook">
        <Face x={0} y={-20} sc={1.12} b={b} shade={(0.35 + 0.65 * worse) * (1 - truth)} tex={0.15} seed={3} />
        <rect x={-200} y={240} width={400} height={160} fill="#170A10" opacity={0.45} />
      </Phone>
    </g>
  );
};

export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tWorse = cue('worse');
  const tSelf = cue('selfies');
  const tMir = cue('mirror?');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const worse = ease(prog(s, tWorse - 0.5, tSelf + 0.3));
  const flash = Math.max(0, 1 - Math.abs(s - tSelf) / 0.18);
  const mir = ease(prog(s, tMir - 0.3, tMir + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={300} bottom={HORIZON + 200} seed={5} color={C.goldHot} o={0.6} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={2} />
      </g>
      <HookImage s={s} worse={worse} />
      <circle cx={340} cy={790} r={120 * flash} fill="#FFFFFF" opacity={0.5 * flash} filter="url(#blur30)" />
      <Pill x={340} y={1680} k={ease(prog(s, tSelf - 0.3, tSelf + 0.2))} text="SELFIE" color={LENS} size={30} />
      <Pill x={740} y={1680} k={mir} text="MIRROR" color={C.gold} size={30} />
    </Svg>
  );
};

// =============== B: same skin, the camera bends it ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSec = cue('second.');
  const tCam = cue('camera');
  const tBend = cue('bending');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const lens = ease(prog(s, tCam - 0.4, tCam + 0.3));
  const bend = ease(prog(s, tBend - 0.3, tBend + 0.7));
  const secK = ease(prog(s, t0 + 0.3, tSec + 0.3));
  const cx = W / 2;
  const cy = 1030;
  const R = 330;
  const warp = (u: number, v: number) => {
    const r2 = u * u + v * v;
    const k = 1 + 0.55 * bend * (1 - r2);
    return {x: cx + u * R * k * 0.98, y: cy + v * R * k * 0.98};
  };
  const lines: string[] = [];
  for (let i = -4; i <= 4; i++) {
    let d1 = '';
    let d2 = '';
    for (let j = -20; j <= 20; j++) {
      const a = warp(i / 4.4, j / 20);
      const b2 = warp(j / 20, i / 4.4);
      d1 += (j === -20 ? 'M' : 'L') + a.x.toFixed(1) + ' ' + a.y.toFixed(1);
      d2 += (j === -20 ? 'M' : 'L') + b2.x.toFixed(1) + ' ' + b2.y.toFixed(1);
    }
    lines.push(d1, d2);
  }
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1030} r={800} fill={C.plum} opacity={0.75} filter="url(#blur30)" />
      <Bokeh s={s} seed={21} o={0.5} />
      <circle cx={cx} cy={cy} r={R + 160} fill={C.goldHot} opacity={0.16 * inK} filter="url(#blur30)" />
      <circle cx={cx} cy={cy} r={R + 120} fill="none" stroke={C.blush} strokeWidth={3} strokeDasharray="6 22" opacity={0.5 * inK} transform={`rotate(${s * 12} ${cx} ${cy})`} />
      <g opacity={inK}>
        <circle cx={cx} cy={cy} r={R + 70} fill="url(#lensG)" opacity={lens} />
        {[0, 1, 2].map((i) => (
          <circle key={i} cx={cx} cy={cy} r={R + 20 + i * 22} fill="none" stroke={i === 1 ? LENS : 'rgba(238,221,226,0.4)'} strokeWidth={i === 1 ? 6 : 3} opacity={lens} />
        ))}
        <g transform={`translate(${cx} ${cy}) scale(${1 + 0.18 * bend}) translate(${-cx} ${-cy})`}>
          <SkinMacro cx={cx} cy={cy} r={R} seed={11} />
        </g>
        <clipPath id="gridClip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <g clipPath="url(#gridClip)" opacity={0.25 + 0.6 * lens}>
          {lines.map((d, i) => (
            <path key={i} d={d} stroke={LENS} strokeWidth={3} fill="none" opacity={0.75} />
          ))}
        </g>
        <path d={`M${cx - R * 0.75} ${cy - R * 0.75} A ${R * 1.06} ${R * 1.06} 0 0 1 ${cx + R * 0.2} ${cy - R * 1.02}`} stroke="#FFFFFF" strokeWidth={10} fill="none" opacity={0.35 * lens} strokeLinecap="round" />
      </g>
      <Pill x={W / 2} y={560} k={secK * (1 - lens)} text="SAME SKIN · 1 SECOND" color={C.blush} size={30} />
      <Pill x={W / 2} y={1560} k={bend} text="PERSPECTIVE DISTORTION" color={LENS} size={34} />
    </Svg>
  );
};

// ---------- profile head (facing left) ----------
const Profile: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <path
      d="M60 -230 C -60 -240, -140 -170, -150 -70 L -158 -22 C -170 6, -198 40, -216 72 C -222 84, -204 94, -172 96 C -166 110, -172 124, -160 136 C -172 146, -166 162, -150 168 C -150 192, -140 222, -100 240 C -60 256, 0 242, 40 204 L 60 320 L 190 320 C 204 210, 232 100, 222 -40 C 212 -170, 152 -230, 60 -230 Z"
      fill="url(#faceG)"
    />
    <path d="M60 -232 C -60 -242, -150 -170, -150 -80 C -100 -150, 40 -170, 120 -120 C 160 -60, 180 0, 200 60 C 236 0, 232 -120, 200 -170 C 170 -215, 120 -234, 60 -232 Z" fill={HAIR} />
    <ellipse cx={70} cy={20} rx={30} ry={52} fill="#E3AAA8" />
    <path d="M62 -2 Q 84 20 64 44" stroke="#B9777E" strokeWidth={5} fill="none" />
    <path d="M-120 -40 Q -100 -50 -80 -40" stroke={C.plum} strokeWidth={6} fill="none" strokeLinecap="round" />
  </g>
);

// =============== C: nose closer than ears → face stretches ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tNose = cue('nose', 2);
  const tCloser = cue('closer');
  const tEars = cue('ears.');
  const tBig = cue('things');
  const tStr = cue('stretches');
  const push = 1.04 + 0.04 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const noseK = ease(prog(s, tNose - 0.2, tNose + 0.6));
  const tThan = cue('than', 2);
  const earK = ease(prog(s, tThan - 0.1, tEars + 0.1));
  const sw = ease(prog(s, tBig - 0.05, tBig + 0.5));
  const str = ease(prog(s, tStr - 0.5, tStr + 0.5));
  const ph = {x: 170, y: 1000};
  const nose = {x: 700 - 216 * 0.9, y: 1000 + 72 * 0.9};
  const ear = {x: 700 + 70 * 0.9, y: 1000 + 20 * 0.9};
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1030} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={31} o={0.5} />
      <g opacity={inK * (1 - sw)}>
        <Profile x={700} y={1000} sc={0.9} />
        <g transform={`translate(${ph.x} ${ph.y})`}>
          <rect x={-18} y={-150} width={36} height={300} rx={14} fill="#1A0D14" stroke="rgba(238,221,226,0.6)" strokeWidth={4} />
          <circle cx={22} cy={-110} r={12} fill="url(#lensG)" stroke={LENS} strokeWidth={4} />
        </g>
        <circle cx={700} cy={1000} r={380} fill={C.rose} opacity={0.12} filter="url(#blur30)" />
        <circle cx={ph.x + 22} cy={ph.y - 110} r={60 + 10 * Math.sin(s * 4)} fill={LENS} opacity={0.3} filter="url(#blur12)" />
        <path d={`M${ph.x} ${ph.y + 400} L ${740} ${ph.y + 400}`} stroke="rgba(238,221,226,0.45)" strokeWidth={3} strokeDasharray="10 10" />
        <Label x={(ph.x + 740) / 2} y={ph.y + 450} text="ARM'S LENGTH" size={22} k={0.85} />
        <line x1={ph.x + 22} y1={ph.y - 110} x2={ph.x + 22 + (nose.x - ph.x - 22) * noseK} y2={ph.y - 110 + (nose.y - ph.y + 110) * noseK} stroke={C.gold} strokeWidth={8} strokeLinecap="round" />
        <line x1={ph.x + 22} y1={ph.y - 110} x2={ph.x + 22 + (ear.x - ph.x - 22) * earK} y2={ph.y - 110 + (ear.y - ph.y + 110) * earK} stroke={LENS} strokeWidth={8} strokeLinecap="round" strokeDasharray="18 12" />
        <Pill x={nose.x - 40} y={nose.y + 170} k={noseK} text="NOSE · CLOSE" color={C.gold} size={24} />
        <Pill x={ear.x + 40} y={ear.y - 330} k={earK} text="EARS · FAR" color={LENS} size={24} />
      </g>
      {sw > 0 && (
        <g opacity={sw}>
          <circle cx={W / 2} cy={1000} r={420} fill={LENS} opacity={0.08 + 0.12 * str} filter="url(#blur30)" />
          <Face x={W / 2} y={1010} sc={1.6} b={0.15 + 2.1 * str} tex={0.2} seed={5} />
          <circle cx={W / 2} cy={1080} r={120 + 60 * str} fill="none" stroke={LENS} strokeWidth={4} strokeDasharray="14 12" opacity={str} />
          {[-1, 1].map((d) => (
            <path key={d} d={`M${W / 2 + d * 300} 1080 l ${d * 70} 0 m ${-d * 20} -20 l ${d * 20} 20 l ${-d * 20} 20`} stroke={LENS} strokeWidth={6} fill="none" opacity={str} transform={`translate(${-d * 40 * str} 0)`} strokeLinecap="round" />
          ))}
          <Pill x={W / 2} y={1520} k={ease(prog(s, tBig, tBig + 0.5))} text="CLOSER = BIGGER" color={LENS} size={32} />
        </g>
      )}
    </Svg>
  );
};

// =============== D: Rutgers model — 12 in vs 5 ft, nose base +30% ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const t12 = cue('12');
  const t30 = cue('30%');
  const t5 = cue('5');
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k12 = ease(prog(s, t12 - 0.3, t12 + 0.4));
  const grow = ease(prog(s, t30 - 0.9, t30 + 0.4));
  const k5 = ease(prog(s, t5 - 0.3, t5 + 0.4));
  const pct = Math.round(30 * grow);
  const card = (cx: number, title: string, sub: string, b: number, hl: number, barK: number, col: string, seed: number) => (
    <g transform={`translate(${cx} 1020)`}>
      <rect x={-225} y={-400} width={450} height={760} rx={36} fill="rgba(238,221,226,0.07)" stroke={hl > 0.5 ? C.white : 'rgba(238,221,226,0.3)'} strokeWidth={hl > 0.5 ? 5 : 3} />
      <text y={-330} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={col}>
        {title}
      </text>
      <text y={-290} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={22} fill={C.blush} letterSpacing={3} opacity={0.8}>
        {sub}
      </text>
      <Face x={0} y={20} sc={0.9} b={b} tex={0.1} seed={seed} bracket={0.4 + 0.6 * hl} bcol={col} />
      <text y={250} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={20} fill={C.blush} letterSpacing={3} opacity={0.8}>
        NOSE BASE WIDTH
      </text>
      <rect x={-150} y={275} width={300} height={34} rx={17} fill="rgba(238,221,226,0.12)" />
      <rect x={-150} y={275} width={(300 / 1.3) * barK} height={34} rx={17} fill={col} />
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={41} o={0.5} />
      <g opacity={inK}>
        {card(290, '12 in', 'SELFIE', grow, k12, k12 * (1 + 0.3 * grow), LENS, 7)}
        {card(790, '5 ft', 'PORTRAIT', 0, k5, k5, C.gold, 8)}
      </g>
      {grow > 0 && (
        <g transform={`translate(290 1515) scale(${0.85 + 0.15 * grow})`} opacity={grow}>
          <rect x={-150} y={-56} width={300} height={100} rx={50} fill={C.blush} />
          <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={54} fill={C.plum}>
            +{pct}%
          </text>
        </g>
      )}
      <Cite text="Ward et al., JAMA Facial Plastic Surgery, 2018 · geometric model · faces illustrative" k={inK} y={1690} />
    </Svg>
  );
};

// =============== E: light from above — a shadow in every pore ===============
const relief = (x: number) => 1080 - 12 * Math.sin(x / 38) - 7 * Math.sin(x / 17 + 1);
const DIPS = [180, 330, 470, 610, 760, 900];
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tAbove = cue('above');
  const tShadow = cue('shadow');
  const tPore = cue('pore');
  const tLine = cue('line,');
  const tDeep = cue('deep.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const swing = ease(prog(s, tAbove - 0.4, tAbove + 0.6));
  const sh = ease(prog(s, tShadow - 0.3, tPore + 0.4));
  const lineK = ease(prog(s, tLine - 0.4, tLine + 0.3));
  const deep = ease(prog(s, tDeep - 0.4, tDeep + 0.4));
  const ang = (55 - 30 * swing) * (Math.PI / 180);
  const lampX = W / 2 - Math.cos(ang) * 470;
  const lampY = 1080 - Math.sin(ang) * 470;
  const cx = W / 2;
  const cy = 1080;
  const R = 420;
  const xs = Array.from({length: 221}).map((_, i) => 100 + i * 4);
  const dipY = (x: number) => DIPS.reduce((acc, d, i) => acc + (i === 3 ? 30 + 34 * lineK : 34) * (1 + 0.35 * deep) * Math.exp(-Math.pow((x - d) / (i === 3 ? 13 : 20), 4)), 0);
  const yAt = (x: number) => relief(x) + dipY(x);
  const top = xs.map((x) => `${x},${yAt(x).toFixed(1)}`).join(' L ');
  // cast shadows: light travels left→right and downward at elevation `ang`
  const tanA = Math.tan(Math.max(ang, 0.15));
  let env = -1e9; // highest light-blocking line (as y at current x, smaller = higher)
  const shadowY: number[] = [];
  xs.forEach((x, i) => {
    const y = yAt(x);
    env = i === 0 ? y : Math.min(y, env + 4 * tanA);
    shadowY.push(env);
  });
  const segs: string[] = [];
  let cur: string[] = [];
  xs.forEach((x, i) => {
    const inSh = yAt(x) - shadowY[i] > 1.5;
    if (inSh) cur.push(`${x},${shadowY[i].toFixed(1)}`);
    if ((!inSh || i === xs.length - 1) && cur.length > 1) {
      const xsSeg = cur.map((c) => Number(c.split(',')[0]));
      const back = [...xsSeg].reverse().map((xx) => `${xx},${yAt(xx).toFixed(1)}`);
      segs.push(`M ${cur.join(' L ')} L ${back.join(' L ')} Z`);
    }
    if (!inSh) cur = [];
  });
  return (
    <Svg cam={camZoom(push, W / 2, 1080)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1050} r={820} fill={C.plum} opacity={0.75} filter="url(#blur30)" />
      <Bokeh s={s} seed={51} o={0.45} color={C.goldHot} />
      <g opacity={inK}>
        <clipPath id="magClip">
          <circle cx={cx} cy={cy} r={R} />
        </clipPath>
        <circle cx={cx} cy={cy} r={R + 20} fill="rgba(23,10,16,0.6)" />
        <g clipPath="url(#magClip)">
          <rect x={0} y={cy - R} width={W} height={2 * R} fill="#8A5A66" />
          <rect x={0} y={cy - R} width={W} height={2 * R} fill={C.goldHot} opacity={0.12 + 0.1 * swing} />
          {Array.from({length: 9}).map((_, i) => {
            const off = (i - 4) * 70;
            const dx = Math.cos(ang);
            const dy = Math.sin(ang);
            const x0 = lampX - dy * off;
            const y0 = lampY + dx * off;
            return <line key={i} x1={x0} y1={y0} x2={x0 + dx * 900} y2={y0 + dy * 900} stroke={C.goldHot} strokeWidth={3} opacity={0.22} />;
          })}
          <path d={`M ${top} L 980,${cy + R} L 100,${cy + R} Z`} fill="url(#reliefG)" />
          <path d={`M ${top}`} stroke="#FFF6E0" strokeWidth={5} fill="none" opacity={0.9} />
          {segs.map((d, i) => (
            <path key={i} d={d} fill="#12050A" opacity={0.25 + 0.7 * sh} />
          ))}
          {Array.from({length: 40}).map((_, i) => (
            <ellipse key={i} cx={120 + rand(i * 3) * 840} cy={1180 + rand(i * 5) * 260} rx={26} ry={12} fill="#F3C9C6" opacity={0.25} />
          ))}
        </g>
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="rgba(238,221,226,0.7)" strokeWidth={6} />
        <circle cx={cx} cy={cy} r={R + 14} fill="none" stroke={C.gold} strokeWidth={3} opacity={0.5} />
        <g transform={`translate(${lampX} ${lampY})`}>
          <circle r={170} fill="url(#lampG)" opacity={0.9} />
          <circle r={38} fill={C.goldHot} />
        </g>
        <g opacity={ease(prog(s, tPore - 0.3, tPore + 0.3))}>
          <line x1={DIPS[1]} y1={yAt(DIPS[1]) + 8} x2={DIPS[1]} y2={1250} stroke={C.plumInk} strokeWidth={3} />
          <Label x={DIPS[1]} y={1285} text="PORE" size={26} color={C.plumInk} />
        </g>
        <g opacity={lineK}>
          <line x1={DIPS[3]} y1={yAt(DIPS[3]) + 8} x2={DIPS[3]} y2={1330} stroke={C.plumInk} strokeWidth={3} />
          <Label x={DIPS[3]} y={1365} text="FINE LINE" size={26} color={C.plumInk} />
        </g>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tAbove - 0.3, tAbove + 0.3))} text="ANGLED LIGHT" color={C.gold} size={30} />
      <Pill x={W / 2} y={1610} k={deep} text="TEXTURE LOOKS DEEPER" color={C.plum} fill={C.blush} size={32} w={600} />
    </Svg>
  );
};

// =============== F: filters erase it all ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tFil = cue('filtered');
  const tErase = cue('erase');
  const push = 1 + 0.06 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const slide = ease(prog(s, tFil - 0.3, tErase + 0.5));
  const er = ease(prog(s, tErase - 0.3, tErase + 0.6));
  const split = -190 + 380 * (0.5 * slide + 0.5 * er);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={61} o={0.55} color={LENS} />
      <g opacity={inK}>
        <Phone x={W / 2} y={1010} sc={1.05} id="filt">
          <Face x={0} y={-30} sc={1.12} shade={0.3} tex={0.9} seed={9} />
          <clipPath id="smoothClip">
            <rect x={-200} y={-400} width={Math.max(0, split + 200)} height={800} />
          </clipPath>
          <g clipPath="url(#smoothClip)">
            <rect x={-200} y={-400} width={400} height={800} fill="url(#screenG)" />
            <g filter="url(#blur4)">
              <Face x={0} y={-30} sc={1.12} shade={0} tex={0} smooth={1} seed={9} />
            </g>
            <rect x={-200} y={-400} width={400} height={800} fill="#FFE9EE" opacity={0.12} />
          </g>
          {split > -190 && <line x1={split} y1={-400} x2={split} y2={260} stroke="#FFFFFF" strokeWidth={5} opacity={0.9} />}
          <g transform="translate(0 228)">
            <text x={-160} y={-18} fontFamily="Poppins" fontWeight={700} fontSize={20} fill={C.blush} letterSpacing={3}>
              SMOOTH
            </text>
            <rect x={-160} y={-4} width={320} height={10} rx={5} fill="rgba(238,221,226,0.3)" />
            <rect x={-160} y={-4} width={320 * slide} height={10} rx={5} fill={LENS} />
            <circle cx={-160 + 320 * slide} cy={1} r={16} fill="#FFFFFF" />
          </g>
        </Phone>
        {Array.from({length: 7}).map((_, i) => {
          const a = (i / 7) * Math.PI * 2 + s * 0.6;
          const rr = 330 + 30 * Math.sin(s * 2 + i);
          const k = er * (0.5 + 0.5 * Math.sin(s * 5 + i * 2));
          return <path key={i} d="M0 -18 L 5 -5 L 18 0 L 5 5 L 0 18 L -5 5 L -18 0 L -5 -5 Z" fill="#FFFFFF" opacity={k} transform={`translate(${W / 2 + Math.cos(a) * rr} ${960 + Math.sin(a) * rr * 1.25})`} />;
        })}
      </g>
      <Pill x={300} y={1560} k={inK} text="REAL" color={C.blush} size={28} w={200} />
      <Pill x={780} y={1560} k={slide} text="FILTERED" color={LENS} size={28} w={260} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tStep = cue('step');
  const tBack = cue('zoom');
  const tWin = cue('window,');
  const tSame = cue('same');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.18 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const soft = ease(prog(s, tWin - 0.3, tWin + 1.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={71} o={0.6} color={C.goldHot} />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.goldHot} opacity={0.06 * soft} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={3} fx={{film: soft * 0.8, filmSheen: prog(s, tWin, tWin + 3)}} />
      </g>
      <Tile x={300} y={700} k={Math.max(k(tStep), ease(prog(s, t0 - 0.2, t0 + 0.3)))} base={base} label="STEP BACK">
        <g>
          <circle cx={-52} cy={0} r={26} fill="#EDBFB6" />
          <path d="M-78 -6 Q -52 -40 -26 -6" fill={HAIR} />
          <g transform={`translate(${12 + 26 * (0.5 + 0.5 * Math.sin(s * 2.5)) * k(tStep)} 0)`}>
            <rect x={-12} y={-30} width={24} height={60} rx={7} fill="none" stroke={C.blush} strokeWidth={6} />
          </g>
          <path d="M-20 52 L 62 52 m -14 -12 l 14 12 l -14 12" stroke={LENS} strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={780} y={700} k={k(tBack)} base={base} label="ZOOM IN IF NEEDED">
        <g>
          <rect x={-56} y={-36} width={112} height={80} rx={16} fill="none" stroke={C.blush} strokeWidth={7} />
          <circle cx={0} cy={4} r={24} fill="url(#lensG)" stroke={LENS} strokeWidth={5} />
          <path d="M44 -58 L 44 -30 M 30 -44 L 58 -44" stroke={LENS} strokeWidth={6} strokeLinecap="round" />
        </g>
      </Tile>
      <Tile x={300} y={1100} k={k(tWin)} base={base} label="WINDOW LIGHT">
        <g>
          <rect x={-50} y={-56} width={100} height={112} rx={8} fill={C.goldHot} opacity={0.35 + 0.4 * soft} />
          <rect x={-50} y={-56} width={100} height={112} rx={8} fill="none" stroke={C.blush} strokeWidth={7} />
          <path d="M0 -56 L 0 56 M -50 0 L 50 0" stroke={C.blush} strokeWidth={6} />
        </g>
      </Tile>
      <Tile x={780} y={1100} k={k(tSame)} base={base} label="SAME LIGHT DAILY">
        <g>
          <rect x={-50} y={-40} width={100} height={90} rx={12} fill="none" stroke={C.blush} strokeWidth={7} />
          <path d="M-50 -14 L 50 -14" stroke={C.blush} strokeWidth={6} />
          <path d="M-26 -52 L -26 -30 M 26 -52 L 26 -30" stroke={C.blush} strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={18} r={16} fill={C.goldHot} />
        </g>
      </Tile>
    </Svg>
  );
};

// =============== H: loop (selfie vs mirror, now matching) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tTruth = cue('truth.');
  const tGlowi = cue('Glowi');
  const scan = prog(s, tTruth - 0.3, tGlowi - 0.1);
  const push = 1 + 0.12 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const truth = ease(prog(s, tTruth - 0.6, tTruth + 0.4));
  const mesh = ease(prog(s, tTruth - 0.2, tTruth + 0.6)) * (1 - cardK);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1100)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
        <Bokeh s={s} top={300} bottom={HORIZON + 200} seed={5} color={C.goldHot} o={0.6} />
        <g transform="translate(0 260)">
          <RealPlane s={s} seed={2} fx={{scan}} />
        </g>
        <g opacity={1 - ease(prog(s, tGlowi - 0.7, tGlowi - 0.1))}>
          <HookImage s={s} worse={1} truth={truth} />
        </g>
        <ScanMesh k={mesh} scan={scan} top={1100} />
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
