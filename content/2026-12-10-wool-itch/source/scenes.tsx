import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: winter ice blue (knit is cream wool)
const ICE = '#A9D8F5';
const WOOL = '#F1E4CC';
const WOOL_D = '#C8B08E';
const PRICK = C.uvb;

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="yarnG" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#FFF9EE" />
        <stop offset="0.55" stopColor={WOOL} />
        <stop offset="1" stopColor={WOOL_D} />
      </radialGradient>
      <linearGradient id="fibreG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFF8EC" />
        <stop offset="0.5" stopColor={WOOL} />
        <stop offset="1" stopColor="#B89C78" />
      </linearGradient>
      <radialGradient id="iceGlow">
        <stop offset="0" stopColor={ICE} stopOpacity="0.5" />
        <stop offset="1" stopColor={ICE} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="prickGlow">
        <stop offset="0" stopColor={PRICK} stopOpacity="0.7" />
        <stop offset="1" stopColor={PRICK} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="lanoG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFF6CF" />
        <stop offset="0.5" stopColor={C.gold} />
        <stop offset="1" stopColor="#B98330" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#iceGlow)" opacity={0.35} />
    <Bokeh s={s} seed={seed} o={0.5} color={ICE} />
  </g>
);

// ---------- knitted fabric (stockinette: columns of V stitches) + fuzz ----------
type KnitProps = {x: number; y: number; w: number; h: number; s: number; sw?: number; seed?: number; fuzz?: number; glowTips?: number; needles?: number; edge?: boolean};
const Knit: React.FC<KnitProps> = ({x, y, w, h, s, sw = 64, seed = 1, fuzz = 1, glowTips = 0, needles = 0, edge = true}) => {
  const sh = sw * 0.78;
  const cols = Math.ceil(w / sw) + 1;
  const rows = Math.ceil(h / sh) + 1;
  const st: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = x + c * sw;
      const cy = y + r * sh;
      const j = (rand(r * 31 + c * 7 + seed) - 0.5) * 4;
      st.push(
        <g key={`${r}-${c}`}>
          <ellipse cx={cx - sw * 0.2 + j} cy={cy} rx={sw * 0.27} ry={sh * 0.66} transform={`rotate(-30 ${cx - sw * 0.2 + j} ${cy})`} fill="url(#yarnG)" stroke={WOOL_D} strokeWidth={2} />
          <ellipse cx={cx + sw * 0.2 + j} cy={cy} rx={sw * 0.27} ry={sh * 0.66} transform={`rotate(30 ${cx + sw * 0.2 + j} ${cy})`} fill="url(#yarnG)" stroke={WOOL_D} strokeWidth={2} />
        </g>,
      );
    }
  }
  const nF = Math.round((w * h) / 2400);
  const hairs = Array.from({length: nF}).map((_, i) => {
    const hx = x + rand(i * 3 + seed) * w;
    const hy = y + rand(i * 5 + seed) * h;
    const a = rand(i * 7 + seed) * Math.PI * 2;
    const L = 10 + rand(i * 11 + seed) * 26;
    return {hx, hy, a, L};
  });
  const nE = edge ? Math.round(w / 9) : 0;
  const edgeH = Array.from({length: nE}).map((_, i) => {
    const hx = x - sw * 0.5 + (i / nE) * (w + sw) + rand(i * 13 + seed) * 8;
    const hy = y + rows * sh - sh * 0.5;
    const a = Math.PI / 2 + (rand(i * 17 + seed) - 0.5) * 1.1 + Math.sin(s * 1.3 + i) * 0.08;
    const L = 26 + rand(i * 19 + seed) * 46 + needles * 30;
    return {hx, hy, a, L};
  });
  return (
    <g>
      <rect x={x - sw} y={y - sh} width={w + sw * 2} height={rows * sh + sh * 0.4} fill="#BFA785" opacity={0.6} />
      {st}
      <g opacity={fuzz}>
        {hairs.map((p, i) => (
          <line key={i} x1={p.hx} y1={p.hy} x2={p.hx + Math.cos(p.a) * p.L} y2={p.hy + Math.sin(p.a) * p.L} stroke="#FFF7EA" strokeWidth={1.6} opacity={0.65} />
        ))}
        {edgeH.map((p, i) => {
          const ex = p.hx + Math.cos(p.a) * p.L;
          const ey = p.hy + Math.sin(p.a) * p.L;
          return (
            <g key={i}>
              <line x1={p.hx} y1={p.hy} x2={ex} y2={ey} stroke={needles > 0.5 ? '#FFFFFF' : '#FFF2DE'} strokeWidth={1.8 + needles * 1.4} opacity={0.8} />
              {glowTips + needles > 0 && <circle cx={ex} cy={ey} r={3 + 3 * needles} fill={needles > 0.3 ? PRICK : ICE} opacity={clamp(glowTips + needles) * (0.6 + 0.4 * Math.sin(s * 5 + i))} />}
            </g>
          );
        })}
      </g>
    </g>
  );
};

// itch sparks on a surface point
const Spark: React.FC<{x: number; y: number; k: number; s: number; i: number; r?: number}> = ({x, y, k, s, i, r = 34}) => {
  const fl = Math.max(0, Math.sin(s * 6 + i * 1.9));
  if (k * fl <= 0.02) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={k * fl}>
      <circle r={r * 1.4} fill="url(#prickGlow)" />
      {[0, 1, 2, 3, 4].map((m) => (
        <line key={m} x1={0} y1={0} x2={Math.cos((m / 4) * Math.PI + Math.PI) * r} y2={Math.sin((m / 4) * Math.PI + Math.PI) * r} stroke={PRICK} strokeWidth={5} strokeLinecap="round" />
      ))}
    </g>
  );
};

// a single wool fibre seen up close: cylinder with overlapping cuticle scales
const Fibre: React.FC<{x0: number; x1: number; y: number; w: number; s: number; o?: number}> = ({x0, x1, y, w, s, o = 1}) => {
  const n = Math.floor((x1 - x0) / (w * 0.55));
  const drift = (s * 18) % (w * 0.55);
  return (
    <g opacity={o}>
      <rect x={x0} y={y - w / 2 - 20} width={x1 - x0} height={w + 40} rx={w / 2} fill={WOOL} opacity={0.18} filter="url(#blur12)" />
      <rect x={x0} y={y - w / 2} width={x1 - x0} height={w} rx={w / 2} fill="url(#fibreG)" />
      {Array.from({length: n}).map((_, i) => {
        const xx = x0 + i * w * 0.55 + drift;
        if (xx > x1 - 10) return null;
        const jag = (rand(i * 3) - 0.5) * w * 0.2;
        return <path key={i} d={`M${xx} ${y - w / 2 + 2} q ${w * 0.22 + jag} ${w * 0.5} 0 ${w - 4}`} stroke="#B29676" strokeWidth={3} fill="none" opacity={0.75} />;
      })}
      <rect x={x0 + 10} y={y - w * 0.32} width={x1 - x0 - 20} height={w * 0.12} rx={w * 0.06} fill="#fff" opacity={0.55} />
    </g>
  );
};

// antibody (Y shape)
const Antibody: React.FC<{x: number; y: number; rot: number; sc?: number; o?: number; color?: string}> = ({x, y, rot, sc = 1, o = 1, color = ICE}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <circle r={60} fill="url(#iceGlow)" />
    <path d="M0 50 L0 0 M0 0 L -30 -40 M0 0 L 30 -40" stroke={color} strokeWidth={12} strokeLinecap="round" fill="none" />
    <circle cx={-34} cy={-46} r={9} fill="#fff" />
    <circle cx={34} cy={-46} r={9} fill="#fff" />
  </g>
);

// skin floor + knit hanging above it (hook and loop)
const KnitOverSkin: React.FC<{s: number; drop: number; itch: number; needles?: number; scan?: number}> = ({s, drop, itch, needles = 0, scan = 0}) => {
  const ky = 520 + 110 * drop + Math.sin(s * 1.1) * 8;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={250} bottom={1100} seed={5} color={ICE} o={0.6} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={4} fx={{scan, flush: 0.25 * itch}} />
      </g>
      <ellipse cx={W / 2} cy={1210} rx={620} ry={90} fill="#000" opacity={0.18} filter="url(#blur30)" />
      <g transform={`rotate(${Math.sin(s * 0.7) * 1.2} ${W / 2} ${ky})`}>
        <Knit x={-40} y={ky} w={W + 80} h={560} s={s} sw={72} seed={3} glowTips={0.4 * itch} needles={needles} />
      </g>
      {[120, 250, 380, 510, 640, 770, 900, 990].map((x, i) => (
        <Spark key={i} x={x + Math.sin(i * 2) * 30} y={1230 + (i % 3) * 55} k={itch} s={s} i={i} r={48} />
      ))}
    </g>
  );
};

// =============== A: hook — wool sweater fuzz on skin ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tItch = cue('itch?');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const itch = 0.35 + 0.65 * ease(prog(s, tItch - 0.4, tItch + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <KnitOverSkin s={s} drop={ease(prog(s, 0, 2.4))} itch={itch} />
      <Pill x={W / 2} y={1600} k={ease(prog(s, tItch - 0.3, tItch + 0.2))} text="WOOL · ITCH" color={ICE} size={32} />
    </Svg>
  );
};

// =============== B: blame an allergy -> little evidence ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tAll = cue('allergy.', 1);
  const tEv = cue('evidence');
  const tAllergen = cue('allergen.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const seek = ease(prog(s, t0 - 0.2, tAll + 0.6));
  const leave = ease(prog(s, tEv - 0.2, tAllergen + 0.4));
  const abs = Array.from({length: 10}).map((_, i) => {
    const side = i % 2 ? 1 : -1;
    const tx = 140 + (i / 9) * 800;
    const ty = 1050 + side * 120;
    const sx = tx + side * 140 * (rand(i) - 0.5);
    const sy = ty + side * 380;
    const bx = sx + (tx - sx) * seek;
    const by = sy + (ty - sy) * seek;
    const ax = bx + (bx < W / 2 ? -1 : 1) * 460 * leave;
    const ay = by + side * 90 * leave;
    return {x: ax + Math.sin(s * 2 + i) * 8, y: ay + Math.cos(s * 1.7 + i) * 8, rot: side > 0 ? 180 + Math.sin(s + i) * 15 : Math.sin(s + i) * 15, i};
  });
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={13} />
      <g opacity={inK}>
        <circle cx={W / 2} cy={1050} r={450} fill="rgba(255,255,255,0.04)" stroke={C.blush} strokeWidth={4} opacity={0.35} />
        <Fibre x0={-40} x1={W + 40} y={1050} w={200} s={s} />
        {abs.map((a) => (
          <g key={a.i}>
            <Antibody x={a.x} y={a.y} rot={a.rot} sc={0.9} />
            {leave > 0.3 && (
              <text x={a.x + 40} y={a.y - 50} fontFamily="Poppins" fontWeight={700} fontSize={40} fill={ICE} opacity={(leave - 0.3) * 1.4}>
                ?
              </text>
            )}
          </g>
        ))}
      </g>
      <Label x={W / 2} y={1260} text="WOOL FIBRE · MAGNIFIED" size={24} k={inK * (1 - leave)} />
      <Pill x={W / 2} y={560} k={ease(prog(s, tAll - 0.4, tAll + 0.2)) * (1 - leave)} text="ALLERGY?" color={ICE} size={36} />
      <Pill x={W / 2} y={560} k={leave} text="NO CLEAR WOOL ALLERGEN" color={C.plum} fill="rgba(238,221,226,0.95)" size={30} />
      <Cite text="Zallmann et al., Acta Derm Venereol, 2017 · evidence review" k={inK} y={1720} />
    </Svg>
  );
};

// =============== C: mechanical — fibres and their tiny ends ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tMech = cue('mechanical.');
  const tFib = cue('fibres,');
  const tEnds = cue('ends', 2);
  const push = 1.0 + 0.1 * ease(prog(s, t0 - 0.3, S(3)));
  const ends = ease(prog(s, tEnds - 0.4, tEnds + 0.5));
  const fib = ease(prog(s, tFib - 0.4, tFib + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={23} />
      <g transform={`translate(0 ${-30 * ease(prog(s, t0, S(3)))})`}>
        <Knit x={20} y={700} w={W - 40} h={680} s={s} sw={120} seed={9} fuzz={0.5 + 0.5 * fib} glowTips={ends} edge />
      </g>
      {/* one stitch unravelled into many fibres */}
      <g opacity={fib} transform={`translate(${W / 2} 1450)`}>
        {Array.from({length: 26}).map((_, i) => {
          const a = -Math.PI / 2 + (i / 25 - 0.5) * 1.8;
          const L = 180 + rand(i * 3) * 90;
          const x2 = Math.cos(a) * L * fib + Math.sin(s * 1.4 + i) * 4;
          const y2 = -Math.abs(Math.sin(a) * L * fib) + 260;
          return (
            <g key={i}>
              <line x1={0} y1={0} x2={x2} y2={y2} stroke="#FFF4E2" strokeWidth={2.4} opacity={0.85} />
              <circle cx={x2} cy={y2} r={4 + 3 * ends} fill={ICE} opacity={ends * (0.6 + 0.4 * Math.sin(s * 5 + i))} />
            </g>
          );
        })}
      </g>
      <Pill x={W / 2} y={610} k={ease(prog(s, tMech - 0.4, tMech + 0.2)) * (1 - ends)} text="MECHANICAL" color={ICE} size={36} />
      <Pill x={W / 2} y={610} k={ends} text="FIBRE ENDS STICK OUT" color={ICE} size={32} />
    </Svg>
  );
};

// =============== D: thin ends bend, thick ends poke -> itch nerves ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tGrass = cue('grass.');
  const tThick = cue('Thick');
  const tPress = cue('press');
  const tNerves = cue('nerves.');
  const top = 1150;
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.45, t0 + 0.1));
  const thinDown = 0.35 + 0.65 * ease(prog(s, t0 - 0.5, t0 + 0.6));
  const bend = ease(prog(s, t0 + 0.8, tGrass + 0.2));
  const thickK = ease(prog(s, tThick - 0.4, tThick + 0.2));
  const press = ease(prog(s, tPress - 0.3, tPress + 0.5));
  const nerve = ease(prog(s, tNerves - 0.6, tNerves + 0.3));
  const thin = [90, 170, 250, 330, 410];
  const thick = [630, 760, 890];
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <Bg s={s} seed={33} cy={900} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={200} seed={12} flush={0.5 * nerve} />
        {/* itch nerve fibres in the dermis, signals travel down */}
        {thick.map((x, i) => {
          const d = `M${x} ${top + 150} C ${x + 50} ${top + 330}, ${x - 30} ${top + 520}, ${x + 40} ${H + 40}`;
          return (
            <g key={i}>
              <path d={d} stroke={C.gold} strokeWidth={7} fill="none" opacity={0.45 + 0.55 * nerve} />
              <path d={d} stroke={C.goldHot} strokeWidth={22} fill="none" opacity={0.3 * nerve} filter="url(#blur12)" />
              {nerve > 0.05 &&
                [0, 1, 2].map((m) => {
                  const q = (s * 1.3 + m / 3 + i * 0.2) % 1;
                  // point on the cubic
                  const p0 = [x, top + 150];
                  const p1 = [x + 50, top + 330];
                  const p2 = [x - 30, top + 520];
                  const p3 = [x + 40, H + 40];
                  const u = 1 - q;
                  const px = u * u * u * p0[0] + 3 * u * u * q * p1[0] + 3 * u * q * q * p2[0] + q * q * q * p3[0];
                  const py = u * u * u * p0[1] + 3 * u * u * q * p1[1] + 3 * u * q * q * p2[1] + q * q * q * p3[1];
                  return <circle key={m} cx={px} cy={py} r={12} fill="#FFF4D6" opacity={nerve * (1 - q * 0.6)} />;
                })}
            </g>
          );
        })}
        {/* yarn band above */}
        <rect x={-100} y={560} width={W + 200} height={90} fill="#BFA785" />
        <Knit x={-20} y={560} w={W + 40} h={40} s={s} sw={60} seed={21} fuzz={0.6} edge={false} />
        {/* thin ends bending like grass */}
        {thin.map((x, i) => {
          const L = 560 * thinDown;
          const yEnd = 640 + L;
          const b = bend * (80 + i * 6) * (i % 2 ? 1 : -1) + Math.sin(s * 2 + i) * 6 * bend;
          return <path key={i} d={`M${x} 640 Q ${x} ${yEnd - 40} ${x + b} ${Math.min(yEnd, top - 8 - bend * 30)}`} stroke="#FFF4E2" strokeWidth={6} fill="none" strokeLinecap="round" />;
        })}
        {/* thick ends: stiff rods pressing in */}
        {thick.map((x, i) => {
          const yEnd = 640 + (top - 640 + 26 * press) * thickK;
          return (
            <g key={i} opacity={thickK}>
              <rect x={x - 13} y={640} width={26} height={Math.max(0, yEnd - 640)} rx={13} fill="url(#fibreG)" />
              <rect x={x - 7} y={650} width={5} height={Math.max(0, yEnd - 660)} fill="#fff" opacity={0.6} />
              <ellipse cx={x} cy={top + 16} rx={34 * press} ry={12 * press} fill="#7A3446" opacity={0.5 * press} />
              <Spark x={x} y={top - 6} k={nerve} s={s} i={i} r={40} />
            </g>
          );
        })}
      </g>
      <Pill x={250} y={1600} text="THIN · BENDS" size={28} color={ICE} k={ease(prog(s, tGrass - 0.6, tGrass))} />
      <Pill x={770} y={1600} text="THICK · POKES" size={28} color={PRICK} k={press} />
      <Pill x={W / 2} y={540} k={nerve} text="ITCH SIGNAL" color={PRICK} size={36} />
    </Svg>
  );
};

// =============== E: the number — about 30 microns ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t30 = cue('30');
  const tThicker = cue('thicker');
  const tPrickle = cue('prickle.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const lineK = ease(prog(s, t30 - 0.6, t30 + 0.3));
  const val = Math.round(30 * ease(prog(s, t30 - 0.9, t30 + 0.1)));
  const hot = ease(prog(s, tThicker - 0.2, tPrickle + 0.3));
  const diam = [14, 18, 22, 26, 34, 40, 46];
  const xs = diam.map((_, i) => 110 + i * 143);
  const thr = (xs[3] + xs[4]) / 2;
  const top = 1360;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={43} />
      <g opacity={inK}>
        <rect x={50} y={700} width={W - 100} height={830} rx={40} fill="rgba(255,255,255,0.05)" stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
        <rect x={70} y={top} width={W - 140} height={150} rx={20} fill="#E8B3B3" />
        <rect x={70} y={top} width={W - 140} height={26} rx={13} fill="#F6D4D0" />
        {diam.map((d, i) => {
          const k = ease(prog(s, t0 - 0.75 + i * 0.1, t0 - 0.25 + i * 0.1));
          const isHot = i >= 4;
          const yEnd = 820 + (top - 820) * k + (isHot ? 14 * hot : 0);
          const bend = isHot ? 0 : hot * (30 + i * 6) * (i % 2 ? 1 : -1);
          return (
            <g key={i} opacity={k}>
              {isHot ? (
                <rect x={xs[i] - d / 2} y={820} width={d} height={yEnd - 820} rx={d / 2} fill={hot > 0.5 ? '#FFD9C9' : 'url(#fibreG)'} stroke={hot > 0.5 ? PRICK : 'none'} strokeWidth={3} />
              ) : (
                <path d={`M${xs[i]} 820 Q ${xs[i]} ${yEnd - 80} ${xs[i] + bend} ${yEnd - Math.abs(bend) * 0.6}`} stroke="#FFF4E2" strokeWidth={d} fill="none" strokeLinecap="round" />
              )}
              {isHot && <Spark x={xs[i]} y={top} k={hot} s={s} i={i} r={42} />}
            </g>
          );
        })}
        <g opacity={lineK}>
          <line x1={thr} y1={760} x2={thr} y2={top + 160} stroke={C.goldHot} strokeWidth={5} strokeDasharray="16 12" />
          <rect x={thr - 20} y={740} width={40} height={top + 200 - 740} fill={C.goldHot} opacity={0.12} filter="url(#blur12)" />
        </g>
        <text x={thr - 40} y={1580} textAnchor="end" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={ICE} letterSpacing={3} opacity={hot}>
          ← BENDS AWAY
        </text>
        <text x={thr + 40} y={1580} textAnchor="start" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={PRICK} letterSpacing={3} opacity={hot}>
          PRICKLES →
        </text>
      </g>
      <Pill x={thr} y={600} k={lineK} text={`~${val} µm`} color={C.goldHot} size={46} />
      <Cite text="Zallmann et al., Acta Derm Venereol, 2017 · review" k={inK} y={1720} />
    </Svg>
  );
};

// =============== F: lanolin — a real allergy, but uncommon ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tLan = cue('Lanolin,');
  const tAll = cue('allergy.', 5);
  const tUnc = cue('uncommon.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const drops = ease(prog(s, tLan - 0.3, tLan + 0.8));
  const ab = ease(prog(s, tAll - 0.6, tAll + 0.3));
  const unc = ease(prog(s, tUnc - 0.4, tUnc + 0.3));
  const dropPos = [120, 260, 390, 520, 660, 800, 940];
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={53} />
      <g opacity={inK}>
        <Fibre x0={-40} x1={W + 40} y={1420} w={90} s={s * 0.3} o={0.45} />
        <Fibre x0={-40} x1={W + 40} y={1050} w={150} s={s * 0.4} />
        {dropPos.map((x, i) => {
          const k = clamp(drops * 1.6 - i * 0.1);
          const r = (26 + rand(i * 3) * 18) * k;
          const y = 1050 - 72 - r * 0.4 + Math.sin(s * 1.5 + i) * 3;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r * 1.25} ry={r} fill="url(#lanoG)" opacity={0.95} />
              <ellipse cx={x - r * 0.4} cy={y - r * 0.35} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.85} />
              <circle cx={x} cy={y} r={r * 2.2} fill={C.gold} opacity={0.12 * k} filter="url(#blur12)" />
            </g>
          );
        })}
        {[0, 1].map((i) => {
          const tx = dropPos[2 + i * 3];
          const sx = tx + (i ? 160 : -160);
          const x = sx + (tx - sx) * ab;
          const y = 760 + (1050 - 72 - 70 - 760) * ab;
          return <Antibody key={i} x={x} y={y + Math.sin(s * 2 + i) * 5} rot={180} sc={0.85} color={PRICK} o={ab} />;
        })}
      </g>
      <Label x={W / 2} y={1270} text="LANOLIN · WOOL GREASE" size={26} color={C.gold} k={drops} />
      <Pill x={W / 2} y={560} k={ab * (1 - unc)} text="REAL ALLERGY" color={PRICK} size={36} />
      <Pill x={W / 2} y={560} k={unc} text="REAL, BUT UNCOMMON" color={C.plum} fill="rgba(238,221,226,0.95)" size={32} />
      <Cite text="Zallmann et al., 2017 · lanolin allergy data: Wakelin et al., 2001" k={inK} y={1720} />
    </Svg>
  );
};

// =============== G: the fix — superfine merino, cotton layer, moisturize ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tMer = cue('merino,');
  const tCot = cue('cotton');
  const tMoi = cue('moisturize');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.55 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const intro = ease(prog(s, t0 - 0.6, t0 + 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={ICE} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} />
      </g>
      <g opacity={intro} transform={`translate(0 ${-20 * (1 - intro)})`}>
        <Knit x={240} y={560} w={600} h={190} s={s} sw={58} seed={11} fuzz={0.6} />
        <text x={W / 2} y={860} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={26} fill={C.blush} letterSpacing={3}>
          KEEP THE SWEATER
        </text>
      </g>
      <Tile x={190} y={1150} k={k(tMer)} base={base} label="SUPERFINE" sc={1.05}>
        <g>
          <circle r={62} fill="url(#yarnG)" />
          {Array.from({length: 9}).map((_, i) => (
            <path key={i} d={`M${-58 + i * 6} ${-20 + i * 5} Q 0 ${-70 + i * 14} ${58 - i * 5} ${-10 + i * 6}`} stroke="#C9B08A" strokeWidth={2} fill="none" />
          ))}
          <path d="M55 30 C 90 40, 95 70, 70 90" stroke="#FFF4E2" strokeWidth={3} fill="none" />
        </g>
      </Tile>
      <Tile x={540} y={1150} k={k(tCot)} base={base} label="COTTON LAYER" sc={1.05}>
        <g transform="scale(1.25)">
          <path d="M-50 -40 L -20 -55 Q 0 -40 20 -55 L 50 -40 L 62 -10 L 40 -2 L 40 55 L -40 55 L -40 -2 L -62 -10 Z" fill="#FBF6F2" stroke="#D9C9CF" strokeWidth={3} />
        </g>
      </Tile>
      <Tile x={890} y={1150} k={k(tMoi)} base={base} label="MOISTURIZE" sc={1.05}>
        <g transform="scale(1.3)">
          <rect x={-42} y={-10} width={84} height={56} rx={14} fill={C.blush} />
          <rect x={-46} y={-34} width={92} height={28} rx={10} fill={ICE} />
          <path d="M-20 18 q 20 -14 40 0" stroke={C.plum} strokeWidth={4} fill="none" />
        </g>
      </Tile>
      <Cite text="Fibre fineness: Zallmann et al., 2017 · general skin care advice" k={k(tMer)} y={1430} />
    </Svg>
  );
};

// =============== H: loop (knit on skin, ends become needles) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tNeed = cue('needles.');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const needles = ease(prog(s, tNeed - 0.7, tNeed + 0.1));
  const scan = prog(s, tNeed + 0.1, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1150)}>
        <g opacity={fade}>
          <KnitOverSkin s={s} drop={1} itch={0.4 + 0.6 * needles} needles={needles} scan={scan} />
          <ScanMesh k={ease(prog(s, tNeed, tNeed + 0.6)) * (1 - cardK)} scan={scan} top={1180} />
          <Pill x={W / 2} y={1600} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - needles) * (1 - cardK)} text="USUALLY NOT AN ALLERGY" color={ICE} size={30} />
          <Pill x={W / 2} y={1600} k={needles * (1 - cardK)} text="TINY NEEDLES" color={PRICK} size={32} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
