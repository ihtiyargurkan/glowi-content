import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinMacro, RealPlane} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Face, Nodes, mix} from './kit';

// topic accent: icy glass silver-cyan; light = gold; pigment = brown, vessels = red
const ICE = '#CFE8FF';
const BROWN = '#8A5238';
const SvgG: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={ICE} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// ---------- light ray: straight glowing beam with an arrow head ----------
const Ray: React.FC<{x0: number; y0: number; x1: number; y1: number; k: number; color?: string; w?: number; o?: number; head?: boolean}> = ({x0, y0, x1, y1, k, color = C.goldHot, w = 8, o = 1, head = true}) => {
  if (k < 0.02) return null;
  const x = mix(x0, x1, k);
  const y = mix(y0, y1, k);
  const a = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
  return (
    <g opacity={o}>
      <line x1={x0} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={w * 4} opacity={0.3} filter="url(#blur12)" strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={x} y2={y} stroke={color} strokeWidth={w} strokeLinecap="round" />
      <line x1={x0} y1={y0} x2={x} y2={y} stroke="#fff" strokeWidth={w * 0.35} opacity={0.8} strokeLinecap="round" />
      {head && k > 0.9 && <path d={`M${-w * 2.6} ${-w * 2} L 0 0 L ${-w * 2.6} ${w * 2}`} transform={`translate(${x} ${y}) rotate(${a})`} stroke={color} strokeWidth={w * 0.9} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

// ---------- uneven-tone patches drawn in a face's local coordinates (clipped to its skin) ----------
const PATCHES = Array.from({length: 22}).map((_, i) => ({
  x: (rand(i * 3 + 2) - 0.5) * 420,
  y: -250 + rand(i * 7 + 5) * 540,
  r: 18 + rand(i * 11 + 1) * 42,
  red: i % 3 === 0,
}));
const FaceT: React.FC<{id: string; s: number; x: number; y: number; sc?: number; patchy?: number; sheen?: number; dull?: number; scan?: number}> = ({id, s, x, y, sc = 1, patchy = 0, sheen = 0, dull = 0, scan = 0}) => (
  <g>
    <Face id={id} s={s} x={x} y={y} sc={sc} a={1} smile={1.2} scan={scan} />
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <g clipPath={`url(#${id}c)`}>
        {patchy > 0.01 &&
          PATCHES.map((p, i) => {
            const k = ease(clamp(patchy * 1.6 - (i / PATCHES.length) * 0.6));
            return <ellipse key={i} cx={p.x} cy={p.y} rx={p.r * (0.6 + 0.4 * k)} ry={p.r * 0.8 * (0.6 + 0.4 * k)} fill={p.red ? '#D9485C' : BROWN} opacity={(p.red ? 0.26 : 0.32) * k} filter="url(#blur12)" />;
          })}
        {dull > 0.01 && <rect x={-320} y={-380} width={640} height={800} fill="#9A8A90" opacity={0.3 * dull} style={{mixBlendMode: 'saturation'}} />}
        {sheen > 0.01 && (
          <g opacity={sheen}>
            <ellipse cx={-150} cy={40} rx={70} ry={34} fill="#fff" opacity={0.3} filter="url(#blur30)" transform="rotate(-18 -150 40)" />
            <ellipse cx={150} cy={40} rx={58} ry={28} fill="#fff" opacity={0.22} filter="url(#blur30)" transform="rotate(18 150 40)" />
            <ellipse cx={-4} cy={70} rx={12} ry={46} fill="#fff" opacity={0.7} filter="url(#blur4)" />
            <ellipse cx={0} cy={-230} rx={120} ry={30} fill="#fff" opacity={0.45} filter="url(#blur12)" />
          </g>
        )}
      </g>
    </g>
  </g>
);

// glass pane with reflection streaks
const Pane: React.FC<{x: number; y: number; w: number; h: number; k: number; s: number; frost?: number; rot?: number}> = ({x, y, w, h, k, s, frost = 0, rot = 0}) => {
  if (k < 0.01) return null;
  const id = `pn${Math.round(x)}_${Math.round(y)}_${Math.round(frost)}`;
  const off = (s * 160) % (w + 600);
  return (
    <g opacity={k} transform={`rotate(${rot} ${x + w / 2} ${y + h / 2})`}>
      <rect x={x} y={y} width={w} height={h} rx={26} fill={`rgba(207,232,255,${0.1 + 0.22 * frost})`} stroke="rgba(255,255,255,0.85)" strokeWidth={5} />
      {frost > 0.01 &&
        Array.from({length: 60}).map((_, i) => (
          <circle key={i} cx={x + 20 + rand(i * 3 + 4) * (w - 40)} cy={y + 20 + rand(i * 5 + 9) * (h - 40)} r={3 + rand(i) * 7} fill="#fff" opacity={0.35 * frost} filter="url(#blur4)" />
        ))}
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} rx={26} />
      </clipPath>
      <g clipPath={`url(#${id})`} opacity={1 - 0.7 * frost}>
        <rect x={x - 300 + off} y={y - 100} width={90} height={h + 200} fill="#fff" opacity={0.42} transform="skewX(-24)" filter="url(#blur4)" />
        <rect x={x - 180 + off} y={y - 100} width={26} height={h + 200} fill="#fff" opacity={0.5} transform="skewX(-24)" />
      </g>
    </g>
  );
};

const Sparkle: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) =>
  k > 0.02 ? (
    <g transform={`translate(${x} ${y}) scale(${k})`} opacity={k}>
      <circle r={r * 1.6} fill="#fff" opacity={0.3} filter="url(#blur12)" />
      <path d={`M0 ${-r} Q 4 -4 ${r} 0 Q 4 4 0 ${r} Q -4 4 ${-r} 0 Q -4 -4 0 ${-r} Z`} fill="#fff" />
    </g>
  ) : null;

const FY = 1080;

// two-line citation strip, always fully inside the frame
const Cite2: React.FC<{a: string; b?: string; k: number; y?: number}> = ({a, b, k, y = 1660}) => {
  if (k < 0.01) return null;
  const n = Math.max(a.length, (b || '').length);
  const w = Math.min(900, n * 15.5 + 70);
  const h = b ? 96 : 56;
  return (
    <g opacity={k}>
      <rect x={W / 2 - w / 2} y={y - 40} width={w} height={h} rx={26} fill="rgba(23,10,16,0.8)" />
      <text x={W / 2} y={y - 2} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={27} fill={C.blush}>
        {a}
      </text>
      {b && (
        <text x={W / 2} y={y + 36} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={26} fill={C.blush} opacity={0.8}>
          {b}
        </text>
      )}
    </g>
  );
};

// =============== A: hook — the glass-skin ideal vs your skin ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tG = cue('glass');
  const push = 1.0 + 0.14 * ease(prog(s, 0, 2.2));
  const tilt = mix(-2.5, 0, ease(prog(s, 0, 2.2)));
  const pane = ease(prog(s, -0.3, 0.6));
  const bob = 16 * Math.sin(s * 2.4);
  const reveal = at(s, tG, 0.3, 0.4);
  const sweep = prog(s, 0, 2.2);
  return (
    <SvgG cam={`${camZoom(push, 540, 1080)} rotate(${tilt} 540 1080)`}>
      <Bg s={s} seed={4} glow={0.55} bokeh={ICE} />
      <FaceT id="fA" s={s} x={540 + 10 * Math.sin(s * 1.7)} y={FY + bob} sc={1.02} patchy={0.8 * reveal} dull={0.6 * reveal} sheen={1 - reveal} />
      {/* the "glass skin" ideal: a glossy pane that slides away and leaves your real skin */}
      <g transform={`translate(${-620 * reveal} 0)`}>
        <Pane x={200} y={640} w={680} h={900} k={pane * (1 - 0.6 * reveal)} s={s} rot={mix(-9, -3, ease(prog(s, 0, 1.4)))} />
        <Sparkle x={330} y={760} r={34} k={pane * (0.6 + 0.4 * Math.sin(s * 5))} />
        <Sparkle x={760} y={1380} r={26} k={pane * (0.6 + 0.4 * Math.sin(s * 4 + 2))} />
      </g>
      {/* light sweep across the face */}
      <rect x={-500 + sweep * 1800} y={500} width={140} height={1300} fill="#fff" opacity={0.18 * (1 - reveal * 0.6)} transform="skewX(-20)" filter="url(#blur30)" />
      <Chip x={540} y={1650} k={pane * (1 - reveal)} text="#GLASSSKIN" color={ICE} size={36} />
      <Chip x={540} y={1650} k={reveal} text="YOUR SKIN?" color={C.goldHot} size={36} />
    </SvgG>
  );
};

// =============== B: not about pores — it's about light (macro lens) ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tP = cue('pores');
  const tE = cue('Everyone');
  const tL = cue('light');
  const push = 1.08 - 0.07 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.4));
  const poreK = ease(prog(s, t0 - 0.1, t0 + 0.5));
  const ev = at(s, tE, 0.2, 0.4);
  const lightK = ease(prog(s, tL - 0.5, tL + 0.5));
  const cx = 540;
  const cy = 1050;
  const r = 380;
  const pores = Array.from({length: 14}).map((_, i) => ({x: cx + (rand(i * 5 + 3) - 0.5) * 520, y: cy + (rand(i * 9 + 1) - 0.5) * 520}));
  return (
    <SvgG cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={12} glow={0.4} bokeh={ICE} />
      <g opacity={inK} transform={`translate(${cx} ${cy}) scale(${0.9 + 0.1 * inK}) translate(${-cx} ${-cy})`}>
        <circle cx={cx} cy={cy} r={r + 40} fill={ICE} opacity={0.18} filter="url(#blur30)" />
        <SkinMacro cx={cx} cy={cy} r={r} seed={7} />
        {pores.map((p, i) => {
          const d = Math.hypot(p.x - cx, p.y - cy);
          if (d > r - 30) return null;
          const k = ease(clamp(ev * 1.8 - i * 0.05));
          return <circle key={i} cx={p.x} cy={p.y} r={20 + 6 * Math.sin(s * 4 + i)} fill="none" stroke={ICE} strokeWidth={4} opacity={0.85 * k * (1 - lightK)} />;
        })}
        <Ray x0={60} y0={560} x1={cx - 60} y1={cy - 60} k={ease(prog(s, tL - 0.6, tL))} w={10} head={false} />
        <Ray x0={cx - 60} y0={cy - 60} x1={980} y1={600} k={ease(prog(s, tL, tL + 0.6))} w={10} />
        <ellipse cx={cx - 60} cy={cy - 60} rx={170 * lightK} ry={90 * lightK} fill="#fff" opacity={0.55 * lightK} filter="url(#blur12)" />
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={8} opacity={0.85} />
        <circle cx={cx} cy={cy} r={r + 14} fill="none" stroke={ICE} strokeWidth={3} opacity={0.5} />
      </g>
      <Chip x={540} y={540} k={poreK * (1 - ev)} text="NO PORES?" color={C.uvb} size={36} />
      <Chip x={540} y={540} k={ev * (1 - lightK)} text="PORES ARE NORMAL" color={ICE} size={36} />
      <Pill x={W / 2} y={1600} k={lightK} text="IT'S ABOUT LIGHT" color={C.plum} fill={C.goldHot} size={38} />
    </SvgG>
  );
};

// =============== C: mirror vs frosted glass → smooth surface vs dry flakes ===============
const Profile: React.FC<{x: number; y: number; w: number; rough: number; s: number}> = ({x, y, w, rough, s}) => {
  const n = 9;
  const flakes = Array.from({length: n}).map((_, i) => ({fx: x + 20 + (i * (w - 40)) / n, a: (rand(i * 3 + 1) - 0.5) * 70, l: (w - 40) / n + 14}));
  return (
    <g>
      <rect x={x} y={y} width={w} height={260} rx={28} fill="url(#derm)" />
      <path d={`M${x} ${y + 40} Q ${x + w / 4} ${y + 26} ${x + w / 2} ${y + 40} T ${x + w} ${y + 40} L ${x + w} ${y + 232} Q ${x + w} ${y + 260} ${x + w - 28} ${y + 260} L ${x + 28} ${y + 260} Q ${x} ${y + 260} ${x} ${y + 232} Z`} fill="url(#epi)" />
      {rough < 0.5 ? (
        <path d={`M${x} ${y + 40} Q ${x + w / 4} ${y + 26} ${x + w / 2} ${y + 40} T ${x + w} ${y + 40}`} stroke="#fff" strokeWidth={9} fill="none" opacity={0.85} />
      ) : (
        flakes.map((f, i) => (
          <g key={i} transform={`rotate(${f.a * rough * 0.4 + Math.sin(s * 2 + i) * 2} ${f.fx} ${y + 36})`}>
            <rect x={f.fx} y={y + 22} width={f.l} height={20} rx={6} fill="#F8E6E4" stroke="#C98892" strokeWidth={2} />
          </g>
        ))
      )}
    </g>
  );
};
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tM = cue('mirror');
  const tF = cue('frosted');
  const tSm = cue('Smooth');
  const tR = cue('Rough');
  const tD = cue('dull');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.2, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.3));
  const prof = ease(prog(s, tSm - 0.15, tSm + 0.45));
  const smK = ease(prog(s, tSm + 0.4, tSm + 1.2));
  const rK = ease(prog(s, tR - 0.2, tR + 0.4));
  const dull = at(s, tD, 0.3, 0.5);
  const Lx = 290;
  const Rx = 790;
  const PY = 960; // skin blocks, raised
  const hitY = PY + 36;
  const lamp = (
    <g opacity={inK}>
      <circle cx={540} cy={500} r={260} fill="url(#sunGlow)" opacity={0.7} />
      <circle cx={540} cy={500} r={46} fill={C.goldHot} />
    </g>
  );
  return (
    <SvgG cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={21} glow={0.35} bokeh={ICE} />
      {lamp}
      {/* top: mirror vs frosted glass, both visible from the start */}
      <g opacity={inK * (1 - prof)} transform={`translate(0 ${-60 * prof})`}>
        <Pane x={Lx - 220} y={640} w={440} h={520} k={1} s={s} />
        <Pane x={Rx - 220} y={640} w={440} h={520} k={1} s={s} frost={1} />
        <circle cx={Lx} cy={900} r={110} fill="#fff" opacity={0.35 * ease(prog(s, tM + 0.3, tM + 0.8))} filter="url(#blur30)" />
        <Ray x0={500} y0={540} x1={Lx} y1={900} k={ease(prog(s, tM - 0.3, tM + 0.25))} w={9} head={false} />
        <Ray x0={Lx} y0={900} x1={Lx - 190} y1={560} k={ease(prog(s, tM + 0.25, tM + 0.75))} w={9} />
        <circle cx={Rx} cy={900} r={130} fill={ICE} opacity={0.3 * ease(prog(s, tF + 0.3, tF + 0.8))} filter="url(#blur30)" />
        <Ray x0={580} y0={540} x1={Rx} y1={900} k={ease(prog(s, tF - 0.3, tF + 0.25))} w={9} head={false} />
        {Array.from({length: 14}).map((_, i) => {
          const a = -150 + (i * 300) / 13 + (rand(i * 7) - 0.5) * 14;
          const L = 60 + rand(i * 3 + 1) * 80;
          const rr = (a * Math.PI) / 180;
          return <Ray key={i} x0={Rx} y0={900} x1={Rx + Math.sin(rr) * L} y1={900 - Math.cos(rr) * L} k={ease(prog(s, tF + 0.25 + i * 0.02, tF + 0.65 + i * 0.02))} w={3.5} o={0.75} head={false} />;
        })}
        <Chip x={Lx} y={1240} k={1} text="MIRROR" color={C.white} size={32} />
        <Chip x={Rx} y={1240} k={1} text="FROSTED GLASS" color={ICE} size={32} />
      </g>
      {/* the same physics on skin */}
      <g opacity={prof} transform={`translate(0 ${(1 - prof) * 80})`}>
        <Profile x={60} y={PY} w={440} rough={0} s={s} />
        <Profile x={580} y={PY} w={440} rough={1} s={s} />
        {/* smooth: three rays in, three rays out together, gloss band */}
        {[0, 1, 2].map((i) => (
          <g key={i}>
            <Ray x0={470 - i * 50} y0={560} x1={230 + i * 60} y1={hitY} k={ease(prog(s, tSm + i * 0.08, tSm + 0.5 + i * 0.08))} w={6} head={false} />
            <Ray x0={230 + i * 60} y0={hitY} x1={-10 + i * 110} y1={620 + i * 20} k={ease(prog(s, tSm + 0.5 + i * 0.08, tSm + 1 + i * 0.08))} w={6} />
          </g>
        ))}
        <ellipse cx={280} cy={hitY} rx={190 * smK} ry={20 * smK} fill="#fff" opacity={(0.6 + 0.3 * dull) * smK} filter="url(#blur12)" />
        <path d={`M90 ${hitY - 4} Q 280 ${hitY - 18} 470 ${hitY - 4}`} stroke="#fff" strokeWidth={6 + 6 * dull} opacity={0.9 * smK} fill="none" strokeLinecap="round" />
        <Chip x={280} y={1300} k={1} text="SMOOTH" color={C.white} size={30} />
        {/* rough: rays break into short, dim, random pieces from "Rough" */}
        {[0, 1, 2].map((i) => (
          <Ray key={i} x0={610 + i * 50} y0={560} x1={750 + i * 60} y1={hitY} k={ease(prog(s, tR - 0.2 + i * 0.08, tR + 0.25 + i * 0.08))} w={6} head={false} o={1 - 0.5 * dull} />
        ))}
        {Array.from({length: 16}).map((_, i) => {
          const bx = 700 + rand(i * 9 + 4) * 220;
          const a = -95 + rand(i * 7 + 2) * 190;
          const L = 85 + rand(i * 5) * 80;
          const rr = (a * Math.PI) / 180;
          const k = ease(prog(s, tR + 0.25 + rand(i) * 0.5, tR + 0.6 + rand(i) * 0.5));
          const fl = 0.6 + 0.4 * Math.sin(s * 9 + i * 2);
          return <Ray key={i} x0={bx} y0={hitY - 6} x1={bx + Math.sin(rr) * L} y1={hitY - 6 - Math.cos(rr) * L} k={k} w={5} o={0.85 * fl * (1 - 0.5 * dull)} head={false} />;
        })}
        <rect x={580} y={PY} width={440} height={260} rx={28} fill="#4A3A40" opacity={0.55 * dull} />
        <Chip x={800} y={1300} k={rK * (1 - dull)} text="DRY FLAKES" color={ICE} size={30} />
        <Chip x={800} y={1300} k={dull} text="LOOKS DULL" color={C.uvb} size={30} />
      </g>
    </SvgG>
  );
};

// =============== D: colour — years of sun build a mosaic of brown and red ===============
const HEX = (() => {
  const out: {x: number; y: number; t: number; v: number}[] = [];
  const R = 46;
  for (let row = 0; row < 18; row++)
    for (let col = 0; col < 11; col++) {
      const x = 60 + col * R * 1.73 + (row % 2) * R * 0.865;
      const y = 640 + row * R * 1.5;
      const v = rand(row * 31 + col * 7 + 3);
      out.push({x, y, t: v < 0.22 ? 1 : v < 0.38 ? 2 : 0, v: rand(row * 13 + col * 17)});
    }
  return out;
})();
const hexPts = (x: number, y: number, r: number) =>
  Array.from({length: 6})
    .map((_, i) => `${x + r * Math.cos((Math.PI / 3) * i + Math.PI / 6)},${y + r * Math.sin((Math.PI / 3) * i + Math.PI / 6)}`)
    .join(' ');
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tSun = cue('sun');
  const tBr = cue('brown');
  const tRed = cue('redness');
  const tMo = cue('mosaic');
  const push = 1.02 + 0.07 * ease(prog(s, t0, S(4)));
  const sunK = ease(prog(s, t0 - 0.3, tSun + 0.3));
  const brK = ease(prog(s, tSun, tBr + 0.5));
  const redK = ease(prog(s, tRed - 0.3, tRed + 0.6));
  const hint = 0.3 * ease(prog(s, t0 - 0.2, t0 + 0.5)) * (1 - ease(prog(s, tSun, tSun + 0.6)));
  const moK = ease(prog(s, tRed + 0.25, tMo + 0.1));
  const cx = 540;
  const cy = 1150;
  return (
    <SvgG cam={camZoom(push, 540, 1150)}>
      <Bg s={s} seed={31} glow={0.3} bokeh={C.goldHot} />
      <g opacity={sunK}>
        <circle cx={540} cy={560} r={300} fill="url(#sunGlow)" opacity={0.8} />
        <circle cx={540} cy={560} r={66} fill={C.goldHot} />
        {[-1, 0, 1].map((m, i) => (
          <Ray key={i} x0={540 + m * 70} y0={640} x1={540 + m * 230} y1={820} k={clamp((((s - t0) * 0.9 + i * 0.3) % 1.3) / 1.0)} w={6} head={false} o={0.7} />
        ))}
      </g>
      <g opacity={1 - moK * 0.85}>
        <SkinMacro
          cx={cx}
          cy={cy}
          r={360}
          seed={15}
          redness={0.5 * redK}
          spots={[
            {x: -150, y: -90, r: 60, k: brK},
            {x: 120, y: 40, r: 48, k: ease(clamp(brK * 1.3 - 0.2))},
            {x: -40, y: 170, r: 40, k: ease(clamp(brK * 1.4 - 0.35))},
            {x: 190, y: -170, r: 34, k: ease(clamp(brK * 1.5 - 0.5))},
            {x: -230, y: 120, r: 30, k: ease(clamp(brK * 1.5 - 0.5))},
          ]}
        />
        <circle cx={cx} cy={cy} r={360} fill="none" stroke="#fff" strokeWidth={7} opacity={0.8} />
      </g>
      {Math.max(moK, hint) > 0.01 && (
        <g opacity={Math.max(moK, hint)}>
          <clipPath id="moClip">
            <circle cx={cx} cy={cy} r={360} />
          </clipPath>
          <g clipPath="url(#moClip)">
            {HEX.map((h, i) => {
              const fill = h.t === 1 ? (h.v > 0.5 ? '#9A5E40' : '#B57A58') : h.t === 2 ? (h.v > 0.5 ? '#D9485C' : '#E57A82') : h.v > 0.5 ? '#F3D0C6' : '#EBC1B8';
              const k = moK > hint ? ease(clamp(moK * 1.6 - h.v * 0.6)) : h.t ? 1 : 0;
              return <polygon key={i} points={hexPts(h.x, h.y + (1 - k) * 20, 44)} fill={fill} stroke="#5E2232" strokeWidth={3} opacity={k} />;
            })}
          </g>
          <circle cx={cx} cy={cy} r={360} fill="none" stroke="#fff" strokeWidth={7} opacity={0.85} />
        </g>
      )}
      <Chip x={540} y={1600} k={hint / 0.3} text="COLOR" color={C.white} size={30} />
      <Chip x={290} y={1600} k={brK} text="BROWN SPOTS" color={C.goldHot} size={28} />
      <Chip x={790} y={1600} k={redK} text="REDNESS" color="#FF8C98" size={28} />
    </SvgG>
  );
};

// =============== E: the study — same face, only the tone changed → +10–12 years ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSame = cue('same');
  const tEven = cue('even', 4);
  const tUn = cue('Uneven');
  const t10 = cue('10');
  const t12 = cue('12');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.5));
  const sameK = at(s, tSame, 0.5, 0.4);
  const patchy = ease(prog(s, tEven - 0.3, tEven + 1.2));
  const hiR = at(s, tUn, 0.3, 0.3);
  const ageK = ease(prog(s, t10 - 0.25, t10 + 0.35));
  const card = (x: number, label: string, child: React.ReactNode, hi: number, k: number) => (
    <g opacity={k} transform={`translate(${x} ${(1 - k) * 60})`}>
      <rect x={-235} y={600} width={470} height={840} rx={48} fill="rgba(238,221,226,0.07)" stroke={hi > 0.5 ? C.goldHot : 'rgba(238,221,226,0.35)'} strokeWidth={hi > 0.5 ? 5 : 2.5} />
      <clipPath id={`cl${x}`}>
        <rect x={-235} y={600} width={470} height={840} rx={48} />
      </clipPath>
      <g clipPath={`url(#cl${x})`}>{child}</g>
      <rect x={-200} y={1350} width={400} height={64} rx={32} fill="rgba(23,10,16,0.75)" />
      <text x={0} y={1393} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={hi > 0.5 ? C.goldHot : C.blush} letterSpacing={3}>
        {label}
      </text>
    </g>
  );
  return (
    <SvgG cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={41} glow={0.3} bokeh={C.goldHot} />
      <Chip x={540} y={515} k={sameK} text="SAME FACE SHAPE · ONLY TONE DIFFERS" color={ICE} size={32} />
      {card(290, patchy > 0.15 ? 'EVEN TONE' : 'SAME SHAPE', <FaceT id="fE1" s={s} x={0} y={1020} sc={0.6} sheen={0.5} />, 0, inK)}
      {card(790, patchy > 0.15 ? 'UNEVEN TONE' : 'SAME SHAPE', <FaceT id="fE2" s={s + 0.7} x={0} y={1020} sc={0.6} patchy={patchy} />, hiR, inK)}
      {ageK > 0.01 && (
        <g transform={`translate(540 1530) scale(${0.8 + 0.2 * ageK})`} opacity={ageK}>
          <rect x={-330} y={-52} width={660} height={96} rx={48} fill={C.goldHot} />
          <text y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.plum}>
            UP TO 10–12 YRS OLDER
          </text>
          <path d="M240 -52 L 250 -96" stroke={C.goldHot} strokeWidth={8} strokeLinecap="round" />
        </g>
      )}
      <Cite2 a="Fink, Grammer & Matts, Evol. Hum. Behav., 2006" b="skin of 169 women · 430 raters · faces: illustration" k={inK} y={1670} />
    </SvgG>
  );
};

// =============== F: the fix — sunscreen, moisturizer, gentle & consistent ===============
const Tile2: React.FC<{x: number; y: number; k: number; hi: number; label: string; children: React.ReactNode}> = ({x, y, k, hi, label, children}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 50}) scale(${0.9 + 0.1 * k + 0.08 * Math.sin(Math.PI * clamp(hi))})`} opacity={k}>
      <circle r={180} fill={C.goldHot} opacity={0.1 + 0.25 * hi} filter="url(#blur30)" />
      <circle r={118} fill="rgba(23,10,16,0.72)" stroke={hi > 0.5 ? C.goldHot : 'rgba(238,221,226,0.6)'} strokeWidth={hi > 0.5 ? 5 : 3} />
      {children}
      <rect x={-155} y={140} width={310} height={50} rx={25} fill="rgba(23,10,16,0.75)" />
      <text y={175} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={hi > 0.5 ? C.goldHot : C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  ) : null;
// dry flakes resting on the plane; they flatten under the cream
const FLAKES = Array.from({length: 18}).map((_, i) => ({x: 90 + rand(i * 5 + 2) * 900, y: 1180 + rand(i * 3 + 7) * 560, r: rand(i * 11) * 60 - 30}));
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSun = cue('sunscreen');
  const tMo = cue('moisturizer');
  const tGe = cue('gentle');
  const tCo = cue('consistent');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const tk = (i: number) => ease(prog(s, t0 - 0.15 + i * 0.25, t0 + 0.3 + i * 0.25));
  const hSun = at(s, tSun, 0.3, 0.4) * (1 - at(s, tMo, 0.3, 0.3));
  const hMo = at(s, tMo, 0.3, 0.4) * (1 - at(s, tGe, 0.3, 0.3));
  const hGe = at(s, tGe, 0.3, 0.4);
  const cream = ease(prog(s, tMo - 0.1, tMo + 1.6));
  const flat = ease(prog(s, tMo + 0.3, cue('flakes', 6) + 0.4));
  const sheen = prog(s, tSun, tSun + 2.5);
  const streak = Math.round(7 * ease(prog(s, tCo - 0.2, tCo + 0.9)));
  // cream swirl: spiral path
  const spiral = (() => {
    let d = '';
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const a = u * Math.PI * 5;
      const r = 14 + u * 230;
      d += (i ? 'L' : 'M') + (540 + Math.cos(a) * r * 1.6).toFixed(1) + ' ' + (1420 + Math.sin(a) * r * 0.55).toFixed(1);
    }
    return d;
  })();
  return (
    <SvgG cam={camZoom(push, 540, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <circle cx={540} cy={600} r={420} fill="url(#accG)" opacity={0.5} />
      <RealPlane s={s} seed={5} fx={{dull: 0.5 * (1 - cream)}} />
      {/* sunscreen: a warm protective sheen sweeps the skin */}
      <rect x={-500 + sheen * 2000} y={900} width={240} height={1100} fill="#FFF3D6" opacity={0.35 * Math.sin(Math.PI * clamp(sheen))} transform="skewX(-26)" filter="url(#blur30)" />
      {/* dry flakes on the surface */}
      {FLAKES.map((f, i) => {
        const z = (f.y - 1180) / 560;
        const sz = 0.6 + 0.9 * z;
        return (
          <g key={i} transform={`translate(${f.x} ${f.y}) rotate(${f.r * (1 - flat)}) scale(${sz} ${sz * (1 - 0.75 * flat)})`} opacity={0.85 * (1 - 0.8 * flat)}>
            <path d="M-18 2 Q -6 -8 18 -4 L 16 3 Q 0 0 -18 6 Z" fill="#F7E4DF" stroke="#C98892" strokeWidth={1.5} opacity={0.8} />
          </g>
        );
      })}
      {/* moisturizer: a cream swirl spreads and smooths */}
      {cream > 0.01 && (
        <g>
          <path d={spiral} stroke="#FFF8F4" strokeWidth={70} fill="none" strokeLinecap="round" opacity={0.55 * (1 - 0.5 * flat)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cream} filter="url(#blur12)" />
          <path d={spiral} stroke="#fff" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.8 * (1 - flat)} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cream} />
          <ellipse cx={540} cy={1420} rx={600 * flat} ry={220 * flat} fill="#FFF5F0" opacity={0.25 * flat} filter="url(#blur30)" />
          <ellipse cx={380} cy={1330} rx={200 * flat} ry={26 * flat} fill="#fff" opacity={0.45 * flat} filter="url(#blur12)" />
        </g>
      )}
      <Tile2 x={190} y={760} k={tk(0)} hi={hSun} label="SUNSCREEN">
        <g>
          <rect x={-34} y={-58} width={68} height={112} rx={16} fill="#FFF6EC" />
          <rect x={-22} y={-78} width={44} height={24} rx={6} fill={C.goldHot} />
          <circle cx={0} cy={0} r={18} fill={C.gold} />
          {Array.from({length: 8}).map((_, i) => (
            <rect key={i} x={-2.5} y={-34} width={5} height={10} fill={C.gold} transform={`rotate(${i * 45})`} />
          ))}
        </g>
      </Tile2>
      <Tile2 x={540} y={760} k={tk(1)} hi={hMo} label="MOISTURIZER">
        <g>
          <rect x={-56} y={-12} width={112} height={62} rx={16} fill={C.blush} />
          <rect x={-60} y={-38} width={120} height={30} rx={10} fill={C.plum} stroke={ICE} strokeWidth={2} />
          <path d="M-30 -52 q 30 -30 60 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      </Tile2>
      <Tile2 x={890} y={760} k={tk(2)} hi={hGe} label="GENTLE + STEADY">
        <g>
          {Array.from({length: 7}).map((_, i) => {
            const a = Math.PI * (1.1 + (i / 6) * 0.8);
            const on = i < streak;
            return <circle key={i} cx={Math.cos(a) * 66} cy={Math.sin(a) * 66 + 40} r={13} fill={on ? C.goldHot : 'rgba(238,221,226,0.25)'} />;
          })}
          <path d="M-26 6 q 26 -40 52 0" stroke={ICE} strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      </Tile2>
      <Pill x={W / 2} y={1620} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - at(s, tGe, 0.3, 0.4))} text="THE FIX" color={C.plum} fill={ICE} size={40} />
      <Pill x={W / 2} y={1620} k={at(s, tGe, 0.3, 0.4)} text="GENTLE + CONSISTENT" color={C.plum} fill={ICE} size={36} />
      <Cite2 a="Sunscreen can prevent new dark spots" b="AAD, accessed 2026" k={at(s, tSun, 0.3, 0.4) * (1 - ease(prog(s, tMo - 0.6, tMo - 0.1)))} y={1740} />
    </SvgG>
  );
};

// =============== G: loop — the opening face, now even; light bounces cleanly; scan; Glowi ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tF = cue('filter');
  const tL = cue('light', 7);
  const tSm = cue('smooth', 7);
  const tGlowi = cue('Glowi');
  const push = 1.03 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const filt = 1 - ease(prog(s, tF - 0.1, tF + 0.7));
  const even = ease(prog(s, tF, tSm + 0.3));
  const rayIn = ease(prog(s, tL - 0.9, tL + 0.1));
  const rayOut = ease(prog(s, tL + 0.2, tL + 0.8));
  const scan = prog(s, tSm + 0.4, tGlowi - 0.05);
  const pts: [number, number][] = [[400, 1150], [680, 1150], [540, 1210], [460, 1310], [620, 1310], [540, 960], [420, 1010], [660, 1010], [540, 1420], [370, 1230], [710, 1230]];
  return (
    <>
      <SvgG cam={camZoom(push, 540, 1080)}>
        <Bg s={s} seed={4} glow={0.55} bokeh={ICE} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <FaceT id="fG" s={s} x={540} y={FY} sc={1.02} sheen={0.55 + 0.45 * even} scan={scan} />
          <g transform={`translate(${-620 * (1 - filt)} 0)`}>
            <Pane x={200} y={640} w={680} h={900} k={filt} s={s} rot={-3} />
            <Sparkle x={330} y={760} r={34} k={filt * (0.6 + 0.4 * Math.sin(s * 5))} />
            <Sparkle x={760} y={1380} r={26} k={filt * (0.6 + 0.4 * Math.sin(s * 4 + 2))} />
          </g>
          <Chip x={540} y={1660} k={filt} text="NOT A FILTER" color={ICE} size={34} />
          <Ray x0={80} y0={600} x1={395} y1={1120} k={rayIn} w={9} head={false} />
          <Ray x0={395} y0={1120} x1={120} y1={1500} k={rayOut} w={9} />
          <Ray x0={1000} y0={600} x1={688} y1={1120} k={rayIn} w={9} head={false} />
          <Ray x0={688} y0={1120} x1={960} y1={1500} k={rayOut} w={9} />
          <Nodes pts={pts} k={at(s, tSm + 0.9, 0.3, 0.3)} />
          <Pill x={W / 2} y={1660} k={at(s, tSm, 0.3, 0.3) * (1 - cardK)} text="EVEN LIGHT · EVEN SKIN" color={C.plum} fill={C.goldHot} size={34} />
        </g>
      </SvgG>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(6), S(7), end];
