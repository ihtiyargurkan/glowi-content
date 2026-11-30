import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh, Beam, wavePath, Sun} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: mocha / latte
const MOCHA = '#C68B59';
const MOCHA_D = '#7A4A2A';
const FOAM = '#F6E6D2';
const AMINO = ['#F2C879', '#F6E6D2', '#C68B59', '#E9A9B4', '#FFE3A8'];

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <linearGradient id="mugG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#E9D3CF" />
        <stop offset="0.45" stopColor="#FFF6F2" />
        <stop offset="1" stopColor="#D2B2AE" />
      </linearGradient>
      <radialGradient id="coffeeG" cx="0.45" cy="0.4">
        <stop offset="0" stopColor="#E2B48A" />
        <stop offset="0.55" stopColor={MOCHA} />
        <stop offset="1" stopColor={MOCHA_D} />
      </radialGradient>
      <radialGradient id="mochaGlow">
        <stop offset="0" stopColor={MOCHA} stopOpacity="0.45" />
        <stop offset="1" stopColor={MOCHA} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="stomachG" cx="0.4" cy="0.35">
        <stop offset="0" stopColor="#F7C9C9" />
        <stop offset="0.6" stopColor="#DE8E98" />
        <stop offset="1" stopColor="#A8566A" />
      </radialGradient>
      <linearGradient id="tubG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#EADBD3" />
        <stop offset="0.5" stopColor="#FFF8F2" />
        <stop offset="1" stopColor="#CDB6AE" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

// ---------- props ----------
const Steam: React.FC<{x: number; y: number; s: number; k?: number}> = ({x, y, s, k = 1}) => (
  <g opacity={0.55 * k} fill="none" stroke="#FFF6F2" strokeWidth={10} strokeLinecap="round" filter="url(#blur4)">
    {[-50, 0, 50].map((dx, i) => {
      const ph = (s * 0.5 + i * 0.33) % 1;
      const yy = y - ph * 120;
      return <path key={i} d={`M${x + dx} ${yy} q 30 -50 0 -100 t 0 -100`} opacity={Math.sin(ph * Math.PI)} />;
    })}
  </g>
);

const Mug: React.FC<{x: number; y: number; sc?: number; s: number; swirl?: number; o?: number}> = ({x, y, sc = 1, s, swirl = 0, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={330} ry={300} fill="url(#mochaGlow)" />
    <ellipse cx={0} cy={205} rx={210} ry={30} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <path d="M150 -60 C 260 -60, 270 110, 140 110" stroke="#E9D3CF" strokeWidth={34} fill="none" strokeLinecap="round" />
    <path d="M150 -60 C 240 -56, 248 96, 140 100" stroke="#FFF6F2" strokeWidth={8} fill="none" opacity={0.6} />
    <path d="M-170 -140 L 170 -140 L 150 150 C 146 190, 120 200, 90 200 L -90 200 C -120 200, -146 190, -150 150 Z" fill="url(#mugG)" />
    <rect x={-120} y={-110} width={22} height={260} rx={11} fill="#FFFFFF" opacity={0.4} />
    <ellipse cx={0} cy={-140} rx={170} ry={42} fill="#D2B2AE" />
    <ellipse cx={0} cy={-136} rx={152} ry={33} fill="url(#coffeeG)" />
    <g transform={`translate(0 -136) scale(1 0.22) rotate(${swirl * 360 + s * 20})`} opacity={0.85}>
      <path d="M0 -10 C 50 -60, 110 -10, 80 40 C 50 90, -40 80, -60 30 C -80 -20, -20 -40, 0 -10 Z" fill={FOAM} transform="scale(1.2)" />
      <path d="M-10 0 C 20 -20, 50 0, 34 22" stroke={MOCHA} strokeWidth={8} fill="none" />
    </g>
  </g>
);

const Scoop: React.FC<{x: number; y: number; rot: number; o?: number}> = ({x, y, rot, o = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
    <rect x={-230} y={-10} width={200} height={20} rx={10} fill="#EADBD3" />
    <path d="M-40 -46 L 70 -46 C 80 20, 50 52, 15 52 C -20 52, -48 20, -40 -46 Z" fill="#F7EEE8" stroke="#CDB6AE" strokeWidth={4} />
    <ellipse cx={15} cy={-46} rx={56} ry={14} fill="#FFFFFF" />
  </g>
);

const Tub: React.FC<{x: number; y: number; sc?: number; o?: number}> = ({x, y, sc = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={150} rx={140} ry={20} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <rect x={-120} y={-170} width={240} height={50} rx={14} fill={C.plum} />
    <path d="M-115 -120 L 115 -120 L 108 140 C 106 150, 100 154, 90 154 L -90 154 C -100 154, -106 150, -108 140 Z" fill="url(#tubG)" />
    <rect x={-96} y={-70} width={192} height={150} rx={14} fill={C.plum} opacity={0.92} />
    <text y={-18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={31} fill={FOAM} letterSpacing={2}>
      COLLAGEN
    </text>
    <text y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={17} fill={C.gold} letterSpacing={1}>
      BEAUTY POWDER
    </text>
    <path d="M-50 50 q 50 -20 100 0" stroke={C.gold} strokeWidth={4} fill="none" />
  </g>
);

// collagen triple helix rope between x0..x1
const helixPath = (x0: number, x1: number, y: number, amp: number, ph: number) => {
  let d = '';
  const n = Math.max(2, Math.floor((x1 - x0) / 6));
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + (y + Math.sin(x / 26 + ph) * amp).toFixed(1);
  }
  return d;
};
const Helix: React.FC<{x0: number; x1: number; y: number; s: number; o?: number}> = ({x0, x1, y, s, o = 1}) => (
  <g opacity={o}>
    {[0, 2.09, 4.19].map((p, i) => (
      <g key={i}>
        <path d={helixPath(x0, x1, y, 22, p + s * 2)} stroke={MOCHA_D} strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.35} />
        <path d={helixPath(x0, x1, y, 22, p + s * 2)} stroke={i === 0 ? C.gold : i === 1 ? FOAM : '#E9A9B4'} strokeWidth={10} fill="none" strokeLinecap="round" />
      </g>
    ))}
  </g>
);

// a spring (zig-zag coil) between two points; broken 0..1 splits it in the middle
const Spring: React.FC<{x1: number; y1: number; x2: number; y2: number; broken?: number; o?: number; w?: number; color?: string}> = ({x1, y1, x2, y2, broken = 0, o = 1, w = 7, color = FOAM}) => {
  const L = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / L;
  const uy = (y2 - y1) / L;
  const px = -uy;
  const py = ux;
  const n = 10;
  const half = (from: number, to: number, shift: number) => {
    let d = '';
    for (let i = from; i <= to; i++) {
      const t = i / n;
      const off = i === 0 || i === n ? 0 : (i % 2 ? 1 : -1) * 16;
      const x = x1 + ux * L * t + px * off + ux * shift;
      const y = y1 + uy * L * t + py * off + uy * shift;
      d += (i === from ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1);
    }
    return d;
  };
  if (broken <= 0.01) {
    const d = half(0, n, 0);
    return (
      <g opacity={o}>
        <path d={d} stroke={MOCHA_D} strokeWidth={w + 5} fill="none" strokeLinejoin="round" opacity={0.35} />
        <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" />
      </g>
    );
  }
  const rec = 30 * broken;
  return (
    <g opacity={o}>
      <path d={half(0, n / 2 - 1, -rec)} stroke={color} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={1 - 0.4 * broken} />
      <path d={half(n / 2 + 1, n, rec)} stroke={color} strokeWidth={w} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={1 - 0.4 * broken} />
      <circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r={26 * broken} fill={C.uvb} opacity={0.45 * (1 - broken)} filter="url(#blur4)" />
    </g>
  );
};

const FaceOval: React.FC<{x: number; y: number; sc?: number; o?: number}> = ({x, y, sc = 1, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
    <circle r={190} fill={C.blush} opacity={0.15} filter="url(#blur30)" />
    <ellipse cx={0} cy={0} rx={115} ry={145} fill="#F0C9C6" />
    <ellipse cx={-40} cy={-20} rx={50} ry={30} fill="#FFFFFF" opacity={0.18} />
    <path d="M-60 -10 q 18 10 36 0 M24 -10 q 18 10 36 0" stroke={C.plum} strokeWidth={6} fill="none" strokeLinecap="round" />
    <path d="M0 0 q -10 34 4 44" stroke="#C98A8E" strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-30 78 q 30 16 60 0" stroke={C.roseDeep} strokeWidth={7} fill="none" strokeLinecap="round" />
    <ellipse cx={-70} cy={44} rx={26} ry={14} fill="#E9909C" opacity={0.5} />
    <ellipse cx={70} cy={44} rx={26} ry={14} fill="#E9909C" opacity={0.5} />
  </g>
);

// =============== A: hook — collagen into the morning coffee, skin unchanged ===============
const CoffeeScene: React.FC<{s: number; pour: number; crease: number; scan?: number; film?: number; sheen?: number; mugO?: number}> = ({s, pour, crease, scan = 0, film = 0, sheen = 0, mugO = 1}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
    <Bokeh s={s} top={300} bottom={1150} seed={5} color={C.goldHot} o={0.6} />
    <g transform="translate(0 260)">
      <RealPlane s={s} seed={4} fx={{scan, film, filmSheen: sheen}} />
    </g>
    <g opacity={crease}>
      {[
        [180, 1520, 900, 1480],
        [120, 1680, 960, 1650],
      ].map(([a, b, c, d], i) => (
        <g key={i}>
          <path d={`M${a} ${b} C ${a + 240} ${b + 40}, ${c - 260} ${d + 46}, ${c} ${d}`} stroke="#8E4257" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.6} />
          <path d={`M${a} ${b + 9} C ${a + 240} ${b + 49}, ${c - 260} ${d + 55}, ${c} ${d + 9}`} stroke="#FFE6E6" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.45} />
        </g>
      ))}
    </g>
    <g opacity={mugO}>
      <Tub x={225} y={1180} sc={0.8} />
      <Mug x={600} y={1110} sc={1.15} s={s} swirl={0.3 * pour} />
      <Steam x={600} y={880} s={s} />
      <Scoop x={520} y={760} rot={-18 + 40 * pour} o={pour} />
      {Array.from({length: 26}).map((_, i) => {
        const ph = (s * 1.4 + rand(i * 3)) % 1;
        const x = 560 + (rand(i * 5) - 0.5) * 50 + ph * 20;
        const y = 790 + ph * 170;
        return <circle key={i} cx={x} cy={y} r={3 + rand(i) * 4} fill="#FFFFFF" opacity={0.9 * pour * (1 - ph * 0.6)} />;
      })}
    </g>
  </g>
);

export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tFirm = cue('firmer,');
  const tCoffee = cue('coffee');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const pour = 0.6 + 0.4 * ease(prog(s, 0, tCoffee + 0.4));
  const crease = 0.35 + 0.65 * ease(prog(s, tFirm - 0.4, tFirm + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <CoffeeScene s={s} pour={pour} crease={crease} />
      <Pill x={W / 2} y={1700} k={ease(prog(s, tFirm - 0.2, tFirm + 0.4))} text="STILL NOT FIRMER?" color={C.blush} size={30} />
    </Svg>
  );
};

// =============== B: no direct route from cup to face ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tTravel = cue('travel');
  const tFace = cue('face', 1);
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const tStr = cue('straight');
  const route = ease(prog(s, t0 - 0.2, tStr - 0.1));
  const xK = ease(prog(s, tStr - 0.1, tStr + 0.35));
  const down = ease(prog(s, tFace + 0.3, tFace + 1.4));
  const arc = 'M330 860 C 420 680, 700 660, 790 760';
  const drop = 'M330 1000 C 330 1180, 460 1300, 540 1400';
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={800} fill={C.plum} opacity={0.75} filter="url(#blur30)" />
      <Bokeh s={s} seed={21} o={0.5} color={C.goldHot} />
      <g opacity={inK}>
        <Mug x={300} y={980} sc={0.62} s={s} />
        <Steam x={300} y={860} s={s} k={0.7} />
        <FaceOval x={790} y={920} sc={1.05} />
        <Label x={790} y={1130} text="YOUR FACE" size={24} />
        <path d={arc} stroke={C.gold} strokeWidth={10} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - route} strokeLinecap="round" opacity={0.9 * (1 - 0.65 * xK)} />
        {xK > 0 && (
          <g transform={`translate(560 712) scale(${1.4 - 0.4 * xK})`} opacity={xK}>
            <circle r={70} fill="rgba(23,10,16,0.7)" stroke={C.uvb} strokeWidth={8} />
            <path d="M-30 -30 L 30 30 M30 -30 L -30 30" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" />
          </g>
        )}
        <path d={drop} stroke={C.blush} strokeWidth={8} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - down} opacity={0.8} />
        <g opacity={down} transform={`translate(540 ${1470 + 20 * (1 - down)})`}>
          <path d="M-90 -40 C -120 40, -40 110, 40 90 C 120 70, 130 -10, 80 -30 C 50 -40, 40 -10, 10 -20 C -20 -30, -40 -70, -90 -40 Z" fill="url(#stomachG)" />
          <Label x={0} y={160} text="STOMACH" size={24} />
        </g>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 + 0.1, t0 + 0.6))} text="STRAIGHT TO YOUR FACE?" color={C.gold} size={34} />
    </Svg>
  );
};

// =============== C: digested like any protein — cut into pieces, carried everywhere ===============
const DEST = [
  {x: 200, y: 1470, label: 'MUSCLE'},
  {x: 420, y: 1540, label: 'BONE'},
  {x: 660, y: 1540, label: 'GUT'},
  {x: 880, y: 1470, label: 'SKIN'},
];
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tProt = cue('protein', 2);
  const tCuts = cue('cuts');
  const tPieces = cue('pieces,');
  const tBlood = cue('blood');
  const tEvery = cue('everywhere.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const enter = ease(prog(s, t0 - 0.2, tProt));
  const cut = ease(prog(s, tCuts - 0.2, tPieces + 0.2));
  const bead = ease(prog(s, tPieces - 0.3, tPieces + 0.5));
  const flow = prog(s, tBlood - 0.2, tEvery + 0.6);
  const spread = ease(prog(s, tEvery - 0.4, tEvery + 0.5));
  const sx = 540;
  const sy = 900;
  const ropeX0 = -560 + 400 * enter;
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={31} o={0.5} color={C.goldHot} />
      <g opacity={inK}>
        <g transform={`translate(${sx} ${sy}) scale(${2.6 + 0.04 * Math.sin(s * 2)})`}>
          <circle r={150} fill="#E9909C" opacity={0.18} filter="url(#blur30)" />
          <path d="M-90 -40 C -120 40, -40 110, 40 90 C 120 70, 130 -10, 80 -30 C 50 -40, 40 -10, 10 -20 C -20 -30, -40 -70, -90 -40 Z" fill="url(#stomachG)" />
          <path d="M-70 -20 C -90 30, -40 80, 30 70 C 90 56, 100 0, 70 -12" stroke="#FFF2F2" strokeWidth={3} fill="none" opacity={0.35} />
        </g>
        <Label x={sx} y={sy - 230} text="STOMACH" size={26} k={1 - ease(prog(s, tBlood - 0.4, tBlood))} />
        {bead < 1 && (
          <g opacity={1 - bead}>
            {[0, 1, 2, 3, 4].map((i) => {
              const segW = 150;
              const gap = 30 * cut;
              const a = ropeX0 + i * (segW + gap);
              return <Helix key={i} x0={a} x1={a + segW + (cut > 0.05 ? 0 : 4)} y={sy + 10} s={s} />;
            })}
          </g>
        )}
        {cut > 0 &&
          [0, 1, 2, 3].map((i) => {
            const x = ropeX0 + 150 + i * (150 + 30 * cut) + 15 * cut;
            const open = 0.5 + 0.5 * Math.sin(s * 10 + i);
            return (
              <g key={i} transform={`translate(${x} ${sy - 70})`} opacity={cut * (1 - bead)}>
                <path d={`M0 0 L ${-26} ${-60 - 10 * open} M0 0 L ${26} ${-60 - 10 * open}`} stroke={C.uvb} strokeWidth={9} strokeLinecap="round" />
                <circle r={11} fill={C.uvb} />
              </g>
            );
          })}
        {bead > 0 &&
          Array.from({length: 30}).map((_, i) => {
            const bx = sx - 250 + (i % 10) * 55 + (rand(i) - 0.5) * 16;
            const by = sy - 50 + Math.floor(i / 10) * 55 + 6 * Math.sin(s * 2 + i);
            const ph = clamp(flow * 1.6 - (i / 30) * 0.6);
            const d = DEST[i % 4];
            const vx = sx + (rand(i * 7) - 0.5) * 200;
            const vy = 1230;
            let x = bx;
            let y = by;
            if (ph > 0) {
              const p1 = ease(clamp(ph * 2));
              x = bx + (vx - bx) * p1;
              y = by + (vy - by) * p1;
              if (ph > 0.5 && spread > 0) {
                const p2 = ease(clamp((ph - 0.5) * 2)) * spread;
                x = vx + (d.x - vx) * p2;
                y = vy + (d.y - 70 - vy) * p2;
              }
            }
            return <circle key={i} cx={x} cy={y} r={15 * bead} fill={AMINO[i % 5]} stroke={MOCHA_D} strokeWidth={2} />;
          })}
        <Pill x={sx} y={sy + 200} text="AMINO ACIDS · SMALL PEPTIDES" k={bead * (1 - ease(prog(s, tBlood, tBlood + 0.4)))} size={24} color={C.goldHot} />
        <g opacity={ease(prog(s, tBlood - 0.4, tBlood + 0.2))}>
          <path d="M-60 1230 C 300 1200, 760 1260, 1140 1220" stroke="#C8283C" strokeWidth={56} fill="none" />
          <path d="M-60 1230 C 300 1200, 760 1260, 1140 1220" stroke="#FF8E9A" strokeWidth={10} fill="none" opacity={0.5} />
          {DEST.map((d, i) => (
            <path key={i} d={`M${d.x} 1240 L ${d.x} ${d.y - 70}`} stroke="#C8283C" strokeWidth={18} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - spread} />
          ))}
        </g>
        {DEST.map((d, i) => {
          const k = 0.55 * ease(prog(s, tBlood - 0.2, tBlood + 0.4)) + 0.45 * ease(prog(s, tEvery - 0.3 + i * 0.12, tEvery + 0.3 + i * 0.12));
          return (
            <g key={i} opacity={k} transform={`translate(${d.x} ${d.y - 70})`}>
              <circle r={44} fill="rgba(23,10,16,0.6)" stroke={C.blush} strokeWidth={3} />
              <Label x={0} y={84} text={d.label} size={22} />
            </g>
          );
        })}
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tProt - 0.4, tProt + 0.2))} text="DIGESTED LIKE ANY PROTEIN" color={C.gold} size={30} />
    </Svg>
  );
};

// =============== D: collagen = a net of springs; sun and time snap them ===============
const NODES = Array.from({length: 15}).map((_, i) => {
  const c = i % 5;
  const r = Math.floor(i / 5);
  return {x: 140 + c * 200 + (r % 2) * 40, y: 1080 + r * 170 + (rand(i) - 0.5) * 30};
});
const LINKS: [number, number][] = [];
for (let i = 0; i < 15; i++) {
  if (i % 5 < 4) LINKS.push([i, i + 1]);
  if (i < 10) LINKS.push([i, i + 5]);
}
const SNAPPED = [1, 4, 6, 9, 13, 16, 19];
const REBUILT = [4, 13];
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tSpr = cue('springs', 3);
  const tSun = cue('Sun');
  const tSnap = cue('snap');
  const tReb = cue('rebuild.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, t0 + 1.2)) + 0.04 * ease(prog(s, tSnap, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const netK = ease(prog(s, t0 + 0.3, tSpr + 0.3));
  const bounce = ease(prog(s, tSpr - 0.2, tSpr + 0.4)) * (1 - ease(prog(s, tSun - 0.2, tSun + 0.2)));
  const sunK = ease(prog(s, tSun - 0.4, tSun + 0.3));
  const snapK = (i: number) => ease(prog(s, tSnap - 0.1 + i * 0.07, tSnap + 0.3 + i * 0.07));
  const reb = ease(prog(s, cue('faster') + 0.2, tReb + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <g opacity={inK}>
        <SkinSection s={s} top={760} epi={170} seed={6} />
        <rect x={-60} y={990} width={W + 120} height={620} fill={C.plumInk} opacity={0.25 * netK} />
        <Label x={56} y={1010} text="DERMIS · COLLAGEN" k={netK} size={22} anchor="start" />
        {LINKS.map(([a, b], i) => {
          const A = NODES[a];
          const B = NODES[b];
          const wob = bounce * 14 * Math.sin(s * 9 + i);
          const sn = SNAPPED.includes(i) ? snapK(SNAPPED.indexOf(i)) : 0;
          const rb = REBUILT.includes(i) ? reb : 0;
          return (
            <g key={i} opacity={netK}>
              <Spring x1={A.x} y1={A.y + wob} x2={B.x} y2={B.y - wob} broken={sn * (1 - rb)} />
              {rb > 0 && <Spring x1={A.x} y1={A.y} x2={B.x} y2={B.y} o={rb * 0.9} color={C.goldHot} />}
            </g>
          );
        })}
        {NODES.map((n, i) => (
          <g key={i} opacity={netK}>
            <circle cx={n.x} cy={n.y} r={20} fill={C.gold} opacity={0.3} filter="url(#blur4)" />
            <circle cx={n.x} cy={n.y} r={12} fill={C.gold} />
          </g>
        ))}
        <g opacity={sunK}>
          <Sun x={110} y={680} s={s} k={0.6} />
          <Beam d={wavePath(220, 640, 470, 1290, 12, 46, s * 10, sunK)} color={C.uva} w={6} />
          <Beam d={wavePath(260, 630, 720, 1300, 12, 46, s * 10 + 1, sunK)} color={C.uva} w={6} />
        </g>
      </g>
      <Pill x={600} y={600} k={sunK} text="SUN + TIME" color={C.uva} size={30} />
      <g transform="translate(900 600)" opacity={sunK}>
        <circle r={52} fill="rgba(23,10,16,0.6)" stroke={C.uva} strokeWidth={5} />
        <line x1={0} y1={0} x2={0} y2={-34} stroke={C.blush} strokeWidth={6} strokeLinecap="round" transform={`rotate(${s * 240})`} />
        <line x1={0} y1={0} x2={22} y2={0} stroke={C.blush} strokeWidth={6} strokeLinecap="round" transform={`rotate(${s * 20})`} />
      </g>
      <Pill x={W / 2} y={1520} k={ease(prog(s, cue('faster') - 0.2, cue('faster') + 0.3))} text="REBUILT MORE SLOWLY" color={C.gold} size={28} />
    </Svg>
  );
};

// =============== E: the review — 23 trials, 1,474 people, better overall ===============
const CARD_POS = Array.from({length: 23}).map((_, i) => ({x: 190 + (i % 6) * 140, y: 720 + Math.floor(i / 6) * 165}));
const Card: React.FC<{x: number; y: number; k: number; rot?: number; tint?: string}> = ({x, y, k, rot = 0, tint}) => (
  <g transform={`translate(${x} ${y + (1 - k) * 40}) rotate(${rot}) scale(${0.85 + 0.15 * k})`} opacity={k}>
    <rect x={-52} y={-70} width={104} height={140} rx={10} fill="#F6EDEF" />
    {tint && <rect x={-52} y={-70} width={104} height={22} rx={10} fill={tint} />}
    {[0, 1, 2, 3].map((j) => (
      <rect key={j} x={-36} y={-34 + j * 22} width={j === 3 ? 40 : 72} height={8} rx={4} fill="#C9AEB6" />
    ))}
  </g>
);
const Meter: React.FC<{x: number; y: number; k: number; label: string; v: number; color?: string}> = ({x, y, k, label, v, color = C.gold}) => (
  <g transform={`translate(${x} ${y})`} opacity={ease(clamp(k * 3))}>
    <text x={-300} y={-18} fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
      {label}
    </text>
    <rect x={-300} y={0} width={600} height={34} rx={17} fill="rgba(238,221,226,0.14)" stroke="rgba(238,221,226,0.35)" strokeWidth={2} />
    <rect x={-300} y={0} width={Math.max(34, 600 * v * k)} height={34} rx={17} fill={color} />
  </g>
);
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tRev = cue('review');
  const t23 = cue('23');
  const tN = cue('1,474');
  const tHyd = cue('hydration');
  const tEl = cue('elasticity');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const tubK = ease(prog(s, t0 - 0.7, t0 - 0.2)) * (1 - ease(prog(s, tRev - 0.3, tRev + 0.3)));
  const count = ease(prog(s, tN - 1.0, tN + 0.15));
  const n = Math.round(1474 * count);
  const up = ease(prog(s, tHyd - 0.6, tHyd));
  return (
    <Svg cam={camZoom(push, W / 2, 1000)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={950} r={800} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={41} o={0.5} color={C.goldHot} />
      {tubK > 0 && (
        <g opacity={tubK}>
          <Tub x={W / 2 - 60} y={1050} sc={1.3} />
          <text x={W / 2 + 210} y={900} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={170} fill={C.gold} opacity={0.9}>
            ?
          </text>
        </g>
      )}
      <g transform={`translate(${W / 2} ${up * -40}) scale(${1 - 0.3 * up}) translate(${-W / 2} 0)`}>
        {CARD_POS.map((p, i) => (
          <Card key={i} x={p.x} y={p.y} k={ease(prog(s, tRev - 0.2 + i * ((t23 - tRev) / 23), tRev + 0.2 + i * ((t23 - tRev) / 23)))} rot={(rand(i) - 0.5) * 6} />
        ))}
      </g>
      <g transform={`translate(${W / 2} ${1420 - 220 * up}) scale(${0.85 + 0.15 * count})`} opacity={count}>
        <rect x={-300} y={-62} width={600} height={112} rx={56} fill={C.blush} />
        <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill={C.plum}>
          {n.toLocaleString('en-US')} PEOPLE
        </text>
      </g>
      <Label x={W / 2} y={570} text="23 TRIALS" size={36} color={C.gold} k={ease(prog(s, t23 - 0.3, t23 + 0.2)) * (1 - up)} />
      <Meter x={W / 2} y={1400} k={ease(prog(s, tHyd - 0.3, tHyd + 0.9))} label="HYDRATION" v={0.62} />
      <Meter x={W / 2} y={1530} k={ease(prog(s, tEl - 0.3, tEl + 0.9))} label="ELASTICITY" v={0.58} />
      <Cite text="Myung & Park, Am J Med, 2025 · all 23 trials pooled · illustrative bars" k={ease(prog(s, t23 - 0.3, t23 + 0.3))} y={1690} />
    </Svg>
  );
};

// =============== F: only in company-funded studies ===============
const Coin: React.FC<{x: number; y: number; r?: number}> = ({x, y, r = 26}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={C.gold} stroke="#C98A2E" strokeWidth={4} />
    <circle r={r * 0.65} fill="none" stroke="#FFF1C2" strokeWidth={3} opacity={0.8} />
  </g>
);
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tComp = cue('companies.');
  const tInd = cue('Independent');
  const tEff = cue('no', 5);
  const both = ease(prog(s, t0 - 0.4, t0 + 0.2));
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.3));
  const split = ease(prog(s, t0 - 0.4, t0 + 0.4));
  const coins = ease(prog(s, cue('funded') - 0.3, cue('funded') + 0.4));
  const indK = ease(prog(s, tInd - 0.3, tInd + 0.4));
  const stamp = ease(prog(s, tEff - 0.15, tEff + 0.25));
  const pile = (cx: number, k: number, tint: string) =>
    Array.from({length: 7}).map((_, i) => <Card key={i} x={cx + (rand(i * 3) - 0.5) * 60} y={940 - i * 14} k={k} rot={(rand(i * 5) - 0.5) * 16} tint={tint} />);
  return (
    <Svg cam={camZoom(push, W / 2, 1000)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={950} r={800} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={51} o={0.5} color={C.goldHot} />
      <g opacity={inK}>
        <g transform={`translate(${-230 * split} 0)`}>
          {pile(W / 2, 1, C.gold)}
          <g opacity={coins}>
            {[0, 1, 2].map((i) => (
              <Coin key={i} x={W / 2 - 60 + i * 60} y={760 - 20 * Math.sin(s * 3 + i)} />
            ))}
          </g>
          <Label x={W / 2} y={1090} text="COMPANY-FUNDED" size={24} k={split} />
          <g transform={`translate(${W / 2} 1180)`} opacity={Math.max(both, coins)}>
            <rect x={-120} y={0} width={240} height={30} rx={15} fill="rgba(238,221,226,0.14)" />
            <rect x={-120} y={0} width={240 * 0.75 * coins} height={30} rx={15} fill={C.gold} />
            <Label x={0} y={80} text="IMPROVED" size={22} color={C.gold} />
          </g>
        </g>
        <g transform={`translate(${230 * split} 0)`} opacity={split}>
          {pile(W / 2, both, C.blush)}
          <Label x={W / 2} y={1090} text="INDEPENDENT" size={24} k={both} />
          <Label x={W / 2} y={1124} text="+ HIGH-QUALITY" size={24} k={both} />
          <g transform={`translate(${W / 2} 1180)`} opacity={both}>
            <rect x={-120} y={0} width={240} height={30} rx={15} fill="rgba(238,221,226,0.14)" />
            <rect x={-120} y={0} width={30} height={30} rx={15} fill={C.blush} opacity={0.6} />
          </g>
        </g>
        {stamp > 0 && (
          <g transform={`translate(${W / 2 + 230} 1420) rotate(-10) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
            <rect x={-200} y={-74} width={400} height={148} rx={22} fill="rgba(23,10,16,0.55)" stroke={C.uvb} strokeWidth={9} />
            <text y={-12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.uvb} letterSpacing={6}>
              NO CLEAR
            </text>
            <text y={48} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={56} fill={C.uvb} letterSpacing={6}>
              EFFECT
            </text>
          </g>
        )}
      </g>
      <Pill x={W / 2} y={560} k={coins} text="EFFECT SEEN IN FUNDED TRIALS" color={C.gold} size={30} />
      <Cite text="Myung & Park, Am J Med, 2025 · by funding & quality · illustrative bars" k={inK} y={1690} />
    </Svg>
  );
};

// =============== G: the fix — protect the springs you have ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tProt = cue('protect', 6);
  const tSpf = cue('sunscreen,');
  const tPro = cue('protein', 6);
  const tVit = cue('vitamin');
  const tRet = cue('retinol');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.18 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const shield = ease(prog(s, tProt - 0.4, tProt + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={61} o={0.6} color={C.goldHot} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={3} fx={{film: shield * 0.8, filmSheen: prog(s, tProt, tProt + 3)}} />
      </g>
      <g opacity={ease(prog(s, t0 - 0.3, t0 + 0.4))}>
        <path d="M80 1580 C 200 1380, 880 1380, 1000 1580 Z" fill={C.goldHot} opacity={0.14 * shield} />
        {[0, 1, 2, 3].map((i) => (
          <Spring key={i} x1={150 + i * 195} y1={1560 + 10 * Math.sin(s * 2 + i)} x2={345 + i * 195} y2={1560 - 10 * Math.sin(s * 2 + i)} color={C.goldHot} />
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <circle key={i} cx={150 + i * 195} cy={1560 + (i < 4 ? 10 * Math.sin(s * 2 + i) : -10 * Math.sin(s * 2 + 3))} r={12} fill={C.gold} />
        ))}
        <path d="M80 1580 C 200 1380, 880 1380, 1000 1580" stroke={C.goldHot} strokeWidth={8} fill="none" opacity={0.85 * shield} strokeLinecap="round" />
      </g>
      <Tile x={300} y={700} k={k(tSpf)} base={base} label="DAILY SUNSCREEN">
        <g>
          <rect x={-34} y={-56} width={68} height={104} rx={14} fill="#FBF3EA" />
          <rect x={-20} y={-74} width={40} height={20} rx={6} fill={C.plum} />
          <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
      <Tile x={780} y={700} k={k(tPro)} base={base} label="ENOUGH PROTEIN">
        <g>
          <ellipse cx={0} cy={6} rx={46} ry={58} fill="#FBF3EA" />
          <circle cx={4} cy={18} r={24} fill={C.gold} />
        </g>
      </Tile>
      <Tile x={300} y={1090} k={k(tVit)} base={base} label="VITAMIN C">
        <g>
          <circle r={52} fill="#F7A23B" />
          <circle r={42} fill="#FFD08A" />
          {Array.from({length: 8}).map((_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 42} y2={Math.sin(a) * 42} stroke="#F7A23B" strokeWidth={4} />;
          })}
        </g>
      </Tile>
      <Tile x={780} y={1090} k={k(tRet)} base={base} label="RETINOL AT NIGHT">
        <g>
          <path d="M-30 -58 a 30 30 0 1 0 22 50 a 24 24 0 1 1 -22 -50 Z" fill={C.moon} />
          <rect x={4} y={-18} width={44} height={70} rx={12} fill="#F3B97A" />
          <rect x={14} y={-34} width={24} height={18} rx={4} fill={C.plum} />
          <ellipse cx={26} cy={-44} rx={14} ry={14} fill={C.plum} />
          <rect x={10} y={4} width={32} height={26} rx={5} fill="#FFF3E0" opacity={0.85} />
        </g>
      </Tile>
    </Svg>
  );
};

// =============== H: loop (coffee over skin) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tDrink = cue('drink.');
  const tProt = cue('protect.');
  const tGlowi = cue('Glowi');
  const scan = prog(s, tProt - 0.4, tGlowi - 0.1);
  const push = 1 + 0.12 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const away = ease(prog(s, tDrink - 0.3, tDrink + 0.6));
  const prot = ease(prog(s, tProt - 0.5, tProt + 0.4));
  const mesh = ease(prog(s, tProt - 0.2, tProt + 0.6)) * (1 - cardK);
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1150)}>
        <g opacity={fade}>
          <CoffeeScene s={s} pour={1 - away} crease={0.5 * (1 - prot)} scan={scan} film={prot * 0.8} sheen={prog(s, tProt, tProt + 2)} mugO={1 - 0.85 * away} />
          <ScanMesh k={mesh} scan={scan} top={1180} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), cue('skin', 7) + 0.1, end];
