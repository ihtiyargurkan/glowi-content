import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, Label, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: ember (the sting / nerve alarm)
const EMBER = '#FF8A5B';
const EMBER_HOT = '#FFC59A';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="emberGlow">
        <stop offset="0" stopColor={EMBER} stopOpacity="0.7" />
        <stop offset="1" stopColor={EMBER} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="brickG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBE3E1" />
        <stop offset="1" stopColor="#E2AAB0" />
      </linearGradient>
      <radialGradient id="creamBlob" cx="0.4" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.7" stopColor="#FBEFF0" />
        <stop offset="1" stopColor="#E9CFD6" />
      </radialGradient>
      <linearGradient id="jarG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#C9858F" />
        <stop offset="0.35" stopColor="#F6D4D6" />
        <stop offset="1" stopColor="#A9606F" />
      </linearGradient>
      <radialGradient id="dropG2" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.6" stopColor="#FBEFF0" />
        <stop offset="1" stopColor="#E3C3CC" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#emberGlow)" opacity={0.18} />
    <Bokeh s={s} seed={seed} o={0.5} color={EMBER_HOT} />
  </g>
);

// jagged electric spark radiating from (x,y)
const Spark: React.FC<{x: number; y: number; a: number; L: number; seed: number; o: number; w?: number; sq?: number; r0?: number; jit?: number}> = ({x, y, a, L, seed, o, w = 6, sq = 0.6, r0 = 30, jit = 0.5}) => {
  const n = 4;
  let d = `M${x + Math.cos(a) * r0} ${y + Math.sin(a) * r0 * sq}`;
  for (let i = 1; i <= n; i++) {
    const r = r0 + (L * i) / n;
    const j = (rand(seed * 13 + i * 7) - 0.5) * jit * (i % 2 ? 1 : -1) * (0.6 + rand(seed + i));
    d += ` L ${x + Math.cos(a + j) * r} ${y + Math.sin(a + j) * r * sq}`;
  }
  return (
    <g opacity={o}>
      <path d={d} stroke={EMBER} strokeWidth={w * 3} fill="none" opacity={0.35} filter="url(#blur4)" strokeLinejoin="round" />
      <path d={d} stroke={EMBER_HOT} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );
};

const Sparks: React.FC<{x: number; y: number; s: number; k: number; n?: number; L?: number; full?: boolean; sq?: number}> = ({x, y, s, k, n = 9, L = 150, full = false, sq = 0.6}) => {
  if (k <= 0) return null;
  const fl = Math.floor(s * 10);
  return (
    <g>
      <ellipse cx={x} cy={y} rx={260 * k} ry={110 * k} fill="url(#emberGlow)" opacity={0.7 * k} />
      {Array.from({length: n}).map((_, i) => {
        const a = full ? (i / n) * Math.PI * 2 + 0.3 + (rand(i * 3 + fl) - 0.5) * 0.25 : Math.PI + (i / (n - 1)) * Math.PI + (rand(i * 3 + fl) - 0.5) * 0.2;
        const on = rand(i * 11 + fl * 3) > 0.25 ? 1 : 0.2;
        return <Spark key={i} x={x} y={y} a={a} L={L * (0.6 + 0.6 * rand(i * 5 + fl)) * (0.6 + 0.4 * k)} seed={i + fl * 17} o={k * on} sq={sq} w={full ? 9 : 6} r0={full ? 200 : 30} jit={full ? 0.9 : 0.5} />;
      })}
    </g>
  );
};

// cream dollop sitting on the skin
const Dollop: React.FC<{x: number; y: number; sc?: number; spread?: number}> = ({x, y, sc = 1, spread = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={26} rx={190 + 260 * spread} ry={44 + 50 * spread} fill="#FFFFFF" opacity={0.28 + 0.2 * spread} filter="url(#blur12)" />
    <g opacity={1 - spread}>
      <ellipse cx={0} cy={10} rx={150} ry={50} fill="url(#creamBlob)" />
      <path d="M-120 6 C -110 -50, -40 -70, 0 -60 C 50 -50, 110 -40, 120 4 Z" fill="url(#creamBlob)" />
      <path d="M-70 -40 C -50 -90, 20 -100, 40 -70 C 60 -40, 10 -40, -20 -36 Z" fill="url(#creamBlob)" />
      <path d="M-20 -78 C 0 -120, 30 -110, 26 -86" stroke="#FFFFFF" strokeWidth={22} fill="none" strokeLinecap="round" />
      <path d="M-80 -20 C -60 -50, -20 -56, 10 -50" stroke="#FFFFFF" strokeWidth={8} fill="none" opacity={0.8} strokeLinecap="round" />
    </g>
  </g>
);

// open moisturizer tub
const Jar: React.FC<{x: number; y: number; sc?: number; rot?: number; label?: string}> = ({x, y, sc = 1, rot = 0, label = 'MOISTURIZER'}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <ellipse cx={0} cy={150} rx={170} ry={26} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <path d="M-150 -40 L -140 130 Q -140 150 -118 150 L 118 150 Q 140 150 140 130 L 150 -40 Z" fill="url(#jarG)" />
    <ellipse cx={0} cy={-40} rx={150} ry={34} fill="#FBEFF0" />
    <ellipse cx={0} cy={-40} rx={150} ry={34} fill="none" stroke="#C98892" strokeWidth={4} />
    <path d="M-60 -46 C -30 -80, 30 -76, 40 -52 C 10 -40, -30 -40, -60 -46 Z" fill="#FFFFFF" />
    <rect x={-112} y={20} width={224} height={76} rx={16} fill="rgba(255,255,255,0.88)" />
    <text y={70} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={label.length > 8 ? 26 : 34} fill={C.plum} letterSpacing={2}>
      {label}
    </text>
    <rect x={-128} y={-20} width={20} height={150} rx={10} fill="#fff" opacity={0.3} />
  </g>
);

const Stamp: React.FC<{x: number; y: number; k: number; top: string; big: string; color: string}> = ({x, y, k, top, big, color}) =>
  k > 0 ? (
    <g transform={`translate(${x} ${y}) rotate(-10) scale(${1.6 - 0.6 * k})`} opacity={k}>
      <rect x={-250} y={-84} width={500} height={168} rx={24} fill="rgba(23,10,16,0.92)" stroke={color} strokeWidth={10} />
      <text x={0} y={-14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={color} letterSpacing={6}>
        {top}
      </text>
      <text x={0} y={54} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={66} fill={color} letterSpacing={10}>
        {big}
      </text>
    </g>
  ) : null;

// ------------------------------------------------------------------ the barrier wall
const BH = 54;
const ROWS = 4;
const STEP = 196;
const wallH = ROWS * (BH + 14);
const CRACK_X = [250, 540, 830];

const Wall: React.FC<{top: number; s: number; build?: number; mortar?: number; crack?: number; red?: number; glow?: number}> = ({top, s, build = 1, mortar = 1, crack = 0, red = 0, glow = 0}) => {
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = -1; c < 6; c++) {
      const x = c * STEP + (r % 2) * (STEP / 2);
      const y = top + r * (BH + 14);
      const k = ease(clamp(build * 2.2 - ((ROWS - 1 - r) * 0.25 + (c + 1) * 0.05)));
      const loose = crack * rand(r * 7 + c * 3) * (r === 0 ? 1 : 0.45);
      bricks.push(
        <g key={`${r}-${c}`} opacity={k} transform={`translate(${loose * 10} ${(1 - k) * -80 - loose * 16}) rotate(${loose * 6} ${x + 90} ${y})`}>
          <rect x={x} y={y} width={STEP - 14} height={BH} rx={14} fill="url(#brickG)" stroke="#C98A8E" strokeWidth={2} />
          <rect x={x + 12} y={y + 7} width={STEP - 38} height={7} rx={4} fill="#fff" opacity={0.4} />
          {red > 0 && <rect x={x} y={y} width={STEP - 14} height={BH} rx={14} fill="#FF5A6A" opacity={0.3 * red} />}
        </g>,
      );
    }
  return (
    <g>
      {/* mortar = fats between the cells */}
      <rect x={-100} y={top - 8} width={W + 200} height={wallH + 8} fill={C.gold} opacity={0.9 * mortar} />
      {glow > 0 && <rect x={-100} y={top - 40} width={W + 200} height={wallH + 80} fill={C.goldHot} opacity={0.35 * glow * mortar} filter="url(#blur30)" />}
      {bricks}
      {CRACK_X.map((cx, i) => (
        <path
          key={i}
          d={`M${cx} ${top - 8} L ${cx + 26} ${top + 60} L ${cx - 18} ${top + 130} L ${cx + 40} ${top + 200} L ${cx + 10} ${top + wallH + 4}`}
          stroke={C.plumInk}
          strokeWidth={16 * crack}
          fill="none"
          opacity={crack}
          strokeLinejoin="round"
        />
      ))}
    </g>
  );
};

// nerve endings reaching up toward the outer layer
const nervePath = (i: number, tipY: number) => {
  const x = CRACK_X[i] + 20;
  return `M${x - 140 + i * 60} ${H + 100} C ${x - 120} ${tipY + 600}, ${x + 60} ${tipY + 300}, ${x} ${tipY}`;
};
const Nerves: React.FC<{tipY: number; s: number; lit: number; alarm: number; o?: number}> = ({tipY, s, lit, alarm, o = 1}) => (
  <g opacity={o}>
    {CRACK_X.map((_, i) => {
      const x = CRACK_X[i] + 20;
      const col = lit > 0.5 ? EMBER_HOT : '#F3C9C2';
      return (
        <g key={i}>
          <path d={nervePath(i, tipY)} stroke={EMBER} strokeWidth={26} fill="none" opacity={0.35 * lit} filter="url(#blur12)" />
          <path d={nervePath(i, tipY)} stroke={col} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55 + 0.45 * lit} />
          <path d={`M${x} ${tipY + 40} l -50 -26 M${x} ${tipY + 70} l 46 -30`} stroke={col} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55 + 0.45 * lit} />
          <circle cx={x} cy={tipY} r={10 + 4 * lit} fill={lit > 0.5 ? EMBER_HOT : '#F3C9C2'} />
          {lit > 0 && <circle cx={x} cy={tipY} r={34} fill={EMBER} opacity={0.5 * lit} filter="url(#blur12)" />}
          {/* signal pulses travelling down the nerve */}
          {lit > 0.3 &&
            [0, 1, 2].map((j) => {
              const ph = (s * 1.3 + j / 3 + i * 0.2) % 1;
              const yy = tipY + ph * 700;
              const xx = x + (x - 140 + i * 60 - x) * Math.pow(ph, 2) * 0.6;
              return <circle key={j} cx={xx} cy={yy} r={9} fill={EMBER_HOT} opacity={lit * (1 - ph)} />;
            })}
          {/* alarm rings */}
          {alarm > 0 &&
            [0, 1].map((j) => {
              const ph = (s * 1.4 + j * 0.5 + i * 0.15) % 1;
              return <circle key={`r${j}`} cx={x} cy={tipY} r={30 + ph * 170} fill="none" stroke={EMBER} strokeWidth={12 * (1 - ph)} opacity={alarm * (1 - ph)} />;
            })}
        </g>
      );
    })}
  </g>
);

// cream drop with a gold "ingredient" core
const CreamDrop: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 16, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 1.8} fill="#FFFFFF" opacity={0.2} filter="url(#blur4)" />
    <circle cx={x} cy={y} r={r} fill="url(#dropG2)" />
    <circle cx={x + r * 0.15} cy={y + r * 0.15} r={r * 0.35} fill={C.gold} opacity={0.8} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) => (
  <g opacity={k}>
    <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.7)" />
    <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.9}>
      {text}
    </text>
  </g>
);

// opening image: cream on skin (hook + loop)
const CreamOnSkin: React.FC<{s: number; sting: number; spread?: number; scan?: number; calm?: number}> = ({s, sting, spread = 0, scan = 0, calm = 0}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
    <Bokeh s={s} top={250} bottom={1150} seed={5} color={calm > 0.5 ? C.goldHot : EMBER_HOT} o={0.6} />
    <g transform="translate(0 260)">
      <RealPlane s={s} seed={4} fx={{flush: 0.55 * sting, scan, film: spread, filmSheen: spread * 0.8}} />
    </g>
    {calm > 0 && <ellipse cx={W / 2} cy={1350} rx={520} ry={200} fill={C.goldHot} opacity={0.12 * calm} filter="url(#blur30)" />}
    <Dollop x={W / 2} y={1330} sc={1.15} spread={spread} />
    <Sparks x={W / 2} y={1330} s={s} k={sting} n={11} L={190} />
  </g>
);

// opening image v2: macro lens on the skin with a cream dollop (hook + loop)
const LX = W / 2;
const LY = 1080;
const LR = 390;
const CreamMacro: React.FC<{s: number; sting: number; spread?: number; scan?: number; calm?: number}> = ({s, sting, spread = 0, scan = 0, calm = 0}) => {
  const nodes = Array.from({length: 16}).map((_, i) => {
    const a = rand(i * 3 + 1) * Math.PI * 2;
    const r = Math.sqrt(rand(i * 7 + 2)) * (LR - 40);
    return {x: LX + Math.cos(a) * r, y: LY + Math.sin(a) * r};
  });
  const sy = LY - LR + 2 * LR * scan;
  return (
    <g>
      <Bg s={s} seed={5} cy={LY} />
      <circle cx={LX} cy={LY} r={LR + 140} fill={EMBER} opacity={0.22 * sting} filter="url(#blur30)" />
      <circle cx={LX} cy={LY} r={LR + 120} fill={C.goldHot} opacity={0.12 * calm} filter="url(#blur30)" />
      <SkinMacro cx={LX} cy={LY} r={LR} seed={3} redness={0.85 * sting} rim={calm > 0.5 ? 'rgba(255,227,168,0.8)' : 'rgba(255,255,255,0.45)'} />
      <clipPath id="lensClip">
        <circle cx={LX} cy={LY} r={LR} />
      </clipPath>
      <g clipPath="url(#lensClip)">
        <ellipse cx={LX} cy={LY + 40} rx={170 + 170 * spread} ry={60 + 90 * spread} fill="#FFFFFF" opacity={0.25 * spread} filter="url(#blur12)" />
        <Dollop x={LX} y={LY + 60} sc={1.5 - 0.5 * spread} spread={spread * 0.55} />
        {scan > 0 && scan < 1 && (
          <g>
            <rect x={LX - LR} y={sy - 3} width={2 * LR} height={6} fill={C.blush} opacity={0.9} />
            <rect x={LX - LR} y={sy - 50} width={2 * LR} height={100} fill={C.blush} opacity={0.25} filter="url(#blur12)" />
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
      {sting > 0 &&
        [0, 1, 2].map((j) => {
          const ph = (s * 0.9 + j / 3) % 1;
          return <ellipse key={j} cx={LX} cy={LY + 40} rx={180 + ph * 260} ry={(180 + ph * 260) * 0.8} fill="none" stroke={EMBER} strokeWidth={8 * (1 - ph)} opacity={sting * (1 - ph) * 0.8} />;
        })}
      <Sparks x={LX} y={LY + 40} s={s} k={sting} n={10} L={130} full sq={0.85} />
    </g>
  );
};

// =============== A: hook — the moisturizer stings ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSting = cue('sting?');
  const push = 1.02 + 0.08 * ease(prog(s, 0, S(1)));
  const sting = 0.5 + 0.55 * ease(prog(s, tSting - 0.4, tSting + 0.2));
  const drop = ease(prog(s, 0, 0.9));
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <CreamMacro s={s} sting={sting} />
      <g transform={`translate(0 ${-30 * drop})`}>
        <Jar x={850} y={690} sc={0.62} rot={-24 + 6 * drop} />
      </g>
      <Pill x={W / 2} y={1580} k={ease(prog(s, tSting - 0.3, tSting + 0.2))} text="WHY THE STING?" color={EMBER_HOT} size={32} />
    </Svg>
  );
};

// =============== B: not a bad batch; the sting doesn't mean it's working ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tBatch = cue('batch.');
  const tNo = cue('no,');
  const tWork = cue('working.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const ok = ease(prog(s, tBatch - 0.4, tBatch + 0.2));
  const myth = ease(prog(s, tNo - 0.4, tNo + 0.3));
  const stamp = ease(prog(s, tWork - 0.15, tWork + 0.25));
  const jy = 1020 - 230 * myth;
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={13} />
      <g opacity={inK}>
        <g transform={`translate(${W / 2} ${jy}) scale(${1 - 0.35 * myth}) translate(${-W / 2} ${-jy})`}>
          <circle cx={W / 2} cy={jy} r={330} fill={C.goldHot} opacity={0.12} filter="url(#blur30)" />
          <Jar x={W / 2} y={jy} sc={1.5} />
          {/* quality check badge */}
          <g transform={`translate(${W / 2 + 190} ${jy - 150}) scale(${0.6 + 0.4 * ok})`} opacity={ok}>
            <circle r={66} fill="rgba(23,10,16,0.7)" stroke={C.gold} strokeWidth={6} />
            <path d="M-28 2 L -8 24 L 30 -22" stroke={C.gold} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
        <Pill x={W / 2} y={1330} k={ok * (1 - myth)} text="USUALLY NOT A BAD BATCH" color={C.gold} size={34} />
        {/* the myth card */}
        <g opacity={myth * (1 - 0.7 * stamp)} transform={`translate(0 ${(1 - myth) * 40})`}>
          <rect x={150} y={1060} width={780} height={300} rx={36} fill="rgba(23,10,16,0.62)" stroke="rgba(238,221,226,0.45)" strokeWidth={3} />
          <text x={W / 2} y={1200} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={46} fill={C.white}>
            “If it stings,
          </text>
          <text x={W / 2} y={1270} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={46} fill={C.white}>
            it’s working”
          </text>
        </g>
        <Stamp x={W / 2} y={1260} k={stamp} top="THE SAYING IS" big="A MYTH" color={EMBER} />
      </g>
    </Svg>
  );
};

// =============== C: bricks and mortar ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tBrick = cue('brick');
  const tBricks = cue('bricks,');
  const tMortar = cue('mortar.', 2);
  const top = 900;
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const build = ease(prog(s, t0 - 0.9, t0 + 0.7));
  const tCells = cue('cells');
  const cells = ease(prog(s, tCells - 0.1, tCells + 0.3));
  const brickOut = ease(prog(s, tCells - 0.45, tCells - 0.1));
  const cellsOut = ease(prog(s, tMortar - 0.95, tMortar - 0.6));
  const mortar = ease(prog(s, tMortar - 0.6, tMortar + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={23} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={220} seed={12} />
        <Nerves tipY={top + wallH + 50} s={s} lit={0} alarm={0} o={0.6} />
        <Wall top={top} s={s} build={build} mortar={mortar} glow={mortar * (0.5 + 0.5 * Math.sin(s * 2))} />
        {/* highlight one brick = one cell */}
        <rect x={STEP * 2 + STEP / 2 - 6} y={top + (BH + 14) - 6} width={STEP - 2} height={BH + 12} rx={18} fill="none" stroke={C.white} strokeWidth={5} opacity={cells * (1 - cellsOut)} />
      </g>
      <Label x={60} y={top - 40} text="OUTER LAYER" size={26} anchor="start" k={build} color={C.white} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tBrick - 0.4, tBrick + 0.1)) * (1 - brickOut)} text="A BRICK WALL" color={C.blush} size={36} />
      <Pill x={W / 2} y={640} k={cells * (1 - cellsOut)} text="BRICKS = SKIN CELLS" color={C.blush} size={34} />
      <Pill x={W / 2} y={640} k={mortar} text="MORTAR = FATS" color={C.gold} size={36} sub="CERAMIDES · CHOLESTEROL · FATTY ACIDS" />
    </Svg>
  );
};

// =============== D: cold air, harsh cleansers, too many acids → cracks ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tCold = cue('Cold');
  const tCl = cue('cleansers');
  const tAc = cue('acids', 3);
  const tStrip = cue('strip');
  const tCracks = cue('Cracks');
  const top = 1060;
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const cold = k(tCold);
  const foam = k(tCl);
  const acid = k(tAc);
  const strip = ease(prog(s, tStrip - 0.2, tStrip + 1.1));
  const crack = ease(prog(s, tCracks - 0.25, tCracks + 0.3));
  const base = 0.4 * inK;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={33} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={220} seed={14} flush={0.4 * crack} />
        <Nerves tipY={top + wallH + 50} s={s} lit={0} alarm={0} o={0.6} />
        <Wall top={top} s={s} mortar={1 - 0.85 * strip} crack={crack} red={crack * 0.6} />
        {/* cold wind */}
        <g opacity={cold * 0.8} stroke="#DDEBFF" strokeWidth={5} fill="none" strokeLinecap="round">
          {Array.from({length: 5}).map((_, i) => {
            const x = ((s * 420 + i * 230) % (W + 500)) - 350;
            return <path key={i} d={`M${x} ${top - 150 + i * 24} q 90 -24 180 0 t 180 0`} opacity={0.6} />;
          })}
        </g>
        {/* cleanser foam on the wall */}
        {Array.from({length: 18}).map((_, i) => {
          const x = 30 + rand(i * 3) * 1020;
          const r = 16 + rand(i * 7) * 26;
          return <circle key={i} cx={x} cy={top - 18 - rand(i * 5) * 40 + Math.sin(s * 2 + i) * 4} r={r * foam} fill="rgba(255,255,255,0.35)" stroke="#fff" strokeWidth={2} opacity={foam * (1 - 0.6 * crack)} />;
        })}
        {/* acid drops falling */}
        {acid > 0 &&
          Array.from({length: 10}).map((_, i) => {
            const ph = (s * 0.8 + rand(i * 9)) % 1;
            const x = 70 + i * 104;
            const y = top - 260 + ph * 250;
            return <path key={i} d={`M${x} ${y - 22} C ${x + 14} ${y - 4}, ${x + 14} ${y + 10}, ${x} ${y + 12} C ${x - 14} ${y + 10}, ${x - 14} ${y - 4}, ${x} ${y - 22} Z`} fill="#F4E27A" opacity={acid * (1 - ph) * 0.9} />;
          })}
        {/* mortar being carried away */}
        {strip > 0 &&
          strip < 1 &&
          Array.from({length: 16}).map((_, i) => {
            const ph = clamp(strip * 1.3 - rand(i) * 0.3);
            return <circle key={i} cx={60 + rand(i * 5) * 960 + ph * 120} cy={top + 30 + rand(i * 7) * 200 - ph * 380} r={10 * (1 - ph)} fill={C.gold} opacity={1 - ph} />;
          })}
      </g>
      <Tile x={230} y={690} k={cold} base={base} label="COLD AIR" sc={0.82}>
        <g stroke="#DDEBFF" strokeWidth={7} strokeLinecap="round">
          {[0, 60, 120].map((a) => (
            <line key={a} x1={-44 * Math.cos((a * Math.PI) / 180)} y1={-44 * Math.sin((a * Math.PI) / 180)} x2={44 * Math.cos((a * Math.PI) / 180)} y2={44 * Math.sin((a * Math.PI) / 180)} />
          ))}
        </g>
      </Tile>
      <Tile x={540} y={690} k={foam} base={base} label="HARSH CLEANSERS" sc={0.82}>
        <g>
          <rect x={-26} y={-20} width={52} height={66} rx={12} fill="none" stroke={C.blush} strokeWidth={6} />
          <path d="M-8 -20 L -8 -38 L 26 -38" stroke={C.blush} strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={-34} cy={-44} r={12} fill="#fff" opacity={0.8} />
          <circle cx={30} cy={-58} r={9} fill="#fff" opacity={0.8} />
        </g>
      </Tile>
      <Tile x={850} y={690} k={acid} base={base} label="TOO MANY ACIDS" sc={0.82}>
        <g>
          <path d="M0 -50 C 26 -16, 34 6, 34 22 a 34 34 0 0 1 -68 0 c 0 -16 8 -38 34 -72 Z" fill="#F4E27A" />
          <text y={36} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.plum}>
            pH
          </text>
        </g>
      </Tile>
      <Pill x={W / 2} y={1600} k={strip * (1 - crack)} text="MORTAR STRIPPED" color={C.gold} size={32} />
      <Pill x={W / 2} y={1600} k={crack} text="CRACKS OPEN" color={EMBER_HOT} size={34} />
    </Svg>
  );
};

// =============== E: ingredients slip through → nerve endings → alarm ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSlip = cue('slip');
  const tNerve = cue('nerve');
  const tAlarm = cue('alarm');
  const top = 860;
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const fall = ease(prog(s, t0 - 0.4, tSlip + 0.2));
  const through = prog(s, tSlip - 0.2, tNerve + 0.3);
  const lit = ease(prog(s, tNerve - 0.3, tNerve + 0.3));
  const alarm = ease(prog(s, tAlarm - 0.3, tAlarm + 0.2));
  const tipY = top + wallH + 70;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={43} cy={700} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={240} seed={16} flush={0.6 * alarm} />
        <Nerves tipY={tipY} s={s} lit={lit} alarm={alarm} />
        <Wall top={top} s={s} mortar={0.15} crack={1} red={0.6 + 0.4 * alarm} />
        {/* cream layer resting on top */}
        <path d={`M-60 ${top - 6} L ${W + 60} ${top - 6} L ${W + 60} ${top - 70 * fall} Q ${W / 2} ${top - 110 * fall} -60 ${top - 70 * fall} Z`} fill="url(#creamBlob)" opacity={0.95 * fall} />
        {/* drops falling onto the wall */}
        {Array.from({length: 9}).map((_, i) => {
          const d0 = t0 - 0.6 + i * 0.12;
          const p = prog(s, d0, d0 + 0.8);
          if (p <= 0 || p >= 1) return null;
          return <CreamDrop key={i} x={90 + i * 115} y={top - 420 + 380 * ease(p)} r={18} />;
        })}
        {/* drops slipping through the cracks down to the nerve tips */}
        {through > 0 &&
          CRACK_X.map((cx, i) =>
            [0, 1].map((j) => {
              const ph = (s * 0.55 + j * 0.5 + i * 0.17) % 1;
              const x = cx + 10 + Math.sin(ph * 9) * 14;
              const y = top - 30 + ph * (tipY - top + 10);
              return <CreamDrop key={`${i}-${j}`} x={x} y={y} r={13} o={clamp(through * 2) * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
            }),
          )}
      </g>
      <Pill x={W / 2} y={tipY + 300} k={lit} text="NERVE ENDINGS" color={EMBER_HOT} size={26} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tSlip - 0.4, tSlip + 0.1)) * (1 - ease(prog(s, tNerve - 0.55, tNerve - 0.3)))} text="SLIPPING THROUGH" color={C.blush} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tNerve - 0.3, tNerve)) * (1 - ease(prog(s, tAlarm - 0.55, tAlarm - 0.3)))} text="NERVES REACHED" color={EMBER_HOT} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tAlarm - 0.3, tAlarm))} text="ALARM: STING!" color={C.plum} fill={EMBER_HOT} size={38} />
    </Svg>
  );
};

// =============== F: 60 to 70% of women say their skin is sensitive ===============
const Person: React.FC<{x: number; y: number; fill: number; half?: boolean; k: number}> = ({x, y, fill, half, k}) => (
  <g transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * k})`} opacity={k}>
    <circle cx={0} cy={-70} r={38} fill="rgba(238,221,226,0.18)" stroke="rgba(238,221,226,0.55)" strokeWidth={3} />
    <path d="M-62 70 C -62 -10, 62 -10, 62 70 Z" fill="rgba(238,221,226,0.18)" stroke="rgba(238,221,226,0.55)" strokeWidth={3} />
    {fill > 0 && (
      <g opacity={fill * (half ? 0.55 : 1)}>
        <circle cx={0} cy={-70} r={38} fill={EMBER} />
        <path d="M-62 70 C -62 -10, 62 -10, 62 70 Z" fill={EMBER} />
      </g>
    )}
    {half && fill > 0 && (
      <g opacity={fill} fill="none" stroke={EMBER_HOT} strokeWidth={4} strokeDasharray="10 8">
        <circle cx={0} cy={-70} r={44} />
        <path d="M-68 74 C -68 -16, 68 -16, 68 74 Z" />
      </g>
    )}
  </g>
);

export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tRev = cue('review,');
  const t60 = cue('60');
  const t70 = cue('70%');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const crowd = (i: number) => ease(prog(s, t0 - 0.4 + i * 0.07, t0 + 0.1 + i * 0.07));
  const rev = ease(prog(s, tRev - 0.6, tRev));
  const f60 = ease(prog(s, t60 - 0.3, t60 + 0.3));
  const f70 = ease(prog(s, t70 - 0.2, t70 + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={53} />
      <g opacity={inK}>
        {Array.from({length: 10}).map((_, i) => {
          const x = 170 + (i % 5) * 185;
          const y = 960 + Math.floor(i / 5) * 290;
          const fill = i < 6 ? f60 : i === 6 ? f70 : 0;
          return <Person key={i} x={x} y={y} fill={fill} half={i === 6} k={crowd(i)} />;
        })}
        {/* the review: a stack of surveys */}
        <g opacity={rev * (1 - f60)} transform="translate(540 1520)">
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${(i - 1.5) * 110} ${Math.abs(i - 1.5) * 10}) rotate(${(i - 1.5) * 7})`}>
              <rect x={-60} y={-80} width={120} height={160} rx={10} fill="#FBF6F2" />
              {[0, 1, 2, 3].map((l) => (
                <rect key={l} x={-40} y={-54 + l * 28} width={l === 3 ? 44 : 80} height={8} rx={4} fill="#C9B7BD" />
              ))}
            </g>
          ))}
        </g>
      </g>
      <Pill x={W / 2} y={620} k={inK * (1 - f60)} text={s < tRev - 0.3 ? 'YOU’RE NOT ALONE' : 'REVIEW OF SURVEYS'} color={C.blush} size={34} />
      <Pill x={W / 2} y={620} k={f60} text={f70 > 0.5 ? '60–70%' : '60%'} color={C.plum} fill={EMBER_HOT} size={56} sub="OF WOMEN: AT LEAST A LITTLE SENSITIVE" />
      <Label x={W / 2} y={1580} text="6–7 IN 10" size={34} k={f70} color={EMBER_HOT} />
      <CiteB text="Farage, Frontiers in Medicine, 2019 · review of surveys" k={inK} y={1690} />
    </Svg>
  );
};

// =============== G: the fix is a pause ===============
const Cross: React.FC = () => <path d="M-56 -56 L 56 56" stroke={EMBER} strokeWidth={10} strokeLinecap="round" />;
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tPause = cue('pause.');
  const tAc = cue('acids', 6);
  const tScr = cue('scrubs.');
  const tCer = cue('ceramides');
  const tFade = cue('fades.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const pause = ease(prog(s, tPause - 0.4, tPause + 0.2));
  const up = ease(prog(s, tAc - 0.6, tAc - 0.1));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const base = 0.3 * ease(prog(s, cue('fix') - 0.3, cue('fix') + 0.3)) + 0.15 * up;
  const calm = ease(prog(s, tCer - 0.4, tFade + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1150} seed={69} o={0.6} color={C.goldHot} />
      <g transform="translate(0 330)">
        <RealPlane s={s} seed={5} fx={{flush: 0.35 * (1 - calm), film: calm, filmSheen: prog(s, tCer, S(7))}} />
      </g>
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={(0.04 + 0.03 * Math.sin(s * 1.2 + i)) * inK} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      {/* pause symbol */}
      <g transform={`translate(${W / 2} ${800 - 140 * up}) scale(${(0.85 + 0.35 * pause) * (1 - 0.5 * up)})`} opacity={Math.max(0.6 * inK, pause)}>
        <circle r={150} fill="rgba(23,10,16,0.6)" stroke={C.gold} strokeWidth={6} />
        <circle r={240} fill={C.goldHot} opacity={0.15 * pause} filter="url(#blur30)" />
        <rect x={-58} y={-70} width={40} height={140} rx={12} fill={C.gold} />
        <rect x={18} y={-70} width={40} height={140} rx={12} fill={C.gold} />
      </g>
      <Tile x={230} y={1060} k={k(tAc)} base={base} label="NO ACIDS" sc={0.9}>
        <g>
          <path d="M0 -50 C 26 -16, 34 6, 34 22 a 34 34 0 0 1 -68 0 c 0 -16 8 -38 34 -72 Z" fill="#F4E27A" />
          <Cross />
        </g>
      </Tile>
      <Tile x={540} y={1060} k={k(tScr)} base={base} label="NO SCRUBS" sc={0.9}>
        <g>
          <ellipse cx={0} cy={0} rx={44} ry={30} fill={C.blush} />
          {Array.from({length: 9}).map((_, i) => (
            <circle key={i} cx={-28 + (i % 3) * 28} cy={-14 + Math.floor(i / 3) * 14} r={4} fill={C.plum} />
          ))}
          <Cross />
        </g>
      </Tile>
      <Tile x={850} y={1060} k={k(tCer)} base={base} label="CERAMIDE CREAM" sc={0.9}>
        <g transform="scale(1.2)">
          <rect x={-42} y={-6} width={84} height={52} rx={14} fill={C.blush} />
          <rect x={-46} y={-30} width={92} height={26} rx={10} fill={C.gold} />
          <path d="M-18 16 q 18 12 36 0" stroke={C.plum} strokeWidth={4} fill="none" />
        </g>
      </Tile>
      <Pill x={W / 2} y={1520} k={ease(prog(s, tFade - 0.6, tFade))} text="UNTIL THE STING FADES" color={C.gold} size={30} />
    </Svg>
  );
};

// =============== H: mortar back, cracks close ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tMortar = cue('mortar', 7);
  const tClose = cue('close,');
  const top = 900;
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, cue('moisturizer', 7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const back = ease(prog(s, tMortar - 0.5, tMortar + 0.6));
  const close = ease(prog(s, cue('back,') - 0.1, tClose + 0.15));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={63} cy={760} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={220} seed={18} flush={0.3 * (1 - close)} />
        <Nerves tipY={top + wallH + 50} s={s} lit={0} alarm={0} o={0.6} />
        <Wall top={top} s={s} mortar={0.2 + 0.8 * back} crack={1 - close} red={0.4 * (1 - close)} glow={back} />
        {/* mortar flowing back in */}
        {back > 0 &&
          back < 1 &&
          Array.from({length: 16}).map((_, i) => {
            const ph = clamp(back * 1.3 - rand(i) * 0.3);
            return <circle key={i} cx={60 + rand(i * 5) * 960} cy={top - 180 + ph * 260} r={10 + 4 * (1 - ph)} fill={C.gold} opacity={1 - ph * 0.8} />;
          })}
      </g>
      <Pill x={W / 2} y={640} k={back * (1 - ease(prog(s, tClose - 0.3, tClose)))} text="MORTAR BACK" color={C.gold} size={36} />
      <Pill x={W / 2} y={640} k={ease(prog(s, tClose - 0.3, tClose))} text="WALL SEALED" color={C.plum} fill={C.gold} size={36} />
    </Svg>
  );
};

// =============== I: loop — cream on calm skin + scan + Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('moisturizer', 7);
  const tNothing = cue('nothing');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const spread = ease(prog(s, t0, tNothing + 0.4));
  const scan = prog(s, tNothing - 0.2, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <g opacity={fade}>
          <CreamMacro s={s} sting={0} spread={spread} scan={scan} calm={1} />
          <Jar x={850} y={660} sc={0.62} rot={-18} />
          <Pill x={W / 2} y={1580} k={ease(prog(s, tNothing - 0.3, tNothing + 0.2)) * (1 - cardK)} text="NO STING. JUST SKIN." color={C.goldHot} size={30} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), cue('moisturizer', 7), end];
