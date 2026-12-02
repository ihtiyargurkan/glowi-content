import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, Label, Cite, ScanMesh, EndCard} from './common';

// accent for this topic: jade (gua sha stone)
const JADE = '#8FD8B8';
const JADE_D = '#3E8F72';
const FLUID = '#A8DDF2';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <linearGradient id="jadeG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#D9F7EA" />
        <stop offset="0.35" stopColor="#9FE3C6" />
        <stop offset="0.75" stopColor="#5FB894" />
        <stop offset="1" stopColor="#2F7A5E" />
      </linearGradient>
      <radialGradient id="jadeGlow">
        <stop offset="0" stopColor={JADE} stopOpacity="0.5" />
        <stop offset="1" stopColor={JADE} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="faceSkin" cx="0.45" cy="0.4" r="0.7">
        <stop offset="0" stopColor="#F6D3CC" />
        <stop offset="0.7" stopColor="#E9B3AE" />
        <stop offset="1" stopColor="#C98A8E" />
      </radialGradient>
      <radialGradient id="fluidG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.45" stopColor={FLUID} />
        <stop offset="1" stopColor="#4C9CC6" />
      </radialGradient>
      <radialGradient id="nodeG" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#EFFFF7" />
        <stop offset="0.5" stopColor={JADE} />
        <stop offset="1" stopColor={JADE_D} />
      </radialGradient>
      <linearGradient id="mirrorG" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3A2230" />
        <stop offset="1" stopColor="#24131B" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#jadeGlow)" opacity={0.35} />
    <Bokeh s={s} seed={seed} o={0.5} color={JADE} />
  </g>
);

// ---- gua sha stone (classic notched shape) ----
const Stone: React.FC<{x: number; y: number; rot?: number; sc?: number; o?: number; press?: number}> = ({x, y, rot = 0, sc = 1, o = 1, press = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={190} ry={150} fill="url(#jadeGlow)" />
    <ellipse cx={6} cy={70} rx={110} ry={18} fill="#000" opacity={0.25 + 0.2 * press} filter="url(#blur12)" />
    <path
      d="M-120 -30 C -120 -78, -70 -92, -40 -70 C -22 -58, -12 -46, 0 -46 C 12 -46, 22 -58, 40 -70 C 70 -92, 120 -78, 120 -30 C 120 22, 70 62, 0 64 C -70 62, -120 22, -120 -30 Z"
      fill="url(#jadeG)"
      stroke="#E9FFF5"
      strokeWidth={2.5}
      strokeOpacity={0.7}
    />
    <path d="M-92 -38 C -86 -66, -58 -70, -44 -58" stroke="#FFFFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.7} />
    <path d="M-60 28 C -20 44, 30 44, 70 22" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.35} />
    {Array.from({length: 5}).map((_, i) => (
      <ellipse key={i} cx={-60 + rand(i * 3) * 120} cy={-20 + rand(i * 5) * 50} rx={14 + rand(i) * 18} ry={5} fill="#2F7A5E" opacity={0.18} transform={`rotate(${rand(i * 7) * 60 - 30})`} />
    ))}
  </g>
);

// ---- stylised calm face (front view) ----
const JAW = [
  [168, -30],
  [170, 95],
  [118, 175],
  [0, 212],
];
const bez = (p: number[][], t: number) => {
  const u = 1 - t;
  const x = u * u * u * p[0][0] + 3 * u * u * t * p[1][0] + 3 * u * t * t * p[2][0] + t * t * t * p[3][0];
  const y = u * u * u * p[0][1] + 3 * u * u * t * p[1][1] + 3 * u * t * t * p[2][1] + t * t * t * p[3][1];
  return [x, y];
};
const faceOutline = (puffy: number) => {
  const c = 170 + 34 * puffy;
  const j = 118 + 40 * puffy;
  const chin = 212 - 6 * puffy;
  return `M-168 -30 C -168 -215, 168 -215, 168 -30 C ${c} 95, ${j} 175, 0 ${chin} C ${-j} 175, ${-c} 95, -168 -30 Z`;
};
const Face: React.FC<{x: number; y: number; sc?: number; puffy?: number; jawLine?: number; glow?: number}> = ({x, y, sc = 1, puffy = 0, jawLine = 0, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={-40} rx={300} ry={330} fill={JADE} opacity={0.06 + 0.1 * glow} filter="url(#blur30)" />
    <path d="M-205 40 C -235 -170, -150 -270, 0 -272 C 150 -270, 235 -170, 205 40 C 200 120, 180 200, 150 250 L 120 120 C 140 20, 120 -120, 0 -150 C -120 -120, -140 20, -120 120 L -150 250 C -180 200, -200 120, -205 40 Z" fill="#3B1F2B" />
    <path d="M-70 150 L -76 330 L 76 330 L 70 150 Z" fill="#D9A3A2" />
    <path d={faceOutline(puffy)} fill="url(#faceSkin)" />
    <ellipse cx={-110} cy={95} rx={60 + 20 * puffy} ry={44} fill="#F3B7B7" opacity={0.25 + 0.5 * puffy} filter="url(#blur12)" />
    <ellipse cx={110} cy={95} rx={60 + 20 * puffy} ry={44} fill="#F3B7B7" opacity={0.25 + 0.5 * puffy} filter="url(#blur12)" />
    <path d="M-172 -40 C -170 -190, -60 -230, 20 -212 C 110 -200, 170 -150, 172 -40 C 140 -120, 80 -150, 10 -140 C -60 -150, -130 -120, -172 -40 Z" fill="#4B2733" />
    {[-64, 64].map((ex, i) => (
      <g key={i}>
        <path d={`M${ex - 36} -6 Q ${ex} 16 ${ex + 36} -6`} stroke={C.plum} strokeWidth={6} fill="none" strokeLinecap="round" />
        {[-20, -4, 12, 26].map((d, k) => (
          <line key={k} x1={ex + d} y1={6} x2={ex + d * 1.15} y2={18} stroke={C.plum} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        ))}
        <path d={`M${ex - 40} -48 Q ${ex} -66 ${ex + 40} -50`} stroke="#5A2E3B" strokeWidth={8} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <path d="M0 4 Q -14 56 -8 70 Q 2 78 14 70" stroke="#B9777E" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d="M-40 122 Q 0 140 40 122" stroke="#A8566A" strokeWidth={8} fill="none" strokeLinecap="round" />
    <ellipse cx={-96} cy={60} rx={36} ry={20} fill="#F0A0A6" opacity={0.45} />
    <ellipse cx={96} cy={60} rx={36} ry={20} fill="#F0A0A6" opacity={0.45} />
    {jawLine > 0 && (
      <path d="M-168 -30 C -168 80, -120 150, 0 196 C 120 150, 168 80, 168 -30" stroke={JADE} strokeWidth={7} fill="none" strokeDasharray="22 14" strokeLinecap="round" opacity={jawLine} />
    )}
  </g>
);

// stone gliding along the right jaw, chin -> ear, looping
const stoneOnJaw = (s: number, fx: number, fy: number, sc: number, speed = 0.75) => {
  const ph = (s * speed) % 1;
  const t = 1 - ease(clamp(ph / 0.8));
  const [px, py] = bez(JAW, t);
  const fade = Math.min(1, ph * 8) * (1 - clamp((ph - 0.85) / 0.15));
  return {x: fx + px * sc + 50 * sc, y: fy + py * sc + 30 * sc, rot: -30 + t * 70, o: fade, t};
};

// =============== A: hook — the stone glides along a jawline ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSculpt = cue('sculpt');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const jaw = ease(prog(s, tSculpt - 0.2, tSculpt + 0.5));
  const st = stoneOnJaw(s + 0.6, W / 2, 1060, 1.35);
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={3} cy={1080} />
      <Face x={W / 2} y={1060} sc={1.35} puffy={0.55} jawLine={jaw} glow={jaw} />
      {Array.from({length: 8}).map((_, i) => {
        const tt = clamp(st.t + i * 0.05);
        const [px, py] = bez(JAW, tt);
        return <circle key={i} cx={W / 2 + px * 1.35} cy={1060 + py * 1.35} r={10 - i} fill="#E9FFF5" opacity={0.5 * st.o * (1 - i / 8)} />;
      })}
      <Stone x={st.x} y={st.y} rot={st.rot} sc={0.95} o={st.o} />
      <Pill x={W / 2} y={1520} k={jaw} text="SCULPTED JAW?" color={JADE} size={34} />
    </Svg>
  );
};

// =============== B: less puffy — but fat and bone stay ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tPuffy = cue('puffy.');
  const tBone = cue('bone.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const deflate = ease(prog(s, tPuffy - 0.4, tPuffy + 0.6));
  const xray = ease(prog(s, cue('move') - 0.3, tBone + 0.2));
  const st = stoneOnJaw(s, W / 2, 1050, 1.3, 0.9);
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={13} />
      <Face x={W / 2} y={1050} sc={1.3} puffy={0.55 * (1 - deflate)} glow={deflate * (1 - xray)} />
      <Stone x={st.x} y={st.y} rot={st.rot} sc={0.78} o={st.o * (1 - xray)} />
      <g opacity={xray}>
        <path d={faceOutline(0)} transform={`translate(${W / 2} 1050) scale(1.3)`} fill="#3A2A55" opacity={0.38} />
        <g transform={`translate(${W / 2} 1050) scale(1.3)`}>
          {[
            [-104, 70, 46, 32],
            [104, 70, 46, 32],
            [-70, 130, 34, 24],
            [70, 130, 34, 24],
          ].map(([x, y, rx, ry], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={C.oil} opacity={0.75} />
              <ellipse cx={x - rx * 0.3} cy={y - ry * 0.35} rx={rx * 0.3} ry={ry * 0.25} fill="#FFF1C2" opacity={0.7} />
            </g>
          ))}
          <path d="M-150 -10 C -150 70, -110 150, 0 178 C 110 150, 150 70, 150 -10" stroke="#F4EBD8" strokeWidth={26} fill="none" strokeLinecap="round" />
          <path d="M-150 -10 C -150 70, -110 150, 0 178 C 110 150, 150 70, 150 -10" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
          <path d="M-150 -10 L -142 -90 M150 -10 L 142 -90" stroke="#F4EBD8" strokeWidth={22} strokeLinecap="round" />
        </g>
        <Pill x={W / 2 - 250} y={1150} k={1} text="FAT" color={C.oil} size={30} />
        <Pill x={W / 2 + 240} y={1330} k={1} text="BONE" color={C.moon} size={30} />
      </g>
      <Pill x={W / 2} y={560} k={deflate * (1 - xray)} text="LESS PUFFY" color={JADE} size={32} />
      <Pill x={W / 2} y={1560} k={ease(prog(s, tBone - 0.2, tBone + 0.3))} text="FAT + BONE STAY PUT" color={C.blush} size={30} />
    </Svg>
  );
};

// =============== C: fluid like water in a sponge -> strokes push it to lymph nodes ===============
const DROPS = Array.from({length: 46}).map((_, i) => ({x: 40 + rand(i * 7 + 2) * 1000, y: 1040 + rand(i * 11 + 5) * 420, r: 9 + rand(i * 3) * 9}));
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tSponge = cue('sponge.');
  const tStroke = cue('strokes');
  const tLymph = cue('lymph');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const fill = ease(prog(s, t0, tSponge + 0.3));
  const sponge = ease(prog(s, tSponge - 1.0, tSponge - 0.2)) * (1 - ease(prog(s, tStroke + 0.6, tStroke + 1.2)));
  const squeeze = ease(prog(s, cue('Gentle') - 0.2, cue('Gentle') + 0.5));
  const sweep = prog(s, tStroke - 0.2, tStroke + 2.2);
  const drain = ease(prog(s, tStroke, tLymph + 1.0));
  const nodeK = ease(prog(s, tLymph - 0.4, tLymph + 0.3));
  const top = 900;
  const sx = -120 + sweep * 1300;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} cy={1100} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={150} seed={6} />
        <path d="M600 1500 C 760 1480, 860 1380, 940 1200 C 980 1100, 1000 1000, 1010 900" stroke={JADE} strokeWidth={34} fill="none" opacity={0.35 + 0.4 * nodeK} strokeLinecap="round" />
        <path d="M600 1500 C 760 1480, 860 1380, 940 1200 C 980 1100, 1000 1000, 1010 900" stroke="#E9FFF5" strokeWidth={8} fill="none" opacity={0.3 + 0.5 * nodeK} strokeLinecap="round" strokeDasharray="10 26" strokeDashoffset={-s * 80} />
        {[
          [940, 1200, 46],
          [1006, 940, 38],
          [780, 1460, 36],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * nodeK + 0.05 * Math.sin(s * 3 + i) * nodeK})`}>
            <circle r={r * 2.2} fill={JADE} opacity={0.25 * nodeK} filter="url(#blur12)" />
            <ellipse rx={r} ry={r * 0.8} fill="url(#nodeG)" />
          </g>
        ))}
        {DROPS.map((d, i) => {
          const k = clamp(fill * 1.6 - rand(i * 13) * 0.6);
          const own = clamp((sx - d.x) / 260);
          const go = drain * own;
          const x = d.x + (800 - d.x) * go * 0.6 + go * 220;
          const y = d.y + (1380 - d.y) * go * 0.7;
          return <circle key={i} cx={x} cy={y + Math.sin(s * 2 + i) * 4} r={d.r * k * (1 - 0.5 * go)} fill="url(#fluidG)" opacity={0.9 * (1 - go * 0.85)} />;
        })}
        <Label x={90} y={top - 40} text="UNDER THE SKIN · FLUID" size={32} anchor="start" k={inK * (1 - sponge)} />
      </g>
      <g transform={`translate(${W / 2} 690) scale(${(1.9 + 0.5 * sponge) * (1 + 0.12 * squeeze)} ${(1.9 + 0.5 * sponge) * (1 - 0.3 * squeeze)})`} opacity={sponge}>
        <ellipse rx={230} ry={150} fill={FLUID} opacity={0.25} filter="url(#blur30)" />
        <rect x={-150} y={-80} width={300} height={160} rx={30} fill="#F2D27A" />
        {Array.from({length: 16}).map((_, i) => (
          <ellipse key={i} cx={-120 + rand(i * 3) * 240} cy={-55 + rand(i * 5) * 110} rx={8 + rand(i) * 10} ry={6 + rand(i * 2) * 7} fill="#C99A3E" />
        ))}
        {Array.from({length: 4}).map((_, i) => {
          const ph = (s * 0.9 + i * 0.25) % 1;
          return <path key={i} d="M0 -16 C 9 -5, 14 3, 14 10 a 14 14 0 0 1 -28 0 c 0 -7 5 -15 14 -26 Z" fill="url(#fluidG)" transform={`translate(${-90 + i * 60} ${90 + ph * (60 + 140 * squeeze)}) scale(${1 + squeeze})`} opacity={(1 - ph) * (0.4 + 0.6 * squeeze)} />;
        })}
      </g>
      {sweep > 0 && sweep < 1 && <Stone x={sx} y={top - 30} rot={-8} sc={0.75} o={Math.min(1, sweep * 6) * (1 - clamp((sweep - 0.85) / 0.15))} press={0.4} />}
      <Pill x={W / 2} y={560} k={nodeK} text="→ LYMPH NODES" color={JADE} size={32} />
      <g transform="translate(800 1110)"><Pill x={0} y={0} k={nodeK} text="LYMPH NODE" color={JADE} size={24} /></g>
    </Svg>
  );
};

// =============== D: mirror — sharper, but the fluid comes back ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tSharp = cue('sharper');
  const tShift = cue('shift,');
  const tBack = cue('back.', 3);
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const sharp = ease(prog(s, tSharp - 0.4, tSharp + 0.4));
  const back = ease(prog(s, tBack - 0.9, tBack + 0.6));
  const puffy = 0.9 * (1 - sharp) + 0.9 * back;
  const clockA = prog(s, tShift, tBack + 0.8) * 300;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} cy={1080} />
      <ellipse cx={W / 2} cy={1060} rx={400} ry={520} fill="url(#mirrorG)" stroke="#E8C27A" strokeWidth={14} />
      <ellipse cx={W / 2} cy={1060} rx={384} ry={504} fill="none" stroke="#FFE3A8" strokeWidth={3} opacity={0.5} />
      <clipPath id="mirClip">
        <ellipse cx={W / 2} cy={1060} rx={384} ry={504} />
      </clipPath>
      <g clipPath="url(#mirClip)">
        <Face x={W / 2} y={1080} sc={1.2} puffy={puffy} glow={sharp * (1 - back)} />
        <rect x={W / 2 - 600 + ((s * 60) % 500)} y={500} width={160} height={1200} fill="#FFFFFF" opacity={0.08} transform="skewX(-20)" />
      </g>
      <g opacity={sharp * (1 - back)}>
        <path d="M-168 -30 C -168 80, -120 150, 0 196 C 120 150, 168 80, 168 -30" transform={`translate(${W / 2} 1080) scale(1.2)`} stroke={JADE} strokeWidth={6} fill="none" opacity={0.9} />
      </g>
      {back > 0 &&
        Array.from({length: 14}).map((_, i) => {
          const a = rand(i * 5);
          const side = i % 2 ? 1 : -1;
          const k = clamp(back * 1.5 - rand(i * 9) * 0.5);
          const x = W / 2 + side * (420 - 230 * k) + (a - 0.5) * 60;
          const y = 1120 + (rand(i * 3) - 0.5) * 220;
          return <circle key={i} cx={x} cy={y} r={14} fill="url(#fluidG)" opacity={k * (1 - 0.6 * clamp(k * 1.5 - 0.5))} />;
        })}
      <g transform="translate(200 1560)" opacity={ease(prog(s, tShift - 0.2, tShift + 0.4))}>
        <circle r={66} fill="rgba(23,10,16,0.7)" stroke={C.blush} strokeWidth={4} />
        <line x1={0} y1={0} x2={0} y2={-44} stroke={C.blush} strokeWidth={6} strokeLinecap="round" transform={`rotate(${clockA})`} />
        <line x1={0} y1={0} x2={30} y2={0} stroke={C.blush} strokeWidth={6} strokeLinecap="round" transform={`rotate(${clockA / 12})`} />
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tShift - 0.3, tShift + 0.3))} text="FLUID SHIFT" color={FLUID} size={32} />
      <Pill x={W / 2} y={1700} k={back} text="IT COMES BACK" color={C.blush} size={28} />
    </Svg>
  );
};

// =============== E: blood flow — Nielsen 2007, 11 people, 4x, raised for 25 min ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tStudy = cue('study');
  const t11 = cue('11');
  const t4 = cue('4');
  const t25 = cue('25');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const chart = ease(prog(s, tStudy - 0.5, tStudy + 0.2));
  const flush = ease(prog(s, cue('blood') - 0.4, cue('blood') + 0.5));
  const gx0 = 170;
  const gx1 = 930;
  const gy0 = 1500;
  const gh = 560;
  const yOf = (v: number) => gy0 - (v / 4.4) * gh;
  const flow = (m: number) => (m < 0 ? 1 : m < 7.5 ? 4 - 0.25 * (m / 7.5) : 1.9 + 1.85 * Math.exp(-(m - 7.5) / 6));
  const drawP = (4 / 29) * prog(s, t4 - 1.0, t4 - 0.5) + (25 / 29) * ease(prog(s, t4 - 0.5, t25 + 0.8));
  let d = '';
  const N = 80;
  for (let i = 0; i <= N; i++) {
    const m = -4 + (29 * i * drawP) / N;
    const x = gx0 + ((m + 4) / 29) * (gx1 - gx0);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + yOf(flow(m)).toFixed(1);
  }
  const mNow = -4 + 29 * drawP;
  const hx = gx0 + ((mNow + 4) / 29) * (gx1 - gx0);
  const mult = Math.min(4, Math.round(1 + 3 * ease(prog(s, t4 - 0.9, t4 + 0.05))));
  const minutes = Math.max(0, Math.min(25, Math.round(mNow)));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={43} />
      <g opacity={inK * (1 - chart)}>
        <SkinSection s={s} top={760} epi={170} seed={9} flush={flush} />
        <Stone x={300 + ((s * 260) % 600)} y={730} rot={-6} sc={0.7} press={0.5} />
        <Pill x={W / 2} y={1520} k={1} text="SKIN · CAPILLARIES" color={C.blush} size={28} />
        <rect x={-60} y={930} width={W + 120} height={330} fill="#FF3B55" opacity={0.28 * flush} filter="url(#blur30)" />
        {[120, 300, 480, 660, 840, 1000].map((x, i) => {
          const yb = 1010;
          const yt = 900 - 30 * flush;
          const w = 8 + 12 * flush;
          return (
            <g key={i}>
              <path d={`M${x - 22} ${yb} C ${x - 24} ${yt + 30}, ${x - 14} ${yt}, ${x} ${yt} C ${x + 14} ${yt}, ${x + 24} ${yt + 30}, ${x + 22} ${yb}`} stroke="#FF4F64" strokeWidth={w + 16} fill="none" opacity={0.35 * flush} filter="url(#blur4)" />
              <path d={`M${x - 22} ${yb} C ${x - 24} ${yt + 30}, ${x - 14} ${yt}, ${x} ${yt} C ${x + 14} ${yt}, ${x + 24} ${yt + 30}, ${x + 22} ${yb}`} stroke="#E0384E" strokeWidth={w} fill="none" />
              {[0, 1, 2].map((k) => {
                const ph = (s * (0.3 + 1.2 * flush) + k / 3 + i * 0.1) % 1;
                const t = ph;
                const px = x - 22 + 44 * t;
                const py = yt + 10 + Math.abs(t - 0.5) * 2 * (yb - yt - 10);
                return <circle key={k} cx={px} cy={py} r={7} fill="#FFD6DC" opacity={flush} />;
              })}
            </g>
          );
        })}
        <Pill x={W / 2} y={600} k={flush} text="BLOOD FLOW ↑" color="#FF8A96" size={34} />
      </g>
      {chart > 0 && (
        <g opacity={chart}>
          <rect x={110} y={820} width={880} height={830} rx={40} fill="rgba(23,10,16,0.45)" stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
          <line x1={gx0} y1={gy0} x2={gx1} y2={gy0} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
          <line x1={gx0} y1={gy0} x2={gx0} y2={gy0 - gh} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
          <line x1={gx0} y1={yOf(1)} x2={gx1} y2={yOf(1)} stroke="rgba(238,221,226,0.35)" strokeWidth={2} strokeDasharray="10 10" />
          <text x={gx1} y={yOf(1) - 14} textAnchor="end" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} opacity={0.9}>
            BEFORE
          </text>
          <text x={gx0 + (4 / 29) * (gx1 - gx0)} y={gy0 + 44} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={JADE}>
            GUA SHA
          </text>
          <text x={gx1} y={gy0 + 44} textAnchor="end" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush}>
            25 MIN
          </text>
          <text x={gx0 - 24} y={gy0 - gh / 2} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3} transform={`rotate(-90 ${gx0 - 24} ${gy0 - gh / 2})`}>
            SURFACE BLOOD FLOW
          </text>
          <path d={d} stroke="#FF6B7A" strokeWidth={16} fill="none" opacity={0.3} filter="url(#blur4)" />
          <path d={d} stroke="#FF6B7A" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          {drawP > 0 && <circle cx={hx} cy={yOf(flow(mNow))} r={14} fill="#FFE3E6" />}
          <g transform={`translate(${W / 2 + 140} 930) scale(${0.8 + 0.2 * ease(prog(s, t4 - 0.6, t4 + 0.2))})`} opacity={ease(prog(s, t4 - 0.9, t4 - 0.4))}>
            <rect x={-150} y={-62} width={300} height={112} rx={56} fill={C.blush} />
            <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={62} fill={C.plum}>
              {mult}×
            </text>
          </g>
          <g transform="translate(370 930)" opacity={ease(prog(s, t4 + 0.6, t4 + 1.0))}>
            <circle r={62} fill="rgba(23,10,16,0.7)" stroke={JADE} strokeWidth={4} />
            <circle r={62} fill="none" stroke={JADE} strokeWidth={10} pathLength={100} strokeDasharray={`${Math.max(0, mNow) * 4} 100`} transform="rotate(-90)" />
            <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.white}>
              {minutes}
            </text>
            <text y={40} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={18} fill={C.blush}>
              MIN
            </text>
          </g>
        </g>
      )}
      <Pill x={W / 2} y={560} k={ease(prog(s, t11 - 0.3, t11 + 0.3))} text="11 PEOPLE · ON THE BACK" color={JADE} size={30} />
      <g opacity={chart * (1 - ease(prog(s, t4 - 0.6, t4 - 0.1)))}>
        {Array.from({length: 11}).map((_, i) => {
          const k = ease(prog(s, t11 - 0.4 + i * 0.06, t11 + i * 0.06));
          const x = 200 + i * 68;
          return (
            <g key={i} transform={`translate(${x} 1200) scale(${k})`} opacity={k}>
              <circle cy={-60} r={22} fill={C.blush} />
              <path d="M-30 30 C -30 -20, 30 -20, 30 30 Z" fill={C.blush} />
              <path d="M-14 -10 l 0 36 M0 -14 l 0 40 M14 -10 l 0 36" stroke="#FF6B7A" strokeWidth={4} opacity={0.8} />
            </g>
          );
        })}
      </g>
      <Cite text="Nielsen et al., Explore (NY), 2007 · no control group · curve shape illustrative" k={chart} y={1720} />
    </Svg>
  );
};

// =============== F: claims vs data; pressing too hard bruises ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tData = cue('data.');
  const tPress = cue('pressing');
  const tBruise = cue('bruise');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const scaleK = ease(prog(s, t0 - 0.6, t0 + 0.2)) * (1 - ease(prog(s, tPress - 0.6, tPress)));
  const tip = ease(prog(s, tData - 0.6, tData + 0.3));
  const macro = ease(prog(s, tPress - 0.5, tPress + 0.2));
  const bruise = ease(prog(s, tBruise - 0.3, tBruise + 0.8));
  const claims = ['SCULPTS', 'SLIMS', 'LIFTS'];
  const beamA = 8 * tip;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} />
      <g opacity={inK * scaleK}>
        <g transform={`translate(${W / 2} 900)`}>
          <path d="M-20 520 L 20 520 L 10 0 L -10 0 Z" fill="#E8C27A" />
          <rect x={-120} y={510} width={240} height={26} rx={12} fill="#E8C27A" />
          <g transform={`rotate(${-beamA})`}>
            <rect x={-380} y={-10} width={760} height={20} rx={10} fill="#F4DDA6" />
            <circle r={22} fill="#FFE3A8" />
            <g transform={`translate(-330 0) rotate(${beamA})`}>
              <line x1={-90} y1={0} x2={-110} y2={230} stroke="#E8C27A" strokeWidth={3} />
              <line x1={90} y1={0} x2={110} y2={230} stroke="#E8C27A" strokeWidth={3} />
              <path d="M-140 230 L 140 230 Q 120 290 0 290 Q -120 290 -140 230 Z" fill="#E8C27A" />
              {claims.map((c, i) => (
                <g key={i} transform={`translate(0 ${200 - i * 64})`} opacity={ease(prog(s, t0 - 0.2 + i * 0.3, t0 + 0.2 + i * 0.3))}>
                  <rect x={-130} y={-30} width={260} height={60} rx={30} fill="rgba(23,10,16,0.8)" stroke={C.uvb} strokeWidth={3} />
                  <text y={11} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.uvb} letterSpacing={3}>
                    {c}
                  </text>
                </g>
              ))}
            </g>
            <g transform={`translate(330 0) rotate(${beamA})`}>
              <line x1={-90} y1={0} x2={-110} y2={230} stroke="#E8C27A" strokeWidth={3} />
              <line x1={90} y1={0} x2={110} y2={230} stroke="#E8C27A" strokeWidth={3} />
              <path d="M-140 230 L 140 230 Q 120 290 0 290 Q -120 290 -140 230 Z" fill="#E8C27A" />
              <g transform="translate(0 190)">
                <rect x={-60} y={-34} width={120} height={70} rx={8} fill="#FBF3EA" />
                {[0, 1, 2].map((i) => (
                  <rect key={i} x={-44} y={-20 + i * 18} width={i === 2 ? 50 : 88} height={7} rx={3} fill="#C9A9B4" />
                ))}
              </g>
              <Label x={0} y={350} text="LITTLE PROOF" size={32} />
            </g>
          </g>
        </g>
      </g>
      <Pill x={W / 2} y={560} k={tip * scaleK} text="CLAIMS > DATA" color={C.uvb} size={32} />
      {macro > 0 && (
        <g opacity={macro}>
          <SkinMacro cx={W / 2} cy={1050} r={330} seed={21} redness={0.25 + 0.4 * bruise} />
          {Array.from({length: 36}).map((_, i) => {
            const a = rand(i * 3) * Math.PI * 2;
            const rr = Math.sqrt(rand(i * 7)) * 190;
            const k = clamp(bruise * 1.6 - rand(i * 11) * 0.6);
            return <circle key={i} cx={W / 2 + Math.cos(a) * rr * 1.2} cy={1080 + Math.sin(a) * rr * 0.7} r={(4 + rand(i) * 6) * k} fill="#8E1F3A" opacity={0.85 * k} />;
          })}
          <ellipse cx={W / 2} cy={1090} rx={210 * bruise} ry={120 * bruise} fill="#6B2448" opacity={0.28 * bruise} filter="url(#blur12)" />
          <Stone x={W / 2 + 40} y={900 + 30 * Math.sin(s * 6) * (1 - bruise)} rot={-18} sc={0.9} press={1} />
          {[-1, 1].map((sd, i) => (
            <path key={i} d={`M${W / 2 + sd * 170} 640 l 0 90 m -26 -30 l 26 30 l 26 -30`} stroke={C.uvb} strokeWidth={9} fill="none" strokeLinecap="round" opacity={macro * (0.6 + 0.4 * Math.sin(s * 8))} />
          ))}
          <Pill x={W / 2} y={1560} k={bruise} text="TOO HARD = BRUISES" color={C.uvb} size={30} />
        </g>
      )}
      <Cite text="Dermatology Times, Aug 2026 · Cleveland Clinic, 2025" k={inK} y={1700} />
    </Svg>
  );
};

// =============== G: the fix — gentle massage, shown on the face ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tGentle = cue('gentle', 6);
  const tLight = cue('Light');
  const tSerum = cue('serum,');
  const tOut = cue('outward');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const lk = ease(prog(s, tLight - 0.3, tLight + 0.3));
  const sk = ease(prog(s, tSerum - 0.3, tSerum + 0.3));
  const ok = ease(prog(s, tOut - 0.3, tOut + 0.3));
  const st = stoneOnJaw(s + 0.6, W / 2, 1060, 1.35);
  const sheenX = ((s - tSerum) * 500) % 1400;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={69} cy={1080} />
      <Face x={W / 2} y={1060} sc={1.35} puffy={0.45} glow={0.5 + 0.5 * sk} />
      {/* serum gloss */}
      {sk > 0 && (
        <g opacity={sk}>
          <clipPath id="faceClipG">
            <path d={faceOutline(0.45)} transform={`translate(${W / 2} 1060) scale(1.35)`} />
          </clipPath>
          <g clipPath="url(#faceClipG)">
            <rect x={-200} y={700} width={W + 400} height={800} fill="#FFFFFF" opacity={0.12} />
            <rect x={-300 + sheenX} y={600} width={140} height={1000} fill="#FFFFFF" opacity={0.35} transform="skewX(-20)" filter="url(#blur12)" />
          </g>
          {Array.from({length: 3}).map((_, i) => {
            const ph = (s * 0.8 + i / 3) % 1;
            return <path key={i} d="M0 -26 C 12 -9, 19 2, 19 12 a 19 19 0 0 1 -38 0 c 0 -10 7 -21 19 -38 Z" fill={FLUID} transform={`translate(${W / 2 - 60 + i * 60} ${640 + ph * 300})`} opacity={(1 - ph) * 0.9} />;
          })}
        </g>
      )}
      {/* outward sweep arrows */}
      {ok > 0 &&
        [-1, 1].map((sd) =>
          [0, 1, 2].map((r) => {
            const ph = (s * 0.9 + r * 0.33) % 1;
            const y = 960 + r * 110;
            const x0 = W / 2 + sd * 40;
            const x1 = W / 2 + sd * (90 + 200 * ph);
            return <path key={`${sd}${r}`} d={`M${x0} ${y} L ${x1} ${y - 30 * ph} M${x1 - sd * 22} ${y - 30 * ph - 16} L ${x1} ${y - 30 * ph} L ${x1 - sd * 22} ${y - 30 * ph + 16}`} stroke={JADE} strokeWidth={9} fill="none" strokeLinecap="round" opacity={ok * (1 - ph)} />;
          }),
        )}
      <Stone x={st.x} y={st.y} rot={st.rot} sc={0.8} o={st.o} />
      {/* feather-light pressure meter */}
      <g transform="translate(160 1080)" opacity={lk}>
        <rect x={-30} y={-180} width={60} height={360} rx={30} fill="rgba(23,10,16,0.7)" stroke={C.blush} strokeWidth={3} />
        <rect x={-18} y={180 - 12 - 90} width={36} height={90} rx={18} fill={JADE} />
        <Label x={0} y={230} text="LIGHT" size={28} color={JADE} />
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tGentle - 0.3, tGentle + 0.3)) * (1 - lk)} text="GENTLE MASSAGE" color={JADE} size={32} />
      <Pill x={W / 2} y={560} k={lk * (1 - sk)} text="LIGHT PRESSURE" color={JADE} size={32} />
      <Pill x={W / 2} y={560} k={sk * (1 - ok)} text="SLIPPERY SERUM" color={FLUID} size={32} />
      <Pill x={W / 2} y={560} k={ok} text="CENTER → OUTWARD" color={JADE} size={32} />
      <Cite text="Technique: Cleveland Clinic, 2025" k={lk} y={1700} />
    </Svg>
  );
};

// =============== H: loop (face + stone) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tFluid = cue('fluid', 7);
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const jawK = ease(prog(s, t0 - 0.2, t0 + 0.5));
  const cyc = 0.5 + 0.5 * Math.sin((s - t0) * 3);
  const fl = ease(prog(s, tFluid - 0.3, tFluid + 0.4));
  const scan = prog(s, tFluid, tGlowi - 0.1);
  const st = stoneOnJaw(s + 0.6, W / 2, 1060, 1.35);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1150)}>
        <g opacity={fade}>
          <Bg s={s} seed={3} cy={1080} />
          <Face x={W / 2} y={1060} sc={1.35} puffy={0.2 + 0.7 * cyc} glow={fl} />
          <path d="M-168 -30 C -168 80, -120 150, 0 196 C 120 150, 168 80, 168 -30" transform={`translate(${W / 2} 1060) scale(1.35)`} stroke={C.moon} strokeWidth={6} fill="none" opacity={0.9 * jawK * (1 - cardK)} />
          <Pill x={W / 2} y={620} k={jawK * (1 - fl)} text="JAW: SAME" color={C.moon} size={30} />
          <Stone x={st.x} y={st.y} rot={st.rot} sc={0.8} o={st.o} />
          {fl > 0 &&
            Array.from({length: 12}).map((_, i) => {
              const side = i % 2 ? 1 : -1;
              const ph = (s * 0.6 + rand(i * 3)) % 1;
              return <circle key={i} cx={W / 2 + side * (120 + rand(i * 7) * 120)} cy={1150 + rand(i * 5) * 150 - ph * 40} r={12} fill="url(#fluidG)" opacity={fl * (0.4 + 0.6 * Math.sin(ph * Math.PI))} />;
            })}
          <Pill x={W / 2} y={1560} k={fl * (1 - cardK)} text="FLUID, NOT BONE" color={FLUID} size={30} />
          {scan > 0 && scan < 1 && (
            <g>
              <rect x={0} y={700 + 760 * scan - 3} width={W} height={6} fill={C.blush} opacity={0.9} />
              <rect x={0} y={700 + 760 * scan - 50} width={W} height={100} fill={C.blush} opacity={0.2} filter="url(#blur12)" />
            </g>
          )}
          <ScanMesh k={ease(prog(s, tFluid, tFluid + 0.6)) * (1 - cardK) * 0.6} scan={scan} top={760} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
