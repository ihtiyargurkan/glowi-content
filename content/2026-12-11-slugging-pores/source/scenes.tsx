import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinMacro, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: water blue (moisture escaping); jelly is clear-gold gloss
const WTR = C.water;
const JELLY = '#FFE7B8';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="wGlow">
        <stop offset="0" stopColor={WTR} stopOpacity="0.5" />
        <stop offset="1" stopColor={WTR} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="dropG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.5" stopColor={WTR} />
        <stop offset="1" stopColor={C.waterDeep} />
      </radialGradient>
      <linearGradient id="jellyG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.85" />
        <stop offset="0.35" stopColor={JELLY} stopOpacity="0.55" />
        <stop offset="1" stopColor="#F2C879" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id="jarG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#C9A974" />
        <stop offset="0.3" stopColor="#FFF4DA" />
        <stop offset="0.6" stopColor="#F3DDB0" />
        <stop offset="1" stopColor="#B8955E" />
      </linearGradient>
      <linearGradient id="potG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#5A3D48" />
        <stop offset="0.35" stopColor="#B9A3AD" />
        <stop offset="0.6" stopColor="#8D7380" />
        <stop offset="1" stopColor="#3E2731" />
      </linearGradient>
      <linearGradient id="brickG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBE3E1" />
        <stop offset="1" stopColor="#E2AAB0" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#wGlow)" opacity={0.3} />
    <Bokeh s={s} seed={seed} o={0.5} color={WTR} />
  </g>
);

const CiteB: React.FC<{text: string; k: number}> = ({text, k}) => (
  <g opacity={k}>
    <rect x={W / 2 - text.length * 7.2 - 30} y={1690} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.7)" />
    <text x={W / 2} y={1720} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.9}>
      {text}
    </text>
  </g>
);

const Drop: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <g opacity={o}>
    <path d={`M${x} ${y - r * 1.5} C ${x + r * 0.7} ${y - r * 0.6}, ${x + r} ${y - r * 0.1}, ${x + r} ${y + r * 0.35} a ${r} ${r} 0 0 1 ${-2 * r} 0 c 0 ${-r * 0.45} ${r * 0.3} ${-r * 0.95} ${r} ${-r * 1.85} Z`} fill="url(#dropG)" />
    <circle cx={x - r * 0.35} cy={y} r={r * 0.22} fill="#fff" opacity={0.8} />
  </g>
);

const Snow: React.FC<{s: number; k: number; n?: number; seed?: number; bottom?: number}> = ({s, k, n = 30, seed = 1, bottom = 1150}) => (
  <g opacity={k}>
    {Array.from({length: n}).map((_, i) => {
      const ph = (s * (0.05 + rand(i * 3 + seed) * 0.05) + rand(i * 7 + seed)) % 1;
      const x = rand(i * 11 + seed) * W + Math.sin(s + i) * 20;
      const y = 440 + ph * (bottom - 440);
      const r = 4 + rand(i * 13 + seed) * 7;
      return (
        <g key={i} transform={`translate(${x} ${y}) rotate(${s * 30 + i * 20})`} opacity={0.85 * (1 - ph * 0.5)}>
          {[0, 60, 120].map((a) => (
            <line key={a} x1={-r} y1={0} x2={r} y2={0} stroke="#fff" strokeWidth={2.2} transform={`rotate(${a})`} />
          ))}
        </g>
      );
    })}
  </g>
);

// petroleum-jelly jar (generic, no brand)
const Jar: React.FC<{x: number; y: number; sc?: number; open?: number}> = ({x, y, sc = 1, open = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={120} rx={170} ry={30} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <rect x={-140} y={-60} width={280} height={180} rx={30} fill="url(#jarG)" />
    <rect x={-140} y={-20} width={280} height={84} fill={C.plum} opacity={0.9} />
    <text y={34} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
      PETROLEUM JELLY
    </text>
    <ellipse cx={0} cy={-60} rx={140} ry={34} fill="#F7E7C5" />
    <ellipse cx={0} cy={-62} rx={120} ry={26} fill="url(#jellyG)" />
    <path d="M-60 -70 q 40 -40 70 -6 q 20 -30 40 4" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.85} />
    <g transform={`translate(${210 * open} ${-60 + 90 * open}) rotate(${80 * open})`} opacity={1 - open}>
      <rect x={-150} y={-30} width={300} height={56} rx={20} fill={C.blush} />
      <rect x={-150} y={-30} width={300} height={14} rx={7} fill="#fff" opacity={0.5} />
    </g>
  </g>
);

// glossy jelly film on the perspective skin floor
const Gloss: React.FC<{s: number; k: number; y?: number; rx?: number; ry?: number}> = ({s, k, y = 1420, rx = 420, ry = 170}) => {
  if (k <= 0) return null;
  const sh = (s * 0.35) % 1;
  return (
    <g opacity={k}>
      <ellipse cx={W / 2} cy={y} rx={rx * (0.6 + 0.4 * k)} ry={ry * (0.6 + 0.4 * k)} fill={JELLY} opacity={0.35} />
      <ellipse cx={W / 2} cy={y} rx={rx * (0.6 + 0.4 * k)} ry={ry * (0.6 + 0.4 * k)} fill="none" stroke="#fff" strokeWidth={3} opacity={0.2} filter="url(#blur4)" />
      {[[-0.3, -0.2, 0.3], [0.2, 0.15, 0.22], [-0.05, 0.35, 0.18]].map(([dx, dy, L], i) => (
        <path key={i} d={`M${W / 2 + dx * rx} ${y + dy * ry} q ${L * rx * 0.5} ${-ry * 0.12} ${L * rx} ${-ry * 0.02}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.45 + 0.2 * Math.sin(s * 2 + i)} strokeLinecap="round" />
      ))}
      <clipPath id="glossClip">
        <ellipse cx={W / 2} cy={y} rx={rx} ry={ry} />
      </clipPath>
      <g clipPath="url(#glossClip)">
        <rect x={-300 + sh * 1500} y={y - ry} width={140} height={ry * 2} fill="#fff" opacity={0.6} transform={`skewX(-30)`} filter="url(#blur12)" />
        <path d={`M${W / 2 - rx * 0.6} ${y - ry * 0.4} q ${rx * 0.5} ${-ry * 0.4} ${rx} ${-ry * 0.1}`} stroke="#fff" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
      </g>
    </g>
  );
};

// brick wall = stratum corneum (corneocytes + lipid mortar), on top of living skin
const brickRows = 4;
const BH = 52;
const Wall: React.FC<{s: number; top: number; jelly?: number; seep?: number; damage?: number; wrap?: number; leak?: number; bounce?: number}> = ({s, top, jelly = 0, seep = 0, damage = 0, wrap = 0, leak = 0, bounce = 0}) => {
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < brickRows; r++) {
    for (let c = -1; c < 7; c++) {
      const bw = 170;
      const x = c * (bw + 14) + (r % 2) * 92;
      const y = top + r * (BH + 12);
      const dmg = r < 2 && rand(r * 11 + c * 3) > 0.55 ? damage : 0;
      bricks.push(
        <rect key={`${r}-${c}`} x={x + dmg * 10 * (rand(c) - 0.5)} y={y - dmg * 24} width={bw} height={BH} rx={14} fill="url(#brickG)" stroke="#C98A8E" strokeWidth={2} transform={dmg ? `rotate(${dmg * 10 * (rand(c * 7) - 0.5)} ${x + bw / 2} ${y + BH / 2})` : undefined} />,
      );
    }
  }
  const wallH = brickRows * (BH + 12);
  // water leaving through the mortar gaps
  const gapsX = [80, 266, 450, 636, 820, 1000];
  return (
    <g>
      <rect x={-100} y={top - 8} width={W + 200} height={wallH + 10} fill={C.gold} opacity={0.75} />
      {seep > 0 && <rect x={-100} y={top - 8} width={W + 200} height={wallH * 0.5 * seep} fill={JELLY} opacity={0.75} />}
      {bricks}
      {leak > 0 &&
        gapsX.map((gx, i) =>
          [0, 1].map((m) => {
            const ph = (s * 0.55 + m * 0.5 + rand(i * 3) * 0.5) % 1;
            const free = 1 - bounce;
            const y = top + wallH + 40 - ph * (wallH + 40 + 340 * free);
            const yb = bounce > 0 && y < top - 40 ? top - 40 + (top - 40 - y) * 0.2 : y;
            return <Drop key={`${i}-${m}`} x={gx + Math.sin(ph * 8 + i) * 10} y={bounce > 0.5 ? Math.max(yb, top - 70) : y} r={15} o={leak * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
          }),
        )}
      {jelly > 0 && (
        <g opacity={jelly}>
          <path d={`M-100 ${top - 8} L ${W + 100} ${top - 8} L ${W + 100} ${top - 8 - 70 * jelly} Q ${W / 2} ${top - 8 - 110 * jelly} -100 ${top - 8 - 70 * jelly} Z`} fill="url(#jellyG)" />
          <path d={`M-100 ${top - 8 - 70 * jelly} Q ${W / 2} ${top - 8 - 110 * jelly} ${W + 100} ${top - 8 - 70 * jelly}`} stroke="#fff" strokeWidth={5} fill="none" opacity={0.8} />
          <rect x={-300 + ((s * 0.3) % 1) * 1600} y={top - 120} width={120} height={110} fill="#fff" opacity={0.5} transform="skewX(-30)" filter="url(#blur12)" />
        </g>
      )}
      {wrap > 0 && (
        <g opacity={wrap}>
          <path d={`M-100 ${top - 30} Q ${W / 2} ${top - 60} ${W + 100} ${top - 30} L ${W + 100} ${top - 10} Q ${W / 2} ${top - 40} -100 ${top - 10} Z`} fill="rgba(220,235,255,0.35)" stroke="rgba(255,255,255,0.85)" strokeWidth={4} />
          {Array.from({length: 9}).map((_, i) => (
            <path key={i} d={`M${60 + i * 115} ${top - 50} l 30 20 l -20 14`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.6} />
          ))}
        </g>
      )}
    </g>
  );
};

// skin floor + jar + glossy jelly + pore lens (hook and loop)
const JellyScene: React.FC<{s: number; gloss: number; lens: number; q: number; ok: number; jar?: number; scan?: number}> = ({s, gloss, lens, q, ok, jar = 1, scan = 0}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
    <Bokeh s={s} top={250} bottom={1100} seed={5} color={WTR} o={0.55} />
    <g transform="translate(0 260)">
      <RealPlane s={s} seed={4} fx={{scan}} />
    </g>
    <Gloss s={s} k={gloss} />
    <g opacity={jar}>
      <Jar x={300} y={860 + Math.sin(s * 1.2) * 6} sc={0.95} open={1} />
    </g>
    {lens > 0 && (
      <g transform={`translate(760 840) scale(${0.8 + 0.2 * lens})`} opacity={lens}>
        <circle r={210} fill="#000" opacity={0.25} filter="url(#blur12)" />
        <SkinMacro cx={0} cy={0} r={180} seed={17} />
        <circle r={180} fill="url(#jellyG)" opacity={0.45} />
        <ellipse cx={0} cy={10} rx={34} ry={26} fill="#6E2E3F" opacity={0.9} />
        <path d="M-120 -90 q 60 -50 150 -40" stroke="#fff" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
        <circle r={186} fill="none" stroke="#fff" strokeWidth={10} opacity={0.85} />
        <line x1={130} y1={130} x2={230} y2={230} stroke="#fff" strokeWidth={22} strokeLinecap="round" opacity={0.85} />
        {q > 0 && (
          <text x={0} y={-50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={90} fill={WTR} opacity={q * (1 - ok)}>
            ?
          </text>
        )}
        {ok > 0 && <path d="M-40 -60 l 30 30 l 60 -70" stroke="#9BE0A0" strokeWidth={16} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={ok} />}
      </g>
    )}
  </g>
);

// =============== A: hook ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tPores = cue('pores?');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <JellyScene s={s} gloss={0.5 + 0.5 * ease(prog(s, 0, 1.4))} lens={0.7 + 0.3 * ease(prog(s, 0, 0.8))} q={ease(prog(s, tPores - 0.3, tPores + 0.2))} ok={0} />
      <Pill x={W / 2} y={1290} k={ease(prog(s, tPores - 0.3, tPores + 0.2))} text="CLOGGED PORES?" color={WTR} size={32} />
    </Svg>
  );
};

// =============== B: slugging in winter; "suffocates" = myth ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSuff = cue('suffocates');
  const tMyth = cue('myth.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const wrap = ease(prog(s, tSuff - 0.5, tSuff + 0.3)) * (1 - ease(prog(s, tMyth - 0.2, tMyth + 0.5)));
  const myth = ease(prog(s, tMyth - 0.3, tMyth + 0.3));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <circle cx={820} cy={620} r={90} fill={C.moon} opacity={0.9} />
      <circle cx={820} cy={620} r={190} fill={C.moon} opacity={0.18} filter="url(#blur30)" />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={7} />
      </g>
      <Gloss s={s} k={1} y={1400} rx={560} ry={230} />
      <Snow s={s} k={1} n={36} seed={3} bottom={1500} />
      {/* plastic wrap over the skin */}
      <g opacity={wrap} transform={`translate(0 ${-60 * (1 - wrap)})`}>
        <path d="M-50 1180 Q 540 1110 1130 1180 L 1130 1700 L -50 1700 Z" fill="rgba(220,235,255,0.22)" stroke="rgba(255,255,255,0.8)" strokeWidth={5} />
        {Array.from({length: 12}).map((_, i) => (
          <path key={i} d={`M${40 + i * 90} ${1220 + (i % 3) * 120} l 40 30 l -30 24 l 36 20`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.55} />
        ))}
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - wrap) * (1 - myth)} text="SLUGGING · WINTER" color={WTR} size={32} />
      <Pill x={W / 2} y={560} k={wrap * (1 - myth)} text="SUFFOCATES SKIN?" color={C.blush} size={32} />
      <Pill x={W / 2} y={560} k={myth} text="MOSTLY A MYTH" color={C.plum} fill="rgba(238,221,226,0.95)" size={36} />
    </Svg>
  );
};

// =============== C: brick wall; dry air; water escapes through gaps ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tBrick = cue('brick');
  const tDry = cue('dry', 2);
  const tEsc = cue('escapes');
  const top = 1000;
  const push = 1.0 + 0.07 * ease(prog(s, t0 - 0.3, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const dry = 0.45 + 0.55 * ease(prog(s, tDry - 0.4, tDry + 0.3));
  const leak = ease(prog(s, tEsc - 0.9, tEsc + 0.2));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={23} cy={800} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + brickRows * (BH + 12)} epi={200} seed={12} />
        <Wall s={s} top={top} leak={leak} />
        <Snow s={s} k={dry} n={22} seed={9} bottom={top - 60} />
      </g>
      <Label x={60} y={top + 300} text="OUTER LAYER" size={24} anchor="start" k={ease(prog(s, tBrick - 0.4, tBrick + 0.2))} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tBrick - 0.4, tBrick + 0.2)) * (1 - ease(prog(s, tDry - 0.4, tDry + 0.3)))} text="BRICKS + MORTAR" color={C.gold} size={32} />
      <Pill x={W / 2} y={600} k={ease(prog(s, tDry - 0.4, tDry + 0.3)) * (1 - leak)} text="DRY WINTER AIR" color={WTR} size={32} />
      <Pill x={W / 2} y={600} k={leak} text="WATER ESCAPES" color={WTR} size={34} />
    </Svg>
  );
};

// =============== D: lid on a steaming pot -> jelly lid on the wall ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tLid = cue('lid');
  const tSits = cue('sits');
  const tSlows = cue('slows');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const lid = ease(prog(s, tLid - 0.5, tLid + 0.3));
  const toWall = ease(prog(s, tSits - 0.5, tSits + 0.2));
  const slow = ease(prog(s, tSlows - 0.4, tSlows + 0.6));
  const top = 1000;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} />
      <g opacity={inK * (1 - toWall)}>
        {/* pot */}
        <g transform="translate(540 1250)">
          <ellipse cx={0} cy={250} rx={330} ry={40} fill="#000" opacity={0.3} filter="url(#blur12)" />
          <path d="M-280 -40 L 280 -40 L 250 230 Q 0 270 -250 230 Z" fill="url(#potG)" />
          <rect x={-320} y={-10} width={60} height={22} rx={10} fill="#3E2731" />
          <rect x={260} y={-10} width={60} height={22} rx={10} fill="#3E2731" />
          <ellipse cx={0} cy={-40} rx={280} ry={46} fill="#2A1820" />
          <ellipse cx={0} cy={-34} rx={250} ry={34} fill={WTR} opacity={0.5} />
          {/* steam */}
          {Array.from({length: 7}).map((_, i) => {
            const ph = (s * 0.5 + i / 7) % 1;
            const x = -210 + i * 70 + Math.sin(ph * 6 + i) * 24;
            const yTop = -60 - ph * 520 * (1 - lid * 0.85);
            return <circle key={i} cx={x} cy={yTop} r={30 + ph * 40} fill="#fff" opacity={(1 - ph) * 0.35 * (1 - lid * 0.8)} filter="url(#blur12)" />;
          })}
          {/* lid */}
          <g transform={`translate(0 ${-60 - 380 * (1 - lid)})`} opacity={0.3 + 0.7 * lid}>
            <ellipse cx={0} cy={0} rx={300} ry={50} fill={JELLY} opacity={0.9} />
            <ellipse cx={0} cy={-8} rx={280} ry={36} fill="url(#jellyG)" />
            <path d="M-200 -12 q 120 -30 260 -8" stroke="#fff" strokeWidth={8} fill="none" opacity={0.8} strokeLinecap="round" />
            <rect x={-40} y={-50} width={80} height={30} rx={14} fill="#F2C879" />
          </g>
          {lid > 0.5 && [0, 1, 2, 3].map((i) => <Drop key={i} x={-150 + i * 100} y={-20 + ((s * 0.8 + i * 0.25) % 1) * 30} r={12} o={(lid - 0.5) * 2} />)}
        </g>
      </g>
      <g opacity={toWall}>
        <SkinSection s={s} top={top + brickRows * (BH + 12)} epi={200} seed={12} />
        <Wall s={s} top={top} jelly={toWall} leak={1} bounce={0.3 + 0.7 * slow} />
      </g>
      <Pill x={W / 2} y={600} k={lid * (1 - toWall)} text="A LID, NOT A SEAL" color={C.gold} size={32} />
      <Pill x={W / 2} y={600} k={toWall} text="SLOWS WATER LOSS" color={WTR} size={32} />
    </Svg>
  );
};

// =============== E: the number — more than 98% less water loss ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t98 = cue('98%.');
  const push = 1 + 0.1 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const drop = ease(prog(s, t98 - 1.4, t98 + 0.1));
  const val = Math.round(98 * ease(prog(s, t98 - 1.2, t98 + 0.05)));
  const badge = ease(prog(s, t98 - 0.4, t98 + 0.2));
  const bars = [
    {x: 320, label: 'BARE SKIN', h: 1},
    {x: 760, label: 'PETROLATUM', h: 1 - 0.98 * drop},
  ];
  const by = 1450;
  const bh = 600;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={43} />
      <g opacity={inK}>
        <Label x={W / 2} y={720} text="WATER LOSS THROUGH SKIN" size={26} />
        {bars.map((b, i) => (
          <g key={i}>
            <rect x={b.x - 130} y={by - bh - 30} width={260} height={bh + 60} rx={40} fill="rgba(255,255,255,0.06)" stroke="rgba(238,221,226,0.3)" strokeWidth={2} />
            <rect x={b.x - 90} y={by - bh * b.h} width={180} height={Math.max(8, bh * b.h)} rx={24} fill={WTR} opacity={0.9} />
            <rect x={b.x - 70} y={by - bh * b.h + 10} width={30} height={Math.max(0, bh * b.h - 30)} rx={12} fill="#fff" opacity={0.3} />
            {i === 1 && <rect x={b.x - 110} y={by - bh * b.h - 46} width={220} height={36} rx={18} fill="url(#jellyG)" opacity={drop} />}
            <text x={b.x} y={by + 80} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={2}>
              {b.label}
            </text>
            {[0, 1, 2].map((m) => {
              const ph = (s * 0.6 + m / 3) % 1;
              const k = i === 0 ? 1 : 1 - drop;
              return <Drop key={m} x={b.x - 40 + m * 40} y={by - bh * b.h - 40 - ph * 160} r={13} o={k * (1 - ph)} />;
            })}
          </g>
        ))}
      </g>
      <Pill x={W / 2} y={600} k={badge} text={`>${val}% LESS`} color={C.plum} fill="rgba(238,221,226,0.95)" size={46} />
      <Cite text="Sethi et al., Indian J Dermatol, 2016 · review (petrolatum ≥5%)" k={inK} y={1700} />
    </Svg>
  );
};

// =============== F: not plastic wrap — slips between cells, barrier repairs ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tPl = cue('plastic', 5);
  const tBetween = cue('between');
  const tRep = cue('repaired');
  const top = 1000;
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const wrap = ease(prog(s, tPl - 0.5, tPl + 0.2)) * (1 - ease(prog(s, tPl + 0.8, tPl + 1.4)));
  const x = ease(prog(s, tPl + 0.1, tPl + 0.6)) * (1 - ease(prog(s, tPl + 0.8, tPl + 1.4)));
  const tSl = cue('slipped');
  const seep = ease(prog(s, tSl - 0.3, tBetween + 0.4));
  const rep = ease(prog(s, tRep - 0.6, tRep + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={53} cy={900} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + brickRows * (BH + 12)} epi={200} seed={14} />
        <Wall s={s} top={top} wrap={wrap} seep={seep} damage={1 - rep} jelly={0.6 * seep} leak={0.6 * (1 - rep)} />
        {rep > 0 &&
          Array.from({length: 8}).map((_, i) => {
            const fl = Math.max(0, Math.sin(s * 5 + i * 1.3));
            return <circle key={i} cx={80 + i * 130} cy={top + 30 + (i % 2) * 60} r={10 + 6 * fl} fill={C.goldHot} opacity={rep * fl * (1 - prog(s, tRep + 1.2, tRep + 2))} filter="url(#blur4)" />;
          })}
      </g>
      {x > 0 && (
        <g transform={`translate(${W / 2} 800) scale(1.3)`} opacity={x}>
          <circle r={90} fill="rgba(23,10,16,0.7)" stroke={C.uvb} strokeWidth={6} />
          <path d="M-40 -40 L 40 40 M40 -40 L -40 40" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" />
        </g>
      )}
      <Pill x={W / 2} y={600} k={wrap} text="PLASTIC WRAP?" color={C.blush} size={32} />
      <Pill x={W / 2} y={600} k={seep * (1 - rep)} text="SLIPS BETWEEN THE CELLS" color={C.gold} size={30} />
      <Pill x={W / 2} y={600} k={rep} text="BARRIER STILL REPAIRS" color={C.plum} fill="rgba(238,221,226,0.95)" size={32} />
      <CiteB text="Ghadially et al., J Am Acad Dermatol, 1992" k={inK} />
    </Svg>
  );
};

// =============== G: acne — little evidence; oily / acne-prone may not need it ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tAcne = cue('acne.');
  const tOily = cue('oily');
  const top = 1020;
  const epi = 200;
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const acne = ease(prog(s, tAcne - 0.5, tAcne + 0.2));
  const oily = ease(prog(s, tOily - 0.4, tOily + 0.4));
  const fx = 540;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={63} cy={800} />
      <g opacity={inK}>
        <SkinSection s={s} top={top} epi={epi} seed={21} follicles={[fx]} />
        {/* jelly film on the surface, pore opening stays clear */}
        <path d={`M-60 ${top - 4} L ${fx - 70} ${top - 4} L ${fx - 70} ${top - 50} Q ${fx - 320} ${top - 80} -60 ${top - 50} Z`} fill="url(#jellyG)" />
        <path d={`M${fx + 70} ${top - 4} L ${W + 60} ${top - 4} L ${W + 60} ${top - 50} Q ${fx + 320} ${top - 80} ${fx + 70} ${top - 50} Z`} fill="url(#jellyG)" />
        <path d={`M-60 ${top - 50} Q ${fx - 320} ${top - 80} ${fx - 70} ${top - 50}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
        <path d={`M${fx + 70} ${top - 50} Q ${fx + 320} ${top - 80} ${W + 60} ${top - 50}`} stroke="#fff" strokeWidth={4} fill="none" opacity={0.8} />
        {/* open pore ring */}
        <circle cx={fx} cy={top - 10} r={90 + 6 * Math.sin(s * 3)} fill="none" stroke="#9BE0A0" strokeWidth={5} opacity={acne * (1 - oily)} strokeDasharray="14 10" />
        {/* oil glands glowing, sebum rising */}
        <g opacity={oily}>
          <circle cx={fx + 80} cy={top + epi + 136} r={110} fill={C.oil} opacity={0.35} filter="url(#blur30)" />
          {Array.from({length: 6}).map((_, i) => {
            const ph = (s * 0.5 + i / 6) % 1;
            return <circle key={i} cx={fx + Math.sin(ph * 7 + i) * 10} cy={top + epi + 120 - ph * (epi + 140)} r={11 * (1 - ph * 0.4)} fill="url(#globule)" opacity={1 - ph * 0.6} />;
          })}
        </g>
      </g>
      <Label x={fx + 120} y={top + epi + 260} text="OIL GLAND" size={24} anchor="start" k={oily} color={C.oil} />
      <Pill x={W / 2} y={600} k={ease(prog(s, t0 - 0.2, t0 + 0.4)) * (1 - acne)} text="2024 EVIDENCE REVIEW" color={C.blush} size={30} />
      <Pill x={W / 2} y={600} k={acne * (1 - oily)} text="LITTLE EVIDENCE IT CAUSES ACNE" color="#9BE0A0" size={28} />
      <Pill x={W / 2} y={600} k={oily} text="OILY OR ACNE-PRONE? MAYBE SKIP IT" color={C.oil} size={26} />
      <CiteB text="Kamrani et al., J Am Acad Dermatol, 2024 · Cleveland Clinic, 2024" k={inK} />
    </Svg>
  );
};

// =============== H: the fix ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tCl = cue('cleanse');
  const tMo = cue('moisturize,');
  const tTh = cue('thin');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const base = 0.55 * ease(prog(s, t0 - 0.7, t0 - 0.1));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={WTR} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} />
      </g>
      <Gloss s={s} k={k(tTh)} y={1560} rx={260} ry={80} />
      <Jar x={W / 2} y={760} sc={0.75} open={1} />
      <Tile x={190} y={1180} k={k(tCl)} base={base} label="CLEANSE" sc={1.05}>
        <g>
          {[[-30, 10, 34], [20, -20, 28], [34, 26, 22], [-8, -40, 18]].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill="rgba(255,255,255,0.25)" stroke="#fff" strokeWidth={3} />
              <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.2} fill="#fff" />
            </g>
          ))}
        </g>
      </Tile>
      <Tile x={540} y={1180} k={k(tMo)} base={base} label="MOISTURIZE" sc={1.05}>
        <g transform="scale(1.3)">
          <rect x={-42} y={-10} width={84} height={56} rx={14} fill={C.blush} />
          <rect x={-46} y={-34} width={92} height={28} rx={10} fill={WTR} />
          <path d="M-20 18 q 20 -14 40 0" stroke={C.plum} strokeWidth={4} fill="none" />
        </g>
      </Tile>
      <Tile x={890} y={1180} k={k(tTh)} base={base} label="THIN LAYER" sc={1.05}>
        <g>
          <ellipse cx={0} cy={30} rx={70} ry={18} fill="url(#jellyG)" stroke="#fff" strokeWidth={2} />
          <path d="M-14 -70 C -30 -20, -20 20, 0 26 C 20 20, 30 -20, 14 -70 Z" fill="#E9B3AE" />
          <ellipse cx={0} cy={18} rx={16} ry={8} fill={JELLY} />
        </g>
      </Tile>
      <Label x={W / 2} y={1450} text="THIN LAYER ON DRY SPOTS" size={34} color={JELLY} k={k(tTh)} />
    </Svg>
  );
};

// =============== I: loop + scan + Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tLid = cue('lid', 8);
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const scan = prog(s, tLid, tGlowi - 0.1);
  const ok = ease(prog(s, t0 - 0.2, t0 + 0.5));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1100)}>
        <g opacity={fade}>
          <JellyScene s={s} gloss={1} lens={1} q={0} ok={ok} scan={scan} />
          <ScanMesh k={ease(prog(s, tLid, tLid + 0.6)) * (1 - cardK)} scan={scan} top={1180} />
          <Pill x={W / 2} y={1290} k={ok * (1 - cardK)} text="A LID, NOT PLASTIC WRAP" color={C.gold} size={30} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), S(8), end];
