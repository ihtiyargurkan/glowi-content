import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinMacro, SkinSection} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Face, Nodes, Bubbles, mix} from './kit';

// topic accent: DNA mint; light = gold; inflammation = red
const MINT = '#9FE6CB';
const RED = '#E0465C';
const SvgA: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={MINT} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// ---------- DNA helix along a straight line ----------
const Helix: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; s: number; amp?: number; wl?: number; o?: number; w?: number}> = ({x0, y0, x1, y1, k, s, amp = 34, wl = 150, o = 1, w = 7}) => {
  if (k < 0.01) return null;
  const L = Math.hypot(x1 - x0, y1 - y0);
  const ux = (x1 - x0) / L;
  const uy = (y1 - y0) / L;
  const px = -uy;
  const py = ux;
  const n = Math.max(4, Math.floor((L * k) / 8));
  const ph = s * 2.2;
  const pt = (t: number, side: number) => {
    const off = Math.sin((t / wl) * Math.PI * 2 + ph + side * Math.PI) * amp;
    return [x0 + ux * t + px * off, y0 + uy * t + py * off];
  };
  let a = '';
  let b = '';
  for (let i = 0; i <= n; i++) {
    const t = (i / n) * L * k;
    const [ax, ay] = pt(t, 0);
    const [bx, by] = pt(t, 1);
    a += (i ? 'L' : 'M') + ax.toFixed(1) + ' ' + ay.toFixed(1);
    b += (i ? 'L' : 'M') + bx.toFixed(1) + ' ' + by.toFixed(1);
  }
  const rungs = Math.floor((L * k) / (wl / 5));
  return (
    <g opacity={o}>
      <path d={a} stroke={MINT} strokeWidth={w * 4} fill="none" opacity={0.25} filter="url(#blur12)" />
      {Array.from({length: rungs}).map((_, i) => {
        const t = (i + 0.5) * (wl / 5);
        const [ax, ay] = pt(t, 0);
        const [bx, by] = pt(t, 1);
        return <line key={i} x1={ax} y1={ay} x2={bx} y2={by} stroke={i % 2 ? C.goldHot : MINT} strokeWidth={w * 0.7} opacity={0.75} strokeLinecap="round" />;
      })}
      <path d={a} stroke={MINT} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={b} stroke={C.blush} strokeWidth={w} fill="none" strokeLinecap="round" />
    </g>
  );
};

// ---------- pimple ----------
const Pimple: React.FC<{x: number; y: number; r: number; k: number; head?: boolean}> = ({x, y, r, k, head}) =>
  k > 0.01 ? (
    <g opacity={k} transform={`translate(${x} ${y}) scale(${0.5 + 0.5 * k})`}>
      <circle r={r * 2.1} fill="url(#redG)" opacity={0.7} />
      <circle r={r} fill="#D85566" />
      <circle cx={-r * 0.3} cy={-r * 0.35} r={r * 0.42} fill="#F4A3A8" opacity={0.8} />
      {head && <circle r={r * 0.38} fill="#FFF3D9" />}
    </g>
  ) : null;

const SPOTS: [number, number, number, boolean][] = [
  [-150, 110, 16, true],
  [165, 135, 14, false],
  [-95, 205, 12, false],
  [115, 235, 15, true],
  [10, 330, 13, false],
  [-70, -215, 12, false],
  [70, -240, 11, true],
  [205, 40, 12, false],
];
const FaceSpots: React.FC<{id: string; x: number; y: number; sc: number; k: number; stagger?: number}> = ({id, x, y, sc, k, stagger = 0.08}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <g clipPath={`url(#${id}c)`}>
      {SPOTS.map(([px, py, r, h], i) => (
        <Pimple key={i} x={px} y={py} r={r * 1.25} k={ease(clamp(k * (1 + SPOTS.length * stagger) - i * stagger))} head={h} />
      ))}
    </g>
  </g>
);

// ---------- gilded portrait frame with a face ----------
type FrameP = {id: string; s: number; x: number; y: number; w: number; h: number; label: string; hair: string; a?: number; lines?: number; spots: number; hi?: number; scan?: number; o?: number};
const Frame: React.FC<FrameP> = ({id, s, x, y, w, h, label, hair, a = 1, lines = 0, spots, hi = 0, scan = 0, o = 1}) => {
  const fx = x;
  const fy = y + h * 0.1;
  const sc = (h / 1000) * 1.05;
  const sway = Math.sin(s * 1.3 + x * 0.01) * 0.8;
  return (
    <g opacity={o} transform={`rotate(${sway} ${x} ${y - h / 2})`}>
      <circle cx={x} cy={y} r={w * 0.75} fill={C.goldHot} opacity={0.1 + 0.25 * hi} filter="url(#blur30)" />
      <rect x={x - w / 2 - 18} y={y - h / 2 - 18} width={w + 36} height={h + 36} rx={22} fill="url(#padG)" stroke="#8A5A2C" strokeWidth={3} />
      <rect x={x - w / 2 - 6} y={y - h / 2 - 6} width={w + 12} height={h + 12} rx={14} fill="none" stroke="#FFF0C4" strokeWidth={3} opacity={0.7} />
      <clipPath id={`${id}fr`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={10} />
      </clipPath>
      <g clipPath={`url(#${id}fr)`}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={C.plum} />
        <circle cx={x} cy={y - h * 0.1} r={w * 0.7} fill={MINT} opacity={0.12} filter="url(#blur30)" />
        <Face id={id} s={s + x * 0.003} x={fx} y={fy} sc={sc} a={a} lines={lines} hair={hair} smile={1.1} scan={scan} />
        <FaceSpots id={id} x={fx} y={fy} sc={sc} k={spots} />
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill="url(#accG)" opacity={0.12 * hi} />
      </g>
      <g transform={`translate(${x} ${y + h / 2 + 18})`}>
        <rect x={-label.length * 11 - 26} y={-22} width={label.length * 22 + 52} height={44} rx={10} fill="#2A151D" stroke="#C99A55" strokeWidth={3} />
        <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.goldHot} letterSpacing={4}>
          {label}
        </text>
      </g>
    </g>
  );
};

// the family wall (used by the hook and the loop)
const FR = {
  g: {x: 285, y: 790, w: 360, h: 450},
  m: {x: 795, y: 790, w: 360, h: 450},
  y: {x: 540, y: 1350, w: 420, h: 520},
};
const FamilyWall: React.FC<{s: number; sp: [number, number, number]; thread: number; hiYou?: number; scan?: number}> = ({s, sp, thread, hiYou = 0, scan = 0}) => (
  <g>
    <Helix x0={FR.g.x + 120} y0={FR.g.y} x1={FR.m.x - 120} y1={FR.m.y} k={ease(clamp(thread * 2))} s={s} amp={26} wl={120} w={6} />
    <Helix x0={FR.m.x} y0={FR.m.y + 200} x1={FR.y.x + 120} y1={FR.y.y - 200} k={ease(clamp(thread * 2 - 1))} s={s} amp={26} wl={120} w={6} />
    <Frame id="fG" s={s} {...FR.g} label="GRANDMA" hair="#B9AEB2" lines={1} spots={sp[0]} />
    <Frame id="fM" s={s} {...FR.m} label="MOM" hair="#6E3A33" spots={sp[1]} />
    <Frame id="fY" s={s} {...FR.y} label="YOU" hair="#3A2124" a={0.62} spots={sp[2]} hi={hiYou} scan={scan} />
  </g>
);

// =============== A: hook — acne in every frame of the family wall ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tF = cue('family', 0);
  const push = 1.0 + 0.09 * ease(prog(s, 0, 2.3));
  const sp: [number, number, number] = [ease(prog(s, -0.4, 0.5)), ease(prog(s, 0.25, 1.0)), ease(prog(s, 0.8, tF + 0.3))];
  const thread = ease(prog(s, 0.0, tF + 0.4));
  return (
    <SvgA cam={`${camZoom(push, 540, 1250)} rotate(${mix(-1.5, 0, ease(prog(s, 0, 2.2)))} 540 1100)`}>
      <Bg s={s} seed={3} glow={0.5} bokeh={MINT} cy={1000} />
      <FamilyWall s={s} sp={sp} thread={thread} hiYou={at(s, tF, 0.4, 0.4)} />
    </SvgA>
  );
};

// =============== B: not dirt, not luck — built in ===============
const PIPS: Record<number, [number, number][]> = {
  1: [[0, 0]],
  2: [[-1, -1], [1, 1]],
  3: [[-1, -1], [0, 0], [1, 1]],
  4: [[-1, -1], [1, -1], [-1, 1], [1, 1]],
  5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]],
  6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]],
};
const Die: React.FC<{x: number; y: number; r: number; face: number; rot: number; k: number}> = ({x, y, r, face, rot, k}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={k}>
      <rect x={-r + 6} y={-r + 10} width={2 * r} height={2 * r} rx={r * 0.28} fill="#000" opacity={0.25} filter="url(#blur12)" />
      <rect x={-r} y={-r} width={2 * r} height={2 * r} rx={r * 0.28} fill="#FBF3F5" stroke="#B48C98" strokeWidth={4} />
      <rect x={-r + 8} y={-r + 8} width={2 * r - 16} height={r * 0.5} rx={r * 0.2} fill="#fff" opacity={0.6} />
      {PIPS[face].map(([a, b], i) => (
        <circle key={i} cx={a * r * 0.5} cy={b * r * 0.5} r={r * 0.15} fill={C.plum} />
      ))}
    </g>
  ) : null;
const StrikeChip: React.FC<{x: number; y: number; text: string; k: number; strike: number; color?: string}> = ({x, y, text, k, strike, color = C.white}) => {
  if (k < 0.01) return null;
  const w = text.length * 34 * 0.7 + 52;
  return (
    <g>
      <Chip x={x} y={y} text={text} k={k} color={color} size={34} />
      <line x1={x - w / 2 + 10} y1={y - 8} x2={x - w / 2 + 10 + (w - 20) * strike} y2={y - 8} stroke={C.uvb} strokeWidth={7} strokeLinecap="round" opacity={clamp(k * 2 - 1)} />
    </g>
  );
};
const BSPOTS: [number, number, number, boolean][] = [[-120, -60, 26, true], [90, 40, 22, false], [-20, 150, 20, true], [150, -140, 18, false], [-190, 110, 17, false]];
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tD = cue('dirty');
  const tL = cue('luck.');
  const tF = cue('family', 1);
  const tB = cue('built.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const foam = Math.sin(Math.PI * clamp(prog(s, tD - 0.4, tD + 1.1)));
  const dK = at(s, tD, 0.3, 0.3);
  const lK = at(s, tL, 0.5, 0.3);
  const famK = ease(prog(s, tF - 0.3, tF + 0.9));
  const bK = at(s, tB, 0.4, 0.4);
  const cx = 540;
  const cy = 1030;
  const r = 340;
  const roll = easeOut(prog(s, tL - 0.6, tL + 0.5));
  return (
    <SvgA cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={11} glow={0.35 + 0.3 * famK} bokeh={MINT} />
      <Helix x0={cx} y0={640} x1={cx} y1={1720} k={famK} s={s} amp={60} wl={240} w={9} o={0.9} />
      <g opacity={inK} transform={`translate(${cx} ${cy}) scale(${0.9 + 0.1 * inK}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={r + 40} fill={MINT} opacity={0.15 + 0.15 * famK} filter="url(#blur30)" />
        <SkinMacro cx={cx} cy={cy} r={r} seed={9} redness={0.35} />
        <clipPath id="bMac">
          <circle cx={cx} cy={cy} r={r} />
        </clipPath>
        <g clipPath="url(#bMac)">
          {BSPOTS.map(([px, py, rr, h], i) => (
            <Pimple key={i} x={cx + px} y={cy + py} r={rr} k={1} head={h} />
          ))}
          <Bubbles s={s} x={cx - r} y={cy - r} w={2 * r} h={2 * r} n={34} k={foam} seed={4} />
          <g opacity={bK}>
            {Array.from({length: 15}).map((_, i) => (
              <line key={`v${i}`} x1={cx - r + i * 50} y1={cy - r} x2={cx - r + i * 50} y2={cy + r} stroke={MINT} strokeWidth={1.5} opacity={0.35} />
            ))}
            {Array.from({length: 15}).map((_, i) => (
              <line key={`h${i}`} x1={cx - r} y1={cy - r + i * 50} x2={cx + r} y2={cy - r + i * 50} stroke={MINT} strokeWidth={1.5} opacity={0.35} />
            ))}
            {BSPOTS.map(([px, py], i) => (
              <circle key={i} cx={cx + px} cy={cy + py} r={56} fill="none" stroke={MINT} strokeWidth={4} strokeDasharray="12 9" transform={`rotate(${s * 40} ${cx + px} ${cy + py})`} />
            ))}
          </g>
        </g>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={8} opacity={0.85} />
      </g>
      <Die x={mix(-120, 400, roll)} y={1560} r={64} face={roll > 0.95 ? 5 : 1 + (Math.floor(s * 12) % 6)} rot={mix(-200, 8, roll)} k={lK * (1 - bK)} />
      <Die x={mix(1200, 680, roll)} y={1585} r={64} face={roll > 0.95 ? 2 : 1 + (Math.floor(s * 12 + 3) % 6)} rot={mix(220, -12, roll)} k={lK * (1 - bK)} />
      <StrikeChip x={540} y={560} text="DIRTY SKIN" k={dK * (1 - lK)} strike={ease(prog(s, tD + 0.5, tD + 1.0))} />
      <StrikeChip x={540} y={560} text="BAD LUCK" k={lK * (1 - famK)} strike={ease(prog(s, tL + 0.35, tL + 0.85))} />
      <Chip x={540} y={560} k={famK} text="PASSED DOWN" color={MINT} size={34} />
      <Pill x={540} y={1590} k={bK} text="BUILT IN" color={C.plum} fill={MINT} size={40} />
    </SvgA>
  );
};

// =============== C: the pore as a pipe with an oil tap; sticky lining clogs it ===============
const DIALS = [
  {x: 250, label: 'OIL'},
  {x: 540, label: 'LINING'},
  {x: 830, label: 'ALARM'},
];
const Dials: React.FC<{s: number; v: number[]; hi: number[]; k: number}> = ({s, v, hi, k}) => (
  <g opacity={k}>
    {DIALS.map((d, i) => {
      const a = -130 + 260 * v[i];
      return (
        <g key={i} transform={`translate(${d.x} 560)`}>
          <circle r={90} fill={MINT} opacity={0.25 * hi[i]} filter="url(#blur30)" />
          <circle r={58} fill="rgba(23,10,16,0.72)" stroke={hi[i] > 0.5 ? MINT : 'rgba(238,221,226,0.45)'} strokeWidth={hi[i] > 0.5 ? 5 : 3} />
          {Array.from({length: 9}).map((_, j) => (
            <line key={j} x1={0} y1={-46} x2={0} y2={-38} stroke={C.blush} strokeWidth={3} opacity={0.6} transform={`rotate(${-130 + j * 32.5})`} />
          ))}
          <g transform={`rotate(${a + Math.sin(s * 9 + i) * 2 * hi[i]})`}>
            <line x1={0} y1={6} x2={0} y2={-40} stroke={hi[i] > 0.5 ? MINT : C.white} strokeWidth={6} strokeLinecap="round" />
          </g>
          <circle r={8} fill={C.goldHot} />
          <text y={92} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={hi[i] > 0.5 ? MINT : C.blush} letterSpacing={3}>
            {d.label}
          </text>
        </g>
      );
    })}
    <text x={540} y={478} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={MINT} letterSpacing={4} opacity={0.0}>
      SET BY GENES
    </text>
  </g>
);

const TOP = 780; // skin surface in the pipe scene
const PX = 540;
const halfW = (y: number, swell: number) => {
  const d = (y - TOP) / 700;
  const base = 70 - 22 * d;
  const sw = swell * 40 * Math.max(0, Math.sin(Math.PI * clamp((y - 1000) / 480)));
  return base + sw;
};
const canalPath = (swell: number) => {
  const ys = Array.from({length: 30}).map((_, i) => TOP - 10 + (i * 680) / 29);
  const right = ys.map((y) => `${(PX + halfW(y, swell)).toFixed(1)} ${y.toFixed(1)}`);
  const left = [...ys].reverse().map((y) => `${(PX - halfW(y, swell)).toFixed(1)} ${y.toFixed(1)}`);
  const yb = TOP - 10 + 680;
  return `M${right.join(' L ')} Q ${PX} ${yb + 90} ${PX - halfW(yb, swell)} ${yb} L ${left.join(' L ')} Z`;
};
const WALL = Array.from({length: 22}).map((_, i) => ({side: i % 2 ? 1 : -1, y: TOP + 40 + Math.floor(i / 2) * 56 + (i % 2) * 22, r: rand(i * 7 + 3)}));
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tPipe = cue('pipe', 2);
  const tOil = cue('oil');
  const tGenes = cue('Genes');
  const tTap2 = cue('tap', 2, 1);
  const tLin = cue('lining.');
  const tStick = cue('stick');
  const tClog = cue('clog', 3);
  const push = 1.05 - 0.04 * ease(prog(s, t0 - 0.2, S(3))) + 0.05 * ease(prog(s, tStick, S(4)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const pipeK = Math.max(ease(prog(s, t0 - 0.2, t0 + 0.6)), at(s, tPipe, 0.4, 0.4));
  const gland = at(s, tOil, 0.4, 0.4);
  const rate = 0.25 + 0.75 * ease(prog(s, tGenes, tTap2 + 0.6));
  const linK = at(s, tLin, 0.4, 0.4);
  const stick = ease(prog(s, tStick - 0.2, tClog));
  const clog = ease(prog(s, tClog - 0.4, tClog + 0.5));
  const swell = ease(prog(s, tClog, tClog + 1.4));
  const plugY = 980;
  const dialV = [0.25 + 0.6 * ease(prog(s, tGenes - 0.2, tTap2 + 0.4)), 0.25 + 0.55 * ease(prog(s, tLin - 0.2, tStick + 0.4)), 0.25];
  const dialHi = [at(s, tGenes, 0.3, 0.3) * (1 - linK), linK, 0];
  const valveA = 360 * ease(prog(s, tGenes - 0.2, tTap2 + 0.6));
  const gx = 770;
  const gy = 1290;
  return (
    <SvgA cam={camZoom(push, 540, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Dials s={s} v={dialV} hi={dialHi} k={inK} />
      <SkinSection s={s} top={TOP} epi={220} seed={5} />
      <g opacity={pipeK}>
        <path d={canalPath(swell)} fill="#3A1621" stroke="#F3C9C6" strokeWidth={6} />
        {WALL.map((c, i) => {
          const hw = halfW(c.y, swell);
          const free = clamp(stick * 1.6 - c.r * 0.6);
          const tx = mix(PX + c.side * (hw - 16), PX + (c.r - 0.5) * 70, free);
          const ty = mix(c.y, plugY + (c.r - 0.5) * 60, free * (c.y > plugY - 40 ? 1 : 0.6));
          return (
            <g key={i} transform={`translate(${tx} ${ty}) rotate(${c.side * 80 + free * c.r * 120})`}>
              <ellipse rx={24} ry={11} fill={linK > 0.4 ? '#FFE3E6' : '#F3C9C6'} stroke={linK > 0.4 ? MINT : '#C98892'} strokeWidth={linK > 0.4 ? 3 : 2} />
            </g>
          );
        })}
        {clog > 0.01 && (
          <g opacity={clog}>
            <ellipse cx={PX} cy={plugY} rx={64} ry={46} fill="#F6E7C8" stroke="#C99A55" strokeWidth={3} />
            <ellipse cx={PX - 16} cy={plugY - 14} rx={22} ry={10} fill="#fff" opacity={0.7} />
          </g>
        )}
        {gland > 0.1 &&
          Array.from({length: 14}).map((_, i) => {
            const ph = (s * 0.32 * rate * 2 + i / 14) % 1;
            let y = 1250 - ph * 520;
            const blocked = clog > 0.5;
            if (blocked) y = Math.max(y, plugY + 60 + (i % 5) * 34);
            if (y < TOP - 20) return null;
            const x = PX + Math.sin(ph * 9 + i) * 18;
            return <circle key={i} cx={x} cy={y} r={13 + (blocked ? 4 : 0)} fill="url(#globule)" opacity={gland} />;
          })}
        <ellipse cx={PX} cy={TOP - 6} rx={110 * rate * gland * (1 - clog)} ry={16} fill={C.oil} opacity={0.6} filter="url(#blur4)" />
      </g>
      <g opacity={gland}>
        <path d={`M${gx - 60} ${gy - 30} Q ${PX + 120} ${gy - 60} ${PX + 40} ${gy - 50}`} stroke="#C98A2E" strokeWidth={26} fill="none" strokeLinecap="round" />
        {Array.from({length: 9}).map((_, i) => (
          <circle key={i} cx={gx + (rand(i * 3) - 0.5) * 120} cy={gy + 30 + (rand(i * 5) - 0.5) * 110} r={34 + rand(i) * 18} fill="url(#globule)" />
        ))}
        <g transform={`translate(${PX + 130} ${gy - 62})`}>
          <line x1={0} y1={0} x2={0} y2={-46} stroke="url(#steelG)" strokeWidth={14} />
          <g transform={`translate(0 -58) rotate(${valveA})`}>
            <circle r={36} fill="none" stroke="#E6D6DC" strokeWidth={9} />
            {[0, 60, 120].map((r) => (
              <line key={r} x1={-36} y1={0} x2={36} y2={0} stroke="#E6D6DC" strokeWidth={7} transform={`rotate(${r})`} />
            ))}
            <circle r={9} fill={C.goldHot} />
          </g>
        </g>
      </g>
      <Chip x={PX - 270} y={1060} k={pipeK * (1 - gland)} text="PORE = PIPE" color={C.white} size={28} />
      <Chip x={790} y={1490} k={gland * (1 - linK)} text="OIL TAP" color={C.goldHot} size={28} />
      <Chip x={PX - 270} y={1180} k={linK * (1 - clog)} text="LINING" color={MINT} size={28} />
      <Chip x={PX - 270} y={1180} k={clog} text="CLOGGED" color="#FF8C98" size={28} />
    </SvgA>
  );
};

// =============== D: the alarm — a spark or a fire ===============
const MiniPore: React.FC<{x: number; s: number; fire: number; spark: number; id: string}> = ({x, s, fire, spark, id}) => {
  const top = 900;
  const w = 470;
  const bulge = 70 * fire;
  const surf = `M${x - w / 2} ${top} Q ${x - 90} ${top} ${x - 70} ${top - bulge * 0.6} Q ${x} ${top - bulge * 1.6} ${x + 70} ${top - bulge * 0.6} Q ${x + 90} ${top} ${x + w / 2} ${top}`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x - w / 2} y={680} width={w} height={860} rx={40} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <rect x={x - w / 2} y={680} width={w} height={860} fill="url(#sky)" />
        <SkinSection s={s} top={top} epi={160} seed={id === 'mpL' ? 7 : 8} />
        {fire > 0.01 && <path d={`${surf} Z`} fill="#F2B9B6" stroke="#F7D5D2" strokeWidth={4} />}
        <path d={`M${x - 40} ${top - bulge} L ${x - 30} 1300 Q ${x} 1350 ${x + 30} 1300 L ${x + 40} ${top - bulge} Z`} fill="#3A1621" stroke="#F3C9C6" strokeWidth={4} />
        <ellipse cx={x} cy={1020} rx={42} ry={36} fill="#F6E7C8" stroke="#C99A55" strokeWidth={3} />
        <circle cx={x} cy={1060} r={90 + 170 * fire + 10 * Math.sin(s * 6)} fill="url(#redG)" opacity={0.2 + 0.65 * Math.max(fire, spark * 0.6)} />
        {fire > 0.05 && <circle cx={x} cy={1060} r={260 * fire} fill={RED} opacity={0.2 * fire} filter="url(#blur30)" />}
        {spark > 0.05 &&
          Array.from({length: 12}).map((_, i) => {
            const a = (i / 12) * Math.PI * 2 + rand(i) * 0.4;
            const ph = (s * 1.6 + rand(i * 3)) % 1;
            const d = 40 + ph * 100;
            return <circle key={i} cx={x + Math.cos(a) * d} cy={1040 + Math.sin(a) * d} r={7 * (1 - ph)} fill={C.goldHot} opacity={spark * (1 - ph)} />;
          })}
      </g>
      <rect x={x - w / 2} y={680} width={w} height={860} rx={40} fill="none" stroke="rgba(238,221,226,0.45)" strokeWidth={3} />
    </g>
  );
};
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tA = cue('alarm.');
  const tS = cue('spark,');
  const tF = cue('fire.');
  const push = 1.03 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const aK = at(s, tA, 0.4, 0.4);
  const sK = Math.max(at(s, tS, 0.35, 0.2), 0.25 * inK);
  const fK = ease(prog(s, tF - 0.45, tF + 0.2));
  const ring = Math.sin(s * 30) * 14 * aK * (1 - prog(s, tA + 0.8, tA + 1.4));
  return (
    <SvgA cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={41} glow={0.25 + 0.3 * fK} bokeh={C.goldHot} />
      <Dials s={s} v={[0.85, 0.8, 0.25 + 0.6 * aK]} hi={[0, 0, aK]} k={inK} />
      <g transform={`translate(925 520) rotate(${ring})`} opacity={aK}>
        <path d="M-26 10 Q -26 -30 0 -32 Q 26 -30 26 10 L 32 18 L -32 18 Z" fill={C.goldHot} />
        <circle cy={24} r={7} fill={C.goldHot} />
      </g>
      <g opacity={inK}>
        <MiniPore x={285} s={s} fire={0} spark={sK} id="mpL" />
        <MiniPore x={795} s={s} fire={fK} spark={0} id="mpR" />
      </g>
      <Chip x={290} y={1610} k={sK} text="A SPARK" color={C.goldHot} size={32} />
      <Chip x={790} y={1610} k={fK} text="A FIRE" color="#FF8C98" size={32} />
    </SvgA>
  );
};

// =============== E: the twin study — genes explain ~85% of the differences ===============
const TwinPair: React.FC<{x: number; y: number; k: number; spots: number; seed: number}> = ({x, y, k, spots, seed}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 20})`} opacity={k}>
      {[-1, 1].map((m) => (
        <g key={m} transform={`translate(${m * 30} 0)`}>
          <path d="M-26 46 Q -26 18 0 18 Q 26 18 26 46 Z" fill="#C9A3AE" />
          <circle cy={-4} r={21} fill="#F2C8BC" />
          {spots > 0 &&
            [0, 1, 2].slice(0, 1 + Math.floor(rand(seed) * 3)).map((j) => (
              <circle key={j} cx={-9 + rand(seed * 3 + j) * 18} cy={-8 + rand(seed * 7 + j) * 14} r={3.6} fill={RED} opacity={spots} />
            ))}
        </g>
      ))}
    </g>
  ) : null;
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tN = cue('4,491');
  const tX = cue('explained');
  const t85 = cue('85%');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const nK = at(s, tN, 0.3, 0.3);
  const ring = ease(prog(s, tX - 0.1, t85 + 0.15));
  const val = 85;
  const numK = ease(prog(s, t85 - 0.25, t85 + 0.05));
  const q = 1 - ease(prog(s, t85 - 0.5, t85 - 0.2));
  const sevK = at(s, t85, 0.2, 0.4);
  const cx = 540;
  const cy = 1250;
  const R = 200;
  const circ = 2 * Math.PI * R;
  const pulse = 1 + 0.02 * Math.sin(s * 3) * sevK;
  return (
    <SvgA cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} glow={0.4} bokeh={MINT} />
      <Chip x={540} y={530} k={nK} text="4,491 TWINS & SIBLINGS" color={MINT} size={32} />
      {Array.from({length: 18}).map((_, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        const k = ease(prog(s, t0 - 0.2 + i * 0.06, t0 + 0.3 + i * 0.06));
        return <TwinPair key={i} x={120 + col * 168} y={650 + row * 115} k={k * (1 - 0.35 * ring)} spots={ease(prog(s, tN + i * 0.05, tN + 0.5 + i * 0.05)) * (rand(i * 13) > 0.4 ? 1 : 0)} seed={i + 2} />;
      })}
      <text x={540} y={1000} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={C.blush} letterSpacing={3} opacity={0.85 * inK}>
        ILLUSTRATION · TWINS SHARE MORE THAN LOOKS
      </text>
      <g opacity={inK} transform={`translate(${cx} ${cy}) scale(${pulse}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={R + 70} fill={MINT} opacity={0.14 * ring} filter="url(#blur30)" />
        <circle cx={cx} cy={cy} r={R} fill="rgba(23,10,16,0.6)" stroke="rgba(238,221,226,0.25)" strokeWidth={34} />
        <circle cx={cx} cy={cy} r={R} fill="none" stroke={MINT} strokeWidth={34} strokeDasharray={`${circ * 0.85 * ring} ${circ}`} transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="round" />
        <text x={cx} y={cy + 50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={150} fill={MINT} opacity={q * (0.55 + 0.3 * Math.sin(s * 3))}>
          ?
        </text>
        <text x={cx} y={cy + 140} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.blush} letterSpacing={3} opacity={q * 0.8}>
          HOW MUCH IS GENETIC?
        </text>
        <text x={cx} y={cy - 58} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={MINT} letterSpacing={5} opacity={1 - q}>
          GENES
        </text>
        <text x={cx} y={cy + 44} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={112} fill={C.white} opacity={numK}>
          {val}%
        </text>
        <text x={cx} y={cy + 96} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={22} fill={C.blush} letterSpacing={3} opacity={(1 - q) * 0.8}>
          HERITABILITY
        </text>
      </g>
      <Chip x={540} y={1555} k={sevK} text="OF THE DIFFERENCES IN SEVERITY" color={C.blush} size={30} />
      <CiteB text="Mina-Vargas et al., Twin Res Hum Genet, 2017 · ages 10–24" k={inK} y={1680} />
    </SvgA>
  );
};

// =============== F: genes set the odds — not a sentence; dermatologists' quote ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSen = cue('sentence.');
  const tDer = cue('Dermatologists');
  const tTr = cue('treated');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const needle = ease(prog(s, t0 - 0.2, t0 + 0.9));
  const senK = at(s, tSen, 0.3, 0.4);
  const derK = ease(prog(s, tDer - 0.4, tDer + 0.5));
  const trK = at(s, tTr, 0.3, 0.4);
  const gx = 540;
  const gy = 1120;
  const GR = 290;
  const ang = -150 + 120 * needle - 75 * senK; // needle points high-left -> high
  const arc = (a0: number, a1: number) => {
    const p = (a: number) => [gx + GR * Math.cos((a * Math.PI) / 180), gy + GR * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return `M${x0} ${y0} A ${GR} ${GR} 0 0 1 ${x1} ${y1}`;
  };
  const quote = ['“Virtually every case', 'of acne can be', 'treated successfully.”'];
  return (
    <SvgA cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={61} glow={0.45} bokeh={C.goldHot} />
      <g opacity={inK * (1 - derK)} transform={`translate(0 ${-140 * derK})`}>
        <Helix x0={-60} y0={1330} x1={W + 60} y1={1330} k={1} s={s} amp={40} wl={200} w={7} o={0.6} />
        <circle cx={gx} cy={gy} r={GR + 120} fill={MINT} opacity={0.12} filter="url(#blur30)" />
        <path d={arc(-180, 0)} stroke="rgba(238,221,226,0.2)" strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d={arc(-180, -120)} stroke={MINT} strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d={arc(-110, -60)} stroke={C.goldHot} strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.6} />
        <path d={arc(-50, 0)} stroke={RED} strokeWidth={46} fill="none" strokeLinecap="round" opacity={0.6} />
        <g transform={`rotate(${ang} ${gx} ${gy})`}>
          <line x1={gx} y1={gy} x2={gx + GR - 40} y2={gy} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
        </g>
        <circle cx={gx} cy={gy} r={30} fill={C.goldHot} />
        <text x={gx} y={gy + 90} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={C.white} letterSpacing={8}>
          RISK
        </text>
        <Pill x={540} y={1560} k={inK * (1 - senK)} text="GENES RAISE THE ODDS" color={C.plum} fill={MINT} size={36} />
        <Pill x={540} y={1560} k={senK} text="NOT A SENTENCE" color={C.plum} fill={C.goldHot} size={40} />
      </g>
      {derK > 0.01 && (
        <g opacity={derK} transform={`translate(540 ${mix(1260, 1080, derK)})`}>
          <circle r={440} fill={C.goldHot} opacity={0.1 + 0.14 * trK} filter="url(#blur30)" />
          <rect x={-400} y={-300} width={800} height={560} rx={44} fill="#F6EDEF" stroke={trK > 0.5 ? C.goldHot : '#C9AEB6'} strokeWidth={trK > 0.5 ? 7 : 4} />
          <text x={-330} y={-170} fontFamily="Lora" fontWeight={700} fontSize={150} fill={MINT}>
            “
          </text>
          {quote.map((l, i) => (
            <text key={i} x={0} y={-70 + i * 76} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill={C.plum} opacity={ease(prog(s, tDer + i * 0.3, tDer + 0.4 + i * 0.3))}>
              {l}
            </text>
          ))}
          <text x={0} y={200} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={30} fill="#8E5A6A" letterSpacing={2}>
            — American Academy of Dermatology
          </text>
        </g>
      )}
      <CiteB text="aad.org · Acne: who gets and causes (accessed 2026)" k={derK} y={1640} />
    </SvgA>
  );
};

// =============== G: the fix — start early ===============
const Tile2: React.FC<{x: number; y: number; k: number; hi: number; label: string; children: React.ReactNode}> = ({x, y, k, hi, label, children}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 50}) scale(${0.9 + 0.1 * k + 0.08 * Math.sin(Math.PI * clamp(hi))})`} opacity={k}>
      <circle r={180} fill={MINT} opacity={0.08 + 0.22 * hi} filter="url(#blur30)" />
      <circle r={118} fill="rgba(23,10,16,0.72)" stroke={hi > 0.5 ? MINT : 'rgba(238,221,226,0.6)'} strokeWidth={hi > 0.5 ? 5 : 3} />
      {children}
      <rect x={-215} y={138} width={430} height={58} rx={29} fill="rgba(23,10,16,0.75)" />
      <text y={178} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={31} fill={hi > 0.5 ? MINT : C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  ) : null;
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tSt = cue('start', 7);
  const tGe = cue('Gentle');
  const tHa = cue('hands');
  const tDe = cue('dermatologist');
  const tMa = cue('marks');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const hSt = at(s, tSt, 0.3, 0.3) * (1 - at(s, tGe, 0.3, 0.2));
  const hGe = at(s, tGe, 0.3, 0.3) * (1 - at(s, tHa, 0.3, 0.2));
  const hHa = at(s, tHa, 0.3, 0.3) * (1 - at(s, tDe, 0.3, 0.2));
  const hDe = at(s, tDe, 0.3, 0.3);
  const k = (t: number) => ease(prog(s, t - 0.45, t + 0.15));
  const day = prog(s, tSt - 0.2, tSt + 0.6);
  return (
    <SvgA cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={71} glow={0.4} bokeh={MINT} />
      <Chip x={540} y={540} k={inK} text="IF IT RUNS IN YOUR FAMILY" color={MINT} size={32} />
      <Tile2 x={300} y={800} k={Math.max(inK * 0.6, k(tSt))} hi={hSt} label="START EARLY">
        <g>
          <rect x={-58} y={-50} width={116} height={104} rx={14} fill="#F6EDEF" />
          <rect x={-58} y={-50} width={116} height={30} rx={10} fill={RED} />
          <text y={36} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={C.plum}>
            {day > 0.5 ? '1' : '·'}
          </text>
          <text y={-28} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={18} fill="#fff" letterSpacing={2}>
            DAY
          </text>
        </g>
      </Tile2>
      <Tile2 x={780} y={800} k={Math.max(inK * 0.6, k(tGe))} hi={hGe} label="GENTLE ROUTINE">
        <g>
          <rect x={-56} y={-12} width={112} height={62} rx={16} fill={C.blush} />
          <rect x={-60} y={-38} width={120} height={30} rx={10} fill={C.plum} stroke={MINT} strokeWidth={2} />
          <path d="M-30 -52 q 30 -30 60 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      </Tile2>
      <Tile2 x={300} y={1240} k={Math.max(inK * 0.6, k(tHa))} hi={hHa} label="HANDS OFF">
        <g>
          <path d="M-20 50 L -20 -30 Q -20 -44 -8 -44 Q 4 -44 4 -30 L 4 -6 L 4 -52 Q 4 -66 16 -66 Q 28 -66 28 -52 L 28 -6 L 28 -40 Q 28 -54 40 -54 Q 52 -54 52 -40 L 52 20 Q 52 60 14 64 L -4 64 Q -30 60 -44 30 L -58 -2 Q -62 -16 -50 -20 Q -38 -22 -32 -8 Z" fill="#F2C8BC" stroke="#A8616E" strokeWidth={3} />
          <path d="M-80 80 L 80 -80" stroke={C.uvb} strokeWidth={10} strokeLinecap="round" />
        </g>
      </Tile2>
      <Tile2 x={780} y={1240} k={Math.max(inK * 0.6, k(tDe))} hi={hDe} label="SEE A DERMATOLOGIST">
        <g>
          <path d="M-40 -50 L -40 0 Q -40 40 0 40 Q 40 40 40 0 L 40 -50" stroke={C.blush} strokeWidth={10} fill="none" strokeLinecap="round" />
          <path d="M0 40 L 0 60 Q 0 80 30 80 L 46 80" stroke={C.blush} strokeWidth={10} fill="none" strokeLinecap="round" />
          <circle cx={56} cy={66} r={22} fill={MINT} stroke={C.blush} strokeWidth={6} />
          <circle cx={-40} cy={-56} r={9} fill={C.goldHot} />
          <circle cx={40} cy={-56} r={9} fill={C.goldHot} />
        </g>
      </Tile2>
      <Pill x={540} y={1610} k={at(s, tMa, 0.6, 0.3)} text="EARLY CARE MAY HELP PREVENT SCARS" sub="AAD, aad.org" color={C.plum} fill={MINT} size={30} />
    </SvgA>
  );
};

// =============== H: loop — the family wall again; your frame, your start; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tCh = cue('choose', 8, 1);
  const tSt = cue('start', 8);
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const youHi = ease(prog(s, tCh - 0.3, tSt + 0.4));
  const scan = prog(s, tSt + 0.2, tGlowi + 0.8);
  const fy = FR.y;
  const pts: [number, number][] = [[470, 1300], [610, 1300], [540, 1350], [490, 1400], [590, 1400], [540, 1210], [450, 1240], [630, 1240], [540, 1460]];
  return (
    <>
      <SvgA cam={camZoom(push, 540, 1300)}>
        <Bg s={s} seed={3} glow={0.5 + 0.2 * youHi} bokeh={MINT} cy={1000} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <FamilyWall s={s} sp={[1, 1, 1]} thread={1} hiYou={youHi} scan={scan} />
          <circle cx={fy.x} cy={fy.y} r={330} fill={C.goldHot} opacity={0.12 * youHi} filter="url(#blur30)" />
          <Nodes pts={pts} k={at(s, tSt + 0.6, 0.3, 0.3)} />
          <Chip x={540} y={1705} k={ease(prog(s, t0 - 0.3, t0 + 0.4)) * (1 - youHi)} text="YOUR RISK: PARTLY INHERITED" color={MINT} size={30} />
          <Chip x={540} y={1705} k={youHi} text="YOUR START: YOUR CHOICE" color={C.goldHot} size={30} />
        </g>
      </SvgA>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(4), S(5), S(6), S(7), S(8), end];
