import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh, Fiber} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: night amber (retinol serum)
const AMBER = '#F0A85A';
const AMBER_D = '#9A5A22';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <linearGradient id="nightSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#120A18" />
        <stop offset="0.6" stopColor="#2E1828" />
        <stop offset="1" stopColor="#5A3242" />
      </linearGradient>
      <linearGradient id="amberGlass" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7A3E14" />
        <stop offset="0.4" stopColor="#C8782F" />
        <stop offset="0.65" stopColor="#E59A4C" />
        <stop offset="1" stopColor="#6A3410" />
      </linearGradient>
      <radialGradient id="amberGlow">
        <stop offset="0" stopColor={AMBER} stopOpacity="0.45" />
        <stop offset="1" stopColor={AMBER} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="serumDrop" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFF4DC" />
        <stop offset="0.4" stopColor="#FFC97A" />
        <stop offset="1" stopColor={AMBER_D} />
      </radialGradient>
      <radialGradient id="moonG" cx="0.4" cy="0.4">
        <stop offset="0" stopColor="#FFFBEF" />
        <stop offset="1" stopColor={C.moon} />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Moon: React.FC<{x: number; y: number; r?: number; o?: number; glow?: boolean}> = ({x, y, r = 70, o = 1, glow = true}) => {
  const id = `moonM${Math.round(x)}_${Math.round(y)}_${Math.round(r)}`;
  return (
    <g opacity={o}>
      <mask id={id}>
        <circle cx={x} cy={y} r={r} fill="#fff" />
        <circle cx={x + r * 0.45} cy={y - r * 0.2} r={r * 0.82} fill="#000" />
      </mask>
      {glow && <circle cx={x} cy={y} r={r * 2.4} fill={C.moon} opacity={0.08} filter="url(#blur30)" />}
      <circle cx={x} cy={y} r={r} fill="url(#moonG)" mask={`url(#${id})`} />
    </g>
  );
};

const Dropper: React.FC<{x: number; y: number; sc?: number; rot?: number; o?: number; lift?: number}> = ({x, y, sc = 1, rot = 0, o = 1, lift = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={o}>
    <ellipse cx={0} cy={0} rx={300} ry={320} fill="url(#amberGlow)" />
    <ellipse cx={0} cy={230} rx={150} ry={22} fill="#000" opacity={0.3} filter="url(#blur12)" />
    <g transform={`translate(0 ${-lift})`}>
      <path d="M-34 -250 C -34 -320, 34 -320, 34 -250 L 34 -200 L -34 -200 Z" fill="#2A141E" />
      <rect x={-46} y={-206} width={92} height={40} rx={8} fill="#E8C27A" />
      {lift > 0 && <rect x={-9} y={-166} width={18} height={150} rx={9} fill="rgba(255,240,210,0.5)" />}
    </g>
    <path d="M-130 -160 L 130 -160 C 150 -160, 160 -150, 160 -130 L 160 200 C 160 225, 145 235, 120 235 L -120 235 C -145 235, -160 225, -160 200 L -160 -130 C -160 -150, -150 -160, -130 -160 Z" fill="url(#amberGlass)" />
    <rect x={-128} y={-130} width={24} height={330} rx={12} fill="#FFFFFF" opacity={0.18} />
    <rect x={-110} y={-30} width={220} height={150} rx={14} fill="#FBF3EA" />
    <Moon x={-56} y={22} r={26} glow={false} />
    <text x={30} y={22} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum} letterSpacing={2}>
      RETINOL
    </text>
    <text x={30} y={60} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={18} fill={AMBER_D} letterSpacing={3}>
      NIGHT SERUM
    </text>
  </g>
);

// peeling flakes on the skin plane (lift 0..1, gone 0..1)
const PLANE_FLAKES = Array.from({length: 22}).map((_, i) => ({x: 120 + rand(i * 7 + 1) * 840, y: 1260 + rand(i * 13 + 2) * 560, r: rand(i * 3)}));
const Flakes: React.FC<{s: number; lift: number; gone?: number}> = ({s, lift, gone = 0}) => (
  <g>
    {PLANE_FLAKES.map((f, i) => {
      const k = (f.y - 1200) / 700;
      const sz = 18 + 30 * k;
      const fly = gone * (200 + 300 * f.r);
      const l = lift * (6 + 10 * Math.sin(s * 2 + i)) * k;
      return (
        <g key={i} transform={`translate(${f.x + gone * 80 * (f.r - 0.5)} ${f.y - fly}) rotate(${(f.r - 0.5) * 60 + gone * 120})`} opacity={(0.35 + 0.65 * lift) * (1 - gone)}>
          <ellipse cx={0} cy={sz * 0.25} rx={sz} ry={sz * 0.25} fill="#8E4257" opacity={0.25} />
          <path d={`M${-sz} 0 Q 0 ${-sz * 0.45 - l} ${sz} 0 Q 0 ${sz * 0.2} ${-sz} 0 Z`} fill="#FBE8E4" stroke="#D9A9A9" strokeWidth={1.5} />
        </g>
      );
    })}
  </g>
);

const NightPlane: React.FC<{s: number; lift: number; gone?: number; scan?: number; film?: number; sheen?: number; dropK?: number; dropperO?: number}> = ({s, lift, gone = 0, scan = 0, film = 0, sheen = 0, dropK = 1, dropperO = 1}) => {
  const ph = (s * 0.7) % 1;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#nightSky)" />
      <Bokeh s={s} top={450} bottom={1150} seed={9} color={AMBER} o={0.5} />
      <Moon x={830} y={640} r={64} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={7} fx={{scan, film, filmSheen: sheen}} />
      </g>
      <Flakes s={s} lift={lift} gone={gone} />
      <Dropper x={300} y={1050} sc={0.85} rot={-6} o={dropperO} />
      {dropK > 0 && (
        <g opacity={dropK * dropperO}>
          <path d="M0 -26 C 12 -9, 19 2, 19 12 a 19 19 0 0 1 -38 0 c 0 -10 7 -21 19 -38 Z" fill="url(#serumDrop)" transform={`translate(620 ${880 + ph * 520})`} opacity={1 - clamp((ph - 0.85) / 0.15)} />
          <ellipse cx={620} cy={1420} rx={40 + 140 * ph} ry={10 + 36 * ph} fill="none" stroke={AMBER} strokeWidth={4} opacity={(1 - ph) * 0.8} />
        </g>
      )}
    </g>
  );
};

// =============== A: hook — skin peels after starting retinol ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tPeel = cue('peel');
  const tThin = cue('thinner?');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  const lift = 0.4 + 0.6 * ease(prog(s, tPeel - 0.3, tPeel + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <NightPlane s={s} lift={lift} />
      <Pill x={W / 2} y={1720} k={ease(prog(s, tThin - 0.3, tThin + 0.3))} text="GETTING THINNER?" color={AMBER} size={32} />
    </Svg>
  );
};

// =============== B: the peeling is only the very top ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tTop = cue('top');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const br = ease(prog(s, tTop - 0.3, tTop + 0.3));
  const top = 860;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#nightSky)" />
      <Bokeh s={s} top={450} bottom={850} seed={19} color={AMBER} o={0.5} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={230} seed={4} />
        {Array.from({length: 14}).map((_, i) => {
          const ph = (s * 0.35 + rand(i * 3)) % 1;
          const x = 40 + rand(i * 5) * 1000;
          const y = top - 10 - ph * 260;
          return (
            <g key={i} transform={`translate(${x + Math.sin(ph * 6 + i) * 20} ${y}) rotate(${ph * 140 + i * 25})`} opacity={(1 - ph) * Math.min(1, ph * 5)}>
              <path d="M-26 0 Q 0 -14 26 0 Q 0 6 -26 0 Z" fill="#FBE8E4" stroke="#D9A9A9" strokeWidth={1.5} />
            </g>
          );
        })}
        {/* bracket: top layer only */}
        <g opacity={br}>
          <rect x={20} y={top - 22} width={W - 40} height={46} rx={14} fill="none" stroke={AMBER} strokeWidth={5} strokeDasharray="14 10" />
          <Pill x={W / 2} y={top - 120} k={1} text="TOP LAYER ONLY" color={AMBER} size={30} />
          <rect x={20} y={top + 40} width={W - 40} height={190} rx={16} fill={C.goldHot} opacity={0.12} />
          <Pill x={W / 2} y={top + 140} k={1} text="LIVING LAYER INTACT" color={C.white} size={26} />
        </g>
      </g>
    </Svg>
  );
};

// =============== C: dead-flake stack — turnover + compaction, loose flakes come off ===============
const ROWS = 6;
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tDead = cue('dead');
  const tTurn = cue('turnover');
  const tTight = cue('tighter,');
  const tOff = cue('off.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const build = ease(prog(s, t0, tDead + 0.3));
  const turn = ease(prog(s, tTurn - 0.3, tTurn + 0.8));
  const tight = ease(prog(s, tTight - 0.3, tTight + 0.4));
  const off = ease(prog(s, tOff - 1.0, tOff + 0.15));
  const base = 1380;
  const gap = 70 - 34 * tight;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1050} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={29} o={0.5} color={AMBER} />
      <ellipse cx={W / 2} cy={1150} rx={520} ry={420} fill="url(#amberGlow)" />
      <g opacity={inK}>
        {/* living cells below */}
        <rect x={60} y={base + 20} width={W - 120} height={240} rx={30} fill="#E7B3AE" />
        {Array.from({length: 16}).map((_, i) => (
          <ellipse key={i} cx={130 + (i % 8) * 117} cy={base + 80 + Math.floor(i / 8) * 110} rx={46} ry={38} fill="#F3CFC9" stroke="#C98A8E" strokeWidth={2} />
        ))}
        <Label x={W / 2} y={base + 330} text="LIVING CELLS" size={24} />
        {/* stacked dead flakes */}
        {Array.from({length: ROWS}).map((_, r) =>
          Array.from({length: 5}).map((__, c) => {
            const k = clamp(build * ROWS - r);
            const loose = r >= ROWS - 2 ? 1 : 0;
            const tilt = (1 - tight) * (rand(r * 7 + c) - 0.5) * 14;
            const fly = loose * off * (420 + 300 * rand(r * 5 + c));
            const x = 200 + c * 160 + (r % 2) * 30 + (rand(r * 3 + c) - 0.5) * 20 * (1 - tight) + loose * off * (rand(c * 9 + r) - 0.5) * 300;
            const y = base - 40 - r * gap - fly;
            return (
              <g key={`${r}-${c}`} transform={`translate(${x} ${y + (1 - k) * -80}) rotate(${tilt + loose * off * 90 * (rand(c + r) - 0.5)})`} opacity={k * (1 - loose * off * 0.9)}>
                <rect x={-78} y={-14} width={156} height={28} rx={12} fill="#FBE8E4" stroke="#D9A9A9" strokeWidth={2} />
                <rect x={-60} y={-8} width={100} height={6} rx={3} fill="#FFFFFF" opacity={0.6} />
              </g>
            );
          }),
        )}
        {/* turnover arrows */}
        <g opacity={turn * (1 - off)}>
          {[200, 540, 880].map((x, i) => {
            const ph = (s * 0.8 + i * 0.3) % 1;
            return <path key={i} d={`M${x} ${base + 120 - ph * 120} l -22 30 m 22 -30 l 22 30 m -22 -30 l 0 90`} stroke={AMBER} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.9 * (1 - ph)} />;
          })}
        </g>
        <Label x={W / 2} y={base - 40 - ROWS * 70 - 40} text="OUTER LAYER · DEAD CELLS" size={24} k={build * (1 - tight)} />
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tTurn - 0.3, tTurn + 0.3)) * (1 - tight)} text="FASTER TURNOVER" color={AMBER} size={30} />
      <Pill x={W / 2} y={560} k={tight * (1 - off)} text="PACKED TIGHTER" color={AMBER} size={30} />
      <Pill x={W / 2} y={560} k={off} text="LOOSE FLAKES OFF" color={AMBER} size={30} />
    </Svg>
  );
};

// =============== D: living layer thickens — >500 biopsies (tretinoin), retinol too ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tThick = cue('thicker.');
  const t500 = cue('500');
  const tEd = cue('thickened.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const grow = ease(prog(s, tThick - 0.5, tThick + 0.6)) * 0.6 + ease(prog(s, tEd - 0.3, tEd + 0.6)) * 0.4;
  const epi = 150 + 120 * grow;
  const top = 700;
  const biop = ease(prog(s, t500 - 0.8, t500 + 0.4));
  const count = Math.round(500 * ease(prog(s, t500 - 0.9, t500 + 0.05)));
  return (
    <Svg cam={camZoom(push, W / 2, 1000)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#nightSky)" />
      <Bokeh s={s} top={420} bottom={680} seed={39} color={AMBER} o={0.5} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={8} />
        <rect x={-60} y={top + 20} width={W + 120} height={epi - 10} fill={C.goldHot} opacity={0.1 + 0.12 * grow} />
        <g>
          <line x1={950} y1={top + 14} x2={950} y2={top + epi + 10} stroke={AMBER} strokeWidth={7} />
          <line x1={925} y1={top + 14} x2={975} y2={top + 14} stroke={AMBER} strokeWidth={7} />
          <line x1={925} y1={top + epi + 10} x2={975} y2={top + epi + 10} stroke={AMBER} strokeWidth={7} />
        </g>
        <Label x={56} y={top - 30} text="LIVING LAYER · EPIDERMIS" size={24} anchor="start" />
      </g>
      <g transform={`translate(${W / 2} 1580) scale(${0.85 + 0.15 * biop})`} opacity={biop}>
        <rect x={-330} y={-60} width={660} height={110} rx={55} fill={C.blush} />
        <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={C.plum}>
          {count >= 500 ? '500+' : count} PEOPLE · BIOPSIES
        </text>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tEd - 0.3, tEd + 0.3))} text="EPIDERMIS THICKER" color={AMBER} size={32} />
      <Cite text="Gilchrest 1992 (tretinoin) · Kang et al. 1995 (retinol too)" k={biop} y={1700} />
    </Svg>
  );
};

// =============== E: deeper — rebuild; 36 people, avg 87, 24 weeks ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tReb = cue('rebuild.');
  const t36 = cue('36');
  const t24 = cue('24');
  const tWr = cue('wrinkles');
  const tCol = cue('production.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const study = ease(prog(s, t36 - 0.5, t36 + 0.2));
  const fibers = ease(prog(s, tReb - 0.6, tReb + 0.6)) * (1 - study);
  const weeks = Math.round(24 * ease(prog(s, t24 - 0.9, t24 + 0.05)));
  const smooth = ease(prog(s, tWr - 0.5, tWr + 0.6));
  const col = ease(prog(s, cue('boosted') - 0.3, cue('boosted') + 0.3));
  const arm = (x: number, label: string, active: boolean) => (
    <g>
      <rect x={x - 220} y={720} width={440} height={720} rx={40} fill="rgba(238,221,226,0.08)" stroke={active ? AMBER : 'rgba(238,221,226,0.35)'} strokeWidth={active ? 4 : 2.5} />
      <Label x={x} y={790} text={label} size={26} color={active ? AMBER : C.blush} />
      <SkinMacro cx={x} cy={1060} r={0} shape="rect" w={360} h={460} seed={active ? 11 : 12} />
      {active && <rect x={x - 180} y={830} width={360} height={460} rx={24} fill={C.goldHot} opacity={0.18 * smooth} />}
      {/* fine wrinkles */}
      {Array.from({length: 7}).map((_, i) => {
        const y = 880 + i * 60;
        const fade = active ? 1 - 0.65 * smooth : 1;
        return <path key={i} d={`M${x - 160} ${y} q 80 ${(rand(i) - 0.5) * 30} 160 0 t 160 0`} stroke="#8E4257" strokeWidth={active ? 4 - 2 * smooth : 4} fill="none" opacity={0.55 * fade * (active && i % 2 ? 1 - smooth : 1)} strokeLinecap="round" />;
      })}
      {active && col > 0 && (
        <g opacity={col}>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${x - 170} ${1220 + i * 40} q 40 -24 85 0 t 85 0 t 85 0 t 85 0`} stroke={C.goldHot} strokeWidth={7} fill="none" strokeLinecap="round" />
          ))}
          <Pill x={x} y={1385} k={1} text="+ COLLAGEN" color={C.goldHot} size={24} />
        </g>
      )}
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={49} o={0.5} color={AMBER} />
      {/* dermis rebuild intro */}
      <g opacity={inK * (1 - study)}>
        <rect x={-60} y={700} width={W + 120} height={900} fill="url(#derm)" opacity={0.9} />
        {Array.from({length: 6}).map((_, i) => (
          <Fiber key={i} x0={-40} x1={W + 40} y={800 + i * 120} amp={18} wl={140} phase={i + s * 0.6} w={16} o={i % 2 ? 0.55 : 0.8} />
        ))}
        {Array.from({length: 5}).map((_, i) => {
          const x = 140 + i * 200;
          const y = 860 + (i % 2) * 240 + 60;
          return (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={46} ry={20} fill="#9C4A5E" />
              <circle cx={x} cy={y} r={60} fill={C.goldHot} opacity={0.25 * fibers} filter="url(#blur12)" />
              <path d={`M${x + 40} ${y} q 60 -30 ${120 * fibers} 0`} stroke={C.goldHot} strokeWidth={8} fill="none" strokeLinecap="round" opacity={fibers} />
            </g>
          );
        })}
        <Label x={W / 2} y={1660} text="DERMIS · FIBROBLASTS REBUILD" size={26} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - study)} />
      </g>
      {study > 0 && (
        <g opacity={study}>
          {arm(300, 'RETINOL ARM', true)}
          {arm(780, 'PLAIN LOTION ARM', false)}
          <g transform={`translate(${W / 2} 1530)`} opacity={ease(prog(s, t24 - 0.9, t24 - 0.5))}>
            <rect x={-170} y={-46} width={340} height={84} rx={42} fill={C.blush} />
            <text y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={C.plum}>
              WEEK {weeks}
            </text>
          </g>
        </g>
      )}
      <Pill x={W / 2} y={570} k={ease(prog(s, t36 - 0.3, t36 + 0.3))} text="36 PEOPLE · AVG AGE 87 · ARMS" color={AMBER} size={30} />
      <Cite text="Kafi et al., Arch Dermatol, 2007 · 0.4% retinol on one arm, placebo on the other" k={study} y={1680} />
    </Svg>
  );
};

// =============== F: redness and flaking calm down ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tCalm = cue('calm');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const p = ease(prog(s, t0, cue('adjusts.') + 0.3));
  const red = p < 0.4 ? p / 0.4 : 1 - (p - 0.4) / 0.6;
  const curve = (u: number) => {
    const x = 160 + u * 760;
    const r = u < 0.3 ? u / 0.3 : Math.max(0.12, 1 - (u - 0.3) / 0.7 * 0.9);
    return [x, 1500 - r * 300];
  };
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const u = (i / 60) * p;
    const [x, y] = curve(u);
    d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
  }
  const [hx, hy] = curve(p);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={W / 2} cy={1000} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
      <Bokeh s={s} seed={59} o={0.5} color={AMBER} />
      <g opacity={inK}>
        <SkinMacro cx={W / 2} cy={900} r={260} seed={14} redness={clamp(red)} />
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2;
          const x = W / 2 + Math.cos(a) * 160 * rand(i);
          const y = 900 + Math.sin(a) * 160 * rand(i * 3);
          return <path key={i} d={`M${x - 20} ${y} Q ${x} ${y - 12} ${x + 20} ${y} Q ${x} ${y + 5} ${x - 20} ${y} Z`} fill="#FBE8E4" opacity={clamp(red) * 0.9} />;
        })}
        <line x1={160} y1={1520} x2={940} y2={1520} stroke="rgba(238,221,226,0.4)" strokeWidth={3} />
        <path d={d} stroke={C.uvb} strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={hx} cy={hy} r={14} fill={C.uvb} />
        <Label x={160} y={1580} text="FIRST WEEKS" size={22} anchor="start" />
        <Label x={940} y={1580} text="SKIN ADJUSTS" size={22} anchor="end" k={ease(prog(s, tCalm - 0.3, tCalm + 0.4))} />
        <Label x={160} y={1180} text="IRRITATION" size={22} anchor="start" color={C.uvb} />
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, tCalm - 0.3, tCalm + 0.3))} text="IT CALMS DOWN" color={AMBER} size={32} />
      <Cite text="illustrative · Griffiths & Voorhees, 1993; Kligman, 1992" k={inK} y={1690} />
    </Svg>
  );
};

// =============== G: the fix — start slow ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tPea = cue('pea-sized');
  const tOther = cue('other');
  const tMoist = cue('moisturizer');
  const tSpf = cue('sunscreen');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.32 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const calm = ease(prog(s, tMoist - 0.3, tSpf + 0.8));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#nightSky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={AMBER} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} fx={{film: calm * 0.8, filmSheen: prog(s, tMoist, tMoist + 3)}} />
      </g>
      <Tile x={300} y={700} k={k(tPea)} base={base} label="PEA-SIZED AMOUNT">
        <g>
          <circle r={34} fill="#8FC96A" />
          <circle cx={-10} cy={-10} r={10} fill="#D8F2C2" opacity={0.8} />
        </g>
      </Tile>
      <Tile x={780} y={700} k={k(tOther)} base={base} label="EVERY OTHER NIGHT">
        <g>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${-60 + i * 40} 0)`} opacity={i % 2 ? 0.25 : 1}>
              <Moon x={0} y={0} r={17} glow={false} />
            </g>
          ))}
        </g>
      </Tile>
      <Tile x={300} y={1090} k={k(tMoist)} base={base} label="MOISTURIZER ON TOP">
        <g>
          <rect x={-52} y={-14} width={104} height={58} rx={14} fill="#FFF7EE" />
          <rect x={-56} y={-38} width={112} height={28} rx={10} fill={C.blush} />
        </g>
      </Tile>
      <Tile x={780} y={1090} k={k(tSpf)} base={base} label="SUNSCREEN EVERY MORNING">
        <g>
          <circle cx={-22} cy={-16} r={26} fill={C.goldHot} />
          <rect x={2} y={-30} width={40} height={72} rx={10} fill="#FBF3EA" />
          <text x={22} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={15} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 + 0.2, t0 + 0.7))} text="START SLOW" color={AMBER} size={32} />
      <Cite text="Dermatologist advice: UNC Health, 2026" k={k(tPea)} y={1300} />
    </Svg>
  );
};

// =============== H: loop (night skin + serum) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRen = cue('renews');
  const tGlowi = cue('Glowi');
  const scan = prog(s, tRen - 0.4, tGlowi - 0.1);
  const push = 1 + 0.12 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const ren = ease(prog(s, tRen - 0.5, tRen + 0.5));
  const mesh = ease(prog(s, tRen - 0.2, tRen + 0.6)) * (1 - cardK);
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1200)}>
        <g opacity={fade}>
          <NightPlane s={s} lift={1 - ren} gone={ren} scan={scan} film={ren * 0.8} sheen={prog(s, tRen, tRen + 2)} />
          <ScanMesh k={mesh} scan={scan} top={1180} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
