import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, Tile, EndCard} from './common';

// topic accent: icy lilac ("cold girl" winter makeup); gold stays the brand light
const LILAC = '#C7B2FF';
const LILAC_HOT = '#EEE6FF';
const BLUSH_PINK = '#F07C98';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="lilacGlow">
        <stop offset="0" stopColor={LILAC} stopOpacity="0.55" />
        <stop offset="1" stopColor={LILAC} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="blushTint">
        <stop offset="0" stopColor={BLUSH_PINK} stopOpacity="0.75" />
        <stop offset="0.6" stopColor={BLUSH_PINK} stopOpacity="0.35" />
        <stop offset="1" stopColor={BLUSH_PINK} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="pimpleG" cx="0.42" cy="0.35">
        <stop offset="0" stopColor="#FFE9E4" />
        <stop offset="0.35" stopColor="#F08A8E" />
        <stop offset="1" stopColor="#C2404F" />
      </radialGradient>
      <radialGradient id="redHalo">
        <stop offset="0" stopColor="#E8435A" stopOpacity="0.6" />
        <stop offset="1" stopColor="#E8435A" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="handleG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#3A2230" />
        <stop offset="0.5" stopColor="#6A3A4A" />
        <stop offset="1" stopColor="#2E1A25" />
      </linearGradient>
      <linearGradient id="ferruleG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#C9A05A" />
        <stop offset="0.5" stopColor="#FFE3A8" />
        <stop offset="1" stopColor="#B58A45" />
      </linearGradient>
      <linearGradient id="bristleG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7C4CF" />
        <stop offset="1" stopColor="#FBE9EC" />
      </linearGradient>
      <linearGradient id="glassG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="rgba(238,221,226,0.22)" />
        <stop offset="0.5" stopColor="rgba(238,221,226,0.38)" />
        <stop offset="1" stopColor="rgba(238,221,226,0.18)" />
      </linearGradient>
      <linearGradient id="foundG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#E9BFA8" />
        <stop offset="1" stopColor="#C98F78" />
      </linearGradient>
      <radialGradient id="oilBead" cx="0.38" cy="0.32">
        <stop offset="0" stopColor="#FFF1C2" />
        <stop offset="0.5" stopColor="#F2C46A" />
        <stop offset="1" stopColor="#C98A2E" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.2}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#lilacGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={LILAC_HOT} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1700}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.72)" />
      <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.92}>
        {text}
      </text>
    </g>
  ) : null;

// ---------- makeup props ----------
const Brush: React.FC<{x: number; y: number; rot: number; sc?: number; dirty?: number}> = ({x, y, rot, sc = 1, dirty = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
    <rect x={-22} y={40} width={44} height={330} rx={22} fill="url(#handleG)" />
    <rect x={-14} y={60} width={8} height={280} rx={4} fill="#fff" opacity={0.15} />
    <path d="M-34 -10 L 34 -10 L 26 52 L -26 52 Z" fill="url(#ferruleG)" />
    <path d="M-34 -10 C -70 -60, -60 -150, 0 -170 C 60 -150, 70 -60, 34 -10 Z" fill="url(#bristleG)" />
    <path d="M-34 -10 C -70 -60, -60 -150, 0 -170 C 60 -150, 70 -60, 34 -10 Z" fill={BLUSH_PINK} opacity={0.35} />
    {dirty > 0 && <path d="M-50 -60 C -60 -120, -30 -160, 0 -166 C 30 -160, 60 -120, 50 -60 Z" fill="#7A6058" opacity={0.6 * dirty} />}
    {Array.from({length: 7}).map((_, i) => (
      <path key={i} d={`M${-24 + i * 8} -14 Q ${-30 + i * 10} -90 ${-12 + i * 4} -150`} stroke="#E8A9B7" strokeWidth={2} fill="none" opacity={0.6} />
    ))}
  </g>
);

const Bottle: React.FC<{x: number; y: number; sc?: number; level?: number; beads?: number; s?: number; hiBead?: number}> = ({x, y, sc = 1, level = 0.7, beads = 0, s = 0, hiBead = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <rect x={-90} y={-150} width={180} height={300} rx={34} fill="url(#glassG)" stroke="rgba(255,255,255,0.75)" strokeWidth={4} />
    <clipPath id={`btl${Math.round(x)}${Math.round(y)}`}>
      <rect x={-86} y={-146} width={172} height={292} rx={30} />
    </clipPath>
    <g clipPath={`url(#btl${Math.round(x)}${Math.round(y)})`}>
      <rect x={-90} y={150 - 300 * level} width={180} height={300} fill="url(#foundG)" opacity={0.92 * (1 - 0.6 * beads)} />
      {beads > 0 &&
        Array.from({length: 26}).map((_, i) => {
          const bx = -70 + rand(i * 3) * 140 + Math.sin(s * 1.5 + i) * 5;
          const by = 130 - rand(i * 7) * 260 * level + Math.cos(s * 1.2 + i) * 5;
          const cols = [LILAC, '#F3D6D6', '#FFE3A8', '#D98C9A', '#EEDDE2', '#B9E4F2'];
          return <circle key={i} cx={bx} cy={by} r={12 + rand(i) * 8} fill={i === 7 ? 'url(#oilBead)' : cols[i % cols.length]} opacity={beads * (i === 7 ? 1 : 0.85)} stroke={i === 7 && hiBead > 0 ? '#fff' : 'none'} strokeWidth={4 * hiBead} />;
        })}
    </g>
    <rect x={-60} y={-200} width={120} height={56} rx={12} fill={C.roseDeep} />
    <rect x={-40} y={-250} width={80} height={56} rx={10} fill={C.plum} stroke="rgba(255,255,255,0.3)" strokeWidth={2} />
    <rect x={-74} y={-130} width={16} height={240} rx={8} fill="#fff" opacity={0.25} />
  </g>
);

const Lipstick: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <rect x={-46} y={0} width={92} height={150} rx={12} fill="url(#handleG)" />
    <rect x={-40} y={-30} width={80} height={34} rx={6} fill="url(#ferruleG)" />
    <path d="M-30 -30 L -30 -110 L 30 -150 L 30 -30 Z" fill="#B23A5A" />
    <path d="M-20 -40 L -20 -104" stroke="#fff" strokeWidth={6} opacity={0.3} strokeLinecap="round" />
  </g>
);

const Compact: React.FC<{x: number; y: number; sc?: number}> = ({x, y, sc = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={-70} rx={110} ry={46} fill="url(#ferruleG)" opacity={0.9} />
    <ellipse cx={0} cy={-70} rx={92} ry={36} fill="#E6D9E8" opacity={0.6} />
    <ellipse cx={0} cy={20} rx={110} ry={46} fill="url(#ferruleG)" />
    <ellipse cx={0} cy={14} rx={92} ry={34} fill="#EFC0B8" />
    <ellipse cx={-26} cy={6} rx={30} ry={10} fill="#fff" opacity={0.35} />
  </g>
);

const CottonPad: React.FC<{x: number; y: number; sc?: number; tint?: number}> = ({x, y, sc = 1, tint = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <circle r={90} fill="#FBF6F2" stroke="#E9DCD8" strokeWidth={4} />
    {Array.from({length: 14}).map((_, i) => (
      <circle key={i} cx={(rand(i * 3) - 0.5) * 130} cy={(rand(i * 5) - 0.5) * 130} r={6} fill="#EFE4E0" opacity={0.7} />
    ))}
    {tint > 0 && <ellipse cx={10} cy={14} rx={50} ry={36} fill={BLUSH_PINK} opacity={0.45 * tint} filter="url(#blur4)" />}
  </g>
);

const Moon: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 60, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 3} fill={C.moon} opacity={0.12} filter="url(#blur30)" />
    <mask id={`mm${Math.round(x)}${Math.round(y)}`}>
      <circle cx={x} cy={y} r={r} fill="#fff" />
      <circle cx={x + r * 0.45} cy={y - r * 0.3} r={r * 0.9} fill="#000" />
    </mask>
    <circle cx={x} cy={y} r={r} fill={C.moon} mask={`url(#mm${Math.round(x)}${Math.round(y)})`} />
  </g>
);

// big round skin lens with blush tint, optional pimple and makeup film
const LY = 1080;
const LR = 400;
const Lens: React.FC<{s: number; tint: number; pimple?: number; film?: number; scan?: number; rim?: string}> = ({s, tint, pimple = 0, film = 0, scan = 0, rim}) => (
  <g>
    <circle cx={W / 2} cy={LY} r={LR + 60} fill={C.goldHot} opacity={0.1} filter="url(#blur30)" />
    <SkinMacro cx={W / 2} cy={LY} r={LR} seed={4} rim={rim} />
    <clipPath id="lensClip">
      <circle cx={W / 2} cy={LY} r={LR} />
    </clipPath>
    <g clipPath="url(#lensClip)">
      <ellipse cx={W / 2 + 40} cy={LY + 40} rx={300 * (0.4 + 0.6 * tint)} ry={190 * (0.4 + 0.6 * tint)} fill="url(#blushTint)" opacity={tint} />
      {film > 0 && <rect x={W / 2 - LR} y={LY - LR} width={LR * 2} height={LR * 2} fill="#E3B49C" opacity={0.6 * film} />}
      {film > 0 && <ellipse cx={W / 2 - 120} cy={LY - 150} rx={220} ry={70} fill="#FFF3EA" opacity={0.35 * film} filter="url(#blur12)" />}
      {film > 0 &&
        Array.from({length: 30}).map((_, i) => (
          <circle key={i} cx={W / 2 - LR + rand(i * 3) * LR * 2} cy={LY - LR + rand(i * 5) * LR * 2} r={3 + rand(i) * 4} fill="#FFF4EC" opacity={0.5 * film} />
        ))}
      {pimple > 0.01 && (
        <g opacity={pimple}>
          <circle cx={W / 2 + 80} cy={LY + 70} r={110} fill="url(#redHalo)" />
          <ellipse cx={W / 2 + 80} cy={LY + 66} rx={44 * easeOut(pimple)} ry={38 * easeOut(pimple)} fill="url(#pimpleG)" />
          <ellipse cx={W / 2 + 66} cy={LY + 52} rx={12} ry={8} fill="#fff" opacity={0.7} />
        </g>
      )}
      {scan > 0 && scan < 1 && (
        <g>
          <rect x={W / 2 - LR} y={LY - LR + 2 * LR * scan - 3} width={LR * 2} height={6} fill={C.blush} opacity={0.9} />
          <rect x={W / 2 - LR} y={LY - LR + 2 * LR * scan - 50} width={LR * 2} height={100} fill={C.blush} opacity={0.22} filter="url(#blur12)" />
        </g>
      )}
    </g>
  </g>
);

const PowderPuffs: React.FC<{s: number; k: number; x: number; y: number}> = ({s, k, x, y}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {Array.from({length: 28}).map((_, i) => {
        const ph = (s * 0.6 + rand(i * 3)) % 1;
        const a = rand(i * 7) * Math.PI * 2;
        const r = 30 + ph * 180;
        return <circle key={i} cx={x + Math.cos(a) * r} cy={y + Math.sin(a) * r * 0.7 - ph * 40} r={3 + rand(i) * 5} fill={i % 3 ? '#FBD3DC' : LILAC_HOT} opacity={(1 - ph) * 0.9} />;
      })}
    </g>
  ) : null;

// =============== A: hook — blush brush on skin, a spot appears ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tBreak = cue('break');
  const push = 1 + 0.07 * ease(prog(s, 0, S(1)));
  const sweep = prog(s, 0, tBreak + 0.2);
  const tint = 0.25 + 0.75 * ease(sweep);
  const pim = ease(prog(s, tBreak - 0.2, tBreak + 0.5));
  const bx = 300 + 480 * ease(sweep) + 20 * Math.sin(s * 3);
  const by = 1000 + 120 * Math.sin(sweep * Math.PI);
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={5} cy={LY} glow={0.25} />
      <Lens s={s} tint={tint} pimple={pim} />
      <PowderPuffs s={s} k={1 - 0.6 * pim} x={bx} y={by - 60} />
      <Brush x={bx} y={by - 40} rot={-35 + 20 * sweep} sc={1.1} />
      <Pill x={W / 2} y={1590} k={pim} text="MAKEUP TO BLAME?" color={C.plum} fill={LILAC} size={34} />
    </Svg>
  );
};

// =============== B: first suspect — some products can — rarely the whole story ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tBlame = cue('blame');
  const tCan = cue('can');
  const tRarely = cue('rarely');
  const push = 1.04 - 0.04 * ease(prog(s, t0 - 0.2, S(2)));
  const line = (i: number) => ease(prog(s, t0 - 0.3 + i * 0.15, t0 + 0.3 + i * 0.15));
  const spot = ease(prog(s, tBlame - 0.3, tBlame + 0.3));
  const can = ease(prog(s, tCan - 0.3, tCan + 0.3));
  const rare = ease(prog(s, tRarely - 0.2, tRarely + 0.4));
  const xs = [210, 430, 650, 870];
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={21} glow={0.12} />
      {/* height lines like a suspect lineup */}
      <g opacity={0.5 * line(0)}>
        {Array.from({length: 7}).map((_, i) => (
          <g key={i}>
            <line x1={70} y1={640 + i * 110} x2={1010} y2={640 + i * 110} stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
            <text x={60} y={650 + i * 110} textAnchor="end" fontFamily="Poppins" fontWeight={600} fontSize={20} fill="rgba(238,221,226,0.5)">
              {7 - i}
            </text>
          </g>
        ))}
      </g>
      {/* red suspect spotlight */}
      {xs.map((x, i) => (
        <path key={i} d={`M${x - 70} 520 L ${x + 70} 520 L ${x + 120} 1360 L ${x - 120} 1360 Z`} fill={i === 0 ? C.uvb : C.goldHot} opacity={(i === 0 ? 0.08 + 0.12 * can : 0.06) * spot} />
      ))}
      <g opacity={line(0)}>
        <Bottle x={xs[0]} y={1120} sc={0.8} s={s} />
      </g>
      <g opacity={line(1) * (1 - 0.35 * can)}>
        <Compact x={xs[1]} y={1180} sc={0.85} />
      </g>
      <g opacity={line(2) * (1 - 0.35 * can)}>
        <Lipstick x={xs[2]} y={1160} sc={1.1} />
      </g>
      <g opacity={line(3) * (1 - 0.35 * can)}>
        <Brush x={xs[3]} y={1000} rot={0} sc={0.75} />
      </g>
      <Pill x={xs[0] + 10} y={820} k={can} text="SOME CAN" color={C.uvb} size={28} />
      <Pill x={W / 2} y={1500} k={rare} text="RARELY THE WHOLE STORY" color={C.plum} fill={LILAC} size={38} />
    </Svg>
  );
};

// =============== C: early tests — raw heavy oil clogs a pore ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tRaw = cue('raw');
  const tOils = cue('animal');
  const tClog = cue('clogged');
  const push = 1.07 - 0.07 * ease(prog(s, t0 - 0.3, t0 + 1.4));
  const tube = ease(prog(s, t0 - 0.2, tRaw + 0.3));
  const pour = ease(prog(s, tOils - 0.5, tOils + 0.4));
  const plug = ease(prog(s, tClog - 0.4, tClog + 0.6));
  const top = 1000;
  const fx = 540;
  const y0 = surfY(fx, top);
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={top + 260} fill="url(#sky)" />
      <Bokeh s={s} top={420} bottom={top} seed={31} color={LILAC_HOT} o={0.5} />
      <SkinSection s={s} top={top} epi={210} seed={9} follicles={[fx]} />
      {/* test tube with thick golden raw oil */}
      <g transform={`translate(${640} ${620}) rotate(${40 * pour})`} opacity={tube}>
        <rect x={-46} y={-180} width={92} height={260} rx={46} fill="rgba(238,221,226,0.18)" stroke="rgba(255,255,255,0.8)" strokeWidth={4} />
        <rect x={-40} y={-40} width={80} height={114} rx={38} fill="url(#oilBead)" />
        <rect x={-30} y={-170} width={12} height={220} rx={6} fill="#fff" opacity={0.3} />
      </g>
      <g opacity={tube}>
        <rect x={140} y={540} width={300} height={56} rx={28} fill="rgba(23,10,16,0.72)" stroke={C.oil} strokeWidth={2.5} />
        <Label x={290} y={578} text="RAW INGREDIENT" size={24} color={C.goldHot} k={1} />
      </g>
      {/* heavy oil stream down into the pore */}
      {pour > 0.01 && (
        <g opacity={pour}>
          <path d={`M600 690 C 580 780, ${fx + 10} ${y0 - 120}, ${fx} ${y0 + 10}`} stroke={C.oil} strokeWidth={26 * pour} fill="none" strokeLinecap="round" />
          <path d={`M600 690 C 580 780, ${fx + 10} ${y0 - 120}, ${fx} ${y0 + 10}`} stroke="#FFF1C2" strokeWidth={6 * pour} fill="none" opacity={0.7} strokeLinecap="round" />
          <ellipse cx={fx} cy={y0 + 6} rx={90 * pour} ry={20 * pour} fill="url(#oilBead)" opacity={0.85} />
        </g>
      )}
      {/* plug forming in the follicle opening */}
      {plug > 0.01 && (
        <g opacity={plug}>
          <path d={`M${fx - 44} ${y0 + 4} C ${fx - 30} ${y0 + 50}, ${fx - 24} ${y0 + 120 * plug}, ${fx - 20} ${y0 + 170 * plug} L ${fx + 20} ${y0 + 170 * plug} C ${fx + 24} ${y0 + 120 * plug}, ${fx + 30} ${y0 + 50}, ${fx + 44} ${y0 + 4} Z`} fill="#F4E4C8" stroke="#C9A16A" strokeWidth={3} />
          <ellipse cx={fx} cy={y0 + 6} rx={40} ry={14} fill="#F8EEDD" />
          <circle cx={fx} cy={y0 + 60} r={120 * plug} fill="#E8435A" opacity={0.18} filter="url(#blur30)" />
          <rect x={fx + 90} y={y0 + 70} width={250} height={56} rx={28} fill="rgba(23,10,16,0.72)" stroke={C.uvb} strokeWidth={2.5} />
          <Label x={fx + 215} y={y0 + 108} text="PORE CLOGGED" size={24} color={C.uvb} k={1} />
        </g>
      )}
      <Pill x={W / 2} y={1590} k={tube * (1 - 0.0)} text="EARLY ANIMAL TESTS · RAW INGREDIENTS" color={C.blush} size={28} />
      <CiteB text="Draelos & DiNardo, J Am Acad Dermatol, 2006" k={tube} y={1700} />
    </Svg>
  );
};

// =============== D: a finished product is a mix — 2006 human test ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tMix = cue('mix');
  const t2006 = cue('2006');
  const tDidnt = cue('didnt');
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const beads = ease(prog(s, tMix - 0.6, tMix + 0.4));
  const hi = ease(prog(s, cue('pore-clogging') - 0.3, cue('pore-clogging') + 0.3));
  const human = ease(prog(s, t2006 - 0.3, t2006 + 0.5));
  const clear = ease(prog(s, tDidnt - 0.3, tDidnt + 0.5));
  const bShift = human;
  const hiShift = 0;
  const top = 1220;
  const fx = 540;
  const y0 = surfY(fx, top);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={41} glow={0.2} cy={900} />
      {true && (
        <g opacity={0.55 + 0.45 * human}>
          <SkinSection s={s} top={top} epi={200} seed={11} follicles={[fx]} />
          <rect x={-200} y={top + 560} width={W + 400} height={600} fill={C.plumDeep} opacity={0.0} />
        </g>
      )}
      {/* thin even film of the finished product on the skin */}
      {human > 0.3 && (
        <path d={Array.from({length: 61}).map((_, i) => { const x = -60 + i * 20; return `${i ? 'L' : 'M'}${x} ${(surfY(x, top) - 8).toFixed(1)}`; }).join(' ')} stroke="#E9BFA8" strokeWidth={12} fill="none" opacity={0.85 * human} />
      )}
      {clear > 0.01 && (
        <g opacity={clear}>
          <circle cx={fx} cy={y0 + 60} r={110} fill={LILAC} opacity={0.18} filter="url(#blur30)" />
          <g transform={`translate(${fx + 210} ${y0 - 90})`}>
            <circle r={44} fill={LILAC} />
            <path d="M-20 0 L -6 16 L 22 -16" stroke={C.plum} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <rect x={fx - 400} y={y0 - 124} width={320} height={56} rx={28} fill="rgba(23,10,16,0.72)" stroke={LILAC} strokeWidth={2.5} />
          <Label x={fx - 240} y={y0 - 86} text="PORE STAYS CLEAR" size={24} color={LILAC} k={1} />
        </g>
      )}
      <g opacity={inK}>
        <Bottle x={W / 2} y={820 - 60 * bShift} sc={1.15 - 0.25 * bShift} level={0.8} beads={beads} s={s} hiBead={hi} />
      </g>
      {hi > 0.01 && (
        <g opacity={hi * (1 - 0.0 * bShift)}>
          <rect x={690} y={760 - 60 * bShift} width={320} height={100} rx={26} fill="rgba(23,10,16,0.78)" stroke={C.oil} strokeWidth={2.5} />
          <Label x={850} y={802 - 60 * bShift} text="PORE-CLOGGING" size={26} color={C.goldHot} k={1} />
          <Label x={850} y={838 - 60 * bShift} text="INGREDIENT" size={26} color={C.goldHot} k={1} />
        </g>
      )}
      <Pill x={W / 2} y={540} k={beads * (1 - human)} text="A MIX" color={C.plum} fill={LILAC} size={34} />
      <Pill x={W / 2} y={540} k={human} text="2006 · ON HUMAN SKIN" color={C.plum} fill={LILAC} size={26} />
      <CiteB text="Draelos & DiNardo, J Am Acad Dermatol, 2006" k={inK} y={1700} />
    </Svg>
  );
};

// =============== E: the trial — 50 women, half taught makeup, equal improvement ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t50 = cue('50');
  const tHalf = cue('Half');
  const tWeeks = cue('weeks', 4);
  const tMuch = cue('much');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const dots = ease(prog(s, t0 - 0.2, t0 + 0.4));
  const split = ease(prog(s, tHalf - 0.3, tHalf + 0.6));
  const wk = ease(prog(s, tWeeks - 0.4, tMuch + 0.3));
  const eq = ease(prog(s, tMuch - 0.2, tMuch + 0.4));
  const count = Math.round(50 * easeOut(prog(s, t0 - 0.2, t50 - 0.1)));
  const meter = 0.82 - 0.42 * wk;
  const card = (x: number, title: string, icon: boolean) => (
    <g transform={`translate(${x} 1000)`} opacity={split}>
      <rect x={-225} y={-330} width={450} height={720} rx={44} fill="rgba(238,221,226,0.07)" stroke={eq > 0.5 ? LILAC : 'rgba(238,221,226,0.35)'} strokeWidth={eq > 0.5 ? 4 : 2.5} />
      <Label x={0} y={-270} text={title} size={26} color={C.white} k={1} />
      {icon && <Lipstick x={150} y={-190} sc={0.38} />}
      {/* acne meter */}
      <Label x={0} y={210} text="ACNE" size={22} color={C.blush} k={0.8} />
      <rect x={-50} y={230} width={100} height={130} rx={18} fill="rgba(255,255,255,0.08)" />
      <rect x={-160} y={250} width={320} height={34} rx={17} fill="rgba(255,255,255,0.12)" />
      <rect x={-160} y={250} width={320 * meter} height={34} rx={17} fill={C.uvb} opacity={0.85} />
      <text x={0} y={384} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white} opacity={0.85 * wk}>
        illustrative
      </text>
      <text x={0} y={340} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush}>
        {wk < 0.05 ? 'WEEK 0' : `WEEK ${Math.min(4, Math.round(4 * wk))}`}
      </text>
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1000)}>
      <Bg s={s} seed={51} glow={0.16} />
      <Pill x={W / 2} y={560} k={dots} text={`${count} WOMEN · ON ACNE TREATMENT`} color={C.plum} fill={LILAC} size={34} />
      {card(300, 'TAUGHT MAKEUP', true)}
      {card(780, 'NO MAKEUP ADVICE', false)}
      {/* 50 dots, flying into two groups of 25 */}
      {Array.from({length: 50}).map((_, i) => {
        const k = ease(prog(s, t0 - 0.2 + i * 0.02, t0 + 0.2 + i * 0.02));
        const gx0 = 190 + (i % 10) * 78;
        const gy0 = 800 + Math.floor(i / 10) * 78;
        const left = i % 2 === 0;
        const j = Math.floor(i / 2);
        const gx1 = (left ? 300 : 780) - 152 + (j % 5) * 76;
        const gy1 = 800 + Math.floor(j / 5) * 70;
        const x = gx0 + (gx1 - gx0) * split;
        const y = gy0 + (gy1 - gy0) * split;
        return (
          <g key={i} opacity={k}>
            <circle cx={x} cy={y - 14} r={13} fill={left && split > 0.5 ? LILAC : C.blush} />
            <path d={`M${x - 20} ${y + 22} Q ${x} ${y - 6} ${x + 20} ${y + 22} Z`} fill={left && split > 0.5 ? LILAC : C.blush} />
          </g>
        );
      })}
      <Pill x={W / 2} y={1460} k={eq} text="IMPROVED ABOUT AS MUCH" color={C.plum} fill={LILAC} size={36} />
      <CiteB text="Matsuoka et al., J Dermatol, 2006 · 50 women · 4 weeks" k={dots} y={1700} />
    </Svg>
  );
};

// =============== F: look at the habits — overnight, dirty brushes, one product ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tHab = cue('habits');
  const tLeft = cue('left', 5);
  const tDirty = cue('Dirty');
  const tOne = cue('One', 5);
  const push = 1.04 - 0.04 * ease(prog(s, t0 - 0.2, S(6)));
  const glass = ease(prog(s, tHab - 0.4, tHab + 0.3)) * (1 - ease(prog(s, tLeft - 0.4, tLeft)));
  const night = ease(prog(s, tLeft - 0.3, tLeft + 0.4));
  const dirty = ease(prog(s, tDirty - 0.4, tDirty + 0.2));
  const one = ease(prog(s, tOne - 0.4, tOne + 0.2));
  const pulse = 0.5 + 0.5 * Math.sin(s * 6);
  return (
    <Svg cam={camZoom(push, W / 2, LY)}>
      <Bg s={s} seed={61} glow={0.14} cy={LY} />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.night} opacity={0.35 * night} />
      <Moon x={850} y={580} r={58} o={night} />
      <Lens s={s} tint={0.7} pimple={0.85} film={night} rim={night > 0.5 ? 'rgba(238,230,255,0.7)' : undefined} />
      <g transform={`translate(${380 + 300 * glass} ${980 + 60 * Math.sin(glass * 4)})`} opacity={glass}>
        <circle r={110} fill="rgba(238,230,255,0.12)" stroke={LILAC_HOT} strokeWidth={14} />
        <path d="M78 78 L 160 160" stroke={LILAC_HOT} strokeWidth={26} strokeLinecap="round" />
      </g>
      <g opacity={dirty} transform={`translate(${190 - (1 - dirty) * 80} 1260)`}>
        <circle r={150} fill="#8A6E62" opacity={0.18} filter="url(#blur30)" />
        <Brush x={0} y={40} rot={-20} sc={0.85} dirty={1} />
        {Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={-60 + rand(i * 5) * 100 - 30} cy={-150 + rand(i * 9) * 120} r={4 + rand(i) * 6} fill="#6E5448" opacity={0.85} />
        ))}
      </g>
      <g opacity={one} transform={`translate(${890 + (1 - one) * 80} 1330)`}>
        <circle r={150 + 20 * pulse} fill={C.uvb} opacity={0.2 * one} filter="url(#blur30)" />
        <Bottle x={0} y={0} sc={0.75} s={s} />
        <circle cx={70} cy={-170} r={36 + 4 * pulse} fill={C.uvb} />
        <text x={70} y={-154} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={46} fill="#fff">
          !
        </text>
      </g>
      <Pill x={W / 2} y={1590} k={glass} text="LOOK AT THE HABITS" color={C.plum} fill={LILAC} size={34} />
      <Pill x={W / 2} y={1590} k={night * (1 - dirty)} text="LEFT ON OVERNIGHT" color={C.plum} fill={LILAC} size={34} />
      <Pill x={W / 2} y={1590} k={dirty * (1 - one)} text="DIRTY BRUSHES" color={C.plum} fill={LILAC} size={34} />
      <Pill x={W / 2} y={1590} k={one} text="ONE PRODUCT YOUR SKIN DISLIKES" color={C.plum} fill={LILAC} size={30} />
      <CiteB text="American Academy of Dermatology: acne and makeup" k={night} y={1710} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const ts = [cue('gently'), cue('weekly'), cue('drop')];
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const kk = (i: number) => ease(prog(s, ts[i] - 0.4, ts[i] + 0.2));
  const base = 0.55 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={71} glow={0.18} cy={980} />
      <Moon x={880} y={540} r={46} o={0.9} />
      <g transform="translate(0 560)">
        <SkinMacro cx={W / 2} cy={1150} r={0} shape="rect" w={W + 200} h={560} seed={8} rim="rgba(0,0,0,0)" />
      </g>
      <rect x={-200} y={1380} width={W + 400} height={140} fill={C.plumDeep} opacity={0.6} filter="url(#blur30)" />
      <Tile x={290} y={740} k={kk(0)} base={base} label="OFF EVERY NIGHT" sc={1.12}>
        <g>
          <CottonPad x={-10} y={10} sc={0.6} tint={1} />
          <Moon x={46} y={-46} r={26} />
        </g>
      </Tile>
      <Tile x={790} y={740} k={kk(1)} base={base} label="WASH BRUSHES WEEKLY" sc={1.12}>
        <g>
          <Brush x={-6} y={30} rot={25} sc={0.4} />
          {Array.from({length: 6}).map((_, i) => {
            const ph = (s * 0.7 + i / 6) % 1;
            return <circle key={i} cx={30 + Math.sin(i * 2) * 30} cy={20 - ph * 90} r={8 + 6 * rand(i)} fill="none" stroke={LILAC_HOT} strokeWidth={3} opacity={1 - ph} />;
          })}
        </g>
      </Tile>
      <Tile x={540} y={1150} k={kk(2)} base={base} label="DROP THE CULPRIT" sc={1.12}>
        <g>
          <Bottle x={0} y={14} sc={0.3} />
          <path d="M-56 -56 L 56 56" stroke={C.uvb} strokeWidth={12} strokeLinecap="round" />
        </g>
      </Tile>
      <CiteB text="American Academy of Dermatology: acne and makeup" k={kk(0)} y={1700} />
    </Svg>
  );
};

// =============== H: loop — the blush isn't the villain; off by bedtime; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tVil = cue('villain');
  const tBed = cue('bedtime');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const sweep = prog(s, t0 - 0.2, tVil + 0.3);
  const brushK = 1 - ease(prog(s, tVil + 0.2, tVil + 0.7));
  const wipe = ease(prog(s, tBed - 0.9, tBed + 0.4));
  const tint = (0.3 + 0.7 * ease(sweep)) * (1 - wipe);
  const night = ease(prog(s, tBed - 0.6, tBed + 0.3));
  const scan = prog(s, tBed + 0.1, tGlowi - 0.1);
  const bx = 300 + 480 * ease(sweep);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, LY)}>
        <Bg s={s} seed={5} cy={LY} glow={0.25} />
        <Moon x={860} y={590} r={56} o={night} />
        <Lens s={s} tint={tint} scan={scan} rim={night > 0.5 ? 'rgba(238,230,255,0.85)' : undefined} />
        <g opacity={brushK}>
          <PowderPuffs s={s} k={brushK} x={bx} y={1000} />
          <Brush x={bx} y={1020} rot={-35 + 20 * sweep} sc={1.1} />
        </g>
        {wipe > 0.01 && wipe < 0.99 && <CottonPad x={300 + 480 * wipe} y={1080 + 60 * Math.sin(wipe * Math.PI)} sc={1.3} tint={wipe} />}
        <Pill x={W / 2} y={1590} k={ease(prog(s, tVil - 0.3, tVil + 0.2)) * (1 - night)} text="NOT THE VILLAIN" color={C.plum} fill={LILAC} size={34} />
        <Pill x={W / 2} y={1590} k={night * (1 - cardK)} text="OFF BY BEDTIME" color={C.plum} fill={LILAC} size={34} />
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
