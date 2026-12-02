import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh, Sun, Beam, wavePath} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinMacro, SkinSection} from './realskin';
import {camZoom, Pill, Label, Cite, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: lemon yellow
const LEMON = '#F6DE5C';
const LEMON_D = '#C9A21E';
const SPOT = '#7A4A36';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="lemonFlesh" cx="0.5" cy="0.5">
        <stop offset="0" stopColor="#FFF8CC" />
        <stop offset="0.7" stopColor="#F8E070" />
        <stop offset="1" stopColor="#EFC93A" />
      </radialGradient>
      <radialGradient id="lemonGlow">
        <stop offset="0" stopColor={LEMON} stopOpacity="0.45" />
        <stop offset="1" stopColor={LEMON} stopOpacity="0" />
      </radialGradient>
      <radialGradient id="juiceG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.5" stopColor="#FFF2A8" />
        <stop offset="1" stopColor={LEMON_D} />
      </radialGradient>
      <radialGradient id="spotDark">
        <stop offset="0" stopColor={SPOT} stopOpacity="0.95" />
        <stop offset="0.65" stopColor={SPOT} stopOpacity="0.55" />
        <stop offset="1" stopColor={SPOT} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="phBar" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#FF5A4E" />
        <stop offset="0.2" stopColor="#FF9A4A" />
        <stop offset="0.35" stopColor={LEMON} />
        <stop offset="0.5" stopColor="#9BD87A" />
        <stop offset="0.7" stopColor="#5BB3DD" />
        <stop offset="1" stopColor="#8A6ADB" />
      </linearGradient>
      <radialGradient id="blisterG" cx="0.38" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="0.5" stopColor="#FBE3DA" stopOpacity="0.7" />
        <stop offset="1" stopColor="#E38C8C" stopOpacity="0.7" />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#lemonGlow)" opacity={0.3} />
    <Bokeh s={s} seed={seed} o={0.5} color={LEMON} />
  </g>
);

// lemon half (cut face toward viewer, slightly tilted)
const LemonHalf: React.FC<{x: number; y: number; sc?: number; rot?: number; squeeze?: number}> = ({x, y, sc = 1, rot = 0, squeeze = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc * (1 + 0.04 * squeeze)} ${sc * (1 - 0.06 * squeeze)})`}>
    <ellipse cx={0} cy={0} rx={240} ry={200} fill="url(#lemonGlow)" />
    <ellipse cx={0} cy={18} rx={150} ry={140} fill="#E2B320" />
    <ellipse cx={0} cy={0} rx={150} ry={140} fill="#F7D842" />
    <ellipse cx={0} cy={0} rx={132} ry={122} fill="#FFF6D6" />
    <ellipse cx={0} cy={0} rx={120} ry={110} fill="url(#lemonFlesh)" />
    {Array.from({length: 10}).map((_, i) => {
      const a = (i / 10) * Math.PI * 2;
      return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 112} y2={Math.sin(a) * 102} stroke="#FFF8DD" strokeWidth={6} />;
    })}
    <circle r={16} fill="#FFF8DD" />
    {Array.from({length: 7}).map((_, i) => (
      <ellipse key={i} cx={-60 + rand(i * 3) * 120} cy={-50 + rand(i * 5) * 100} rx={7} ry={4} fill="#fff" opacity={0.6} />
    ))}
  </g>
);

const Juice: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <path d={`M${x} ${y - r * 1.5} C ${x + r * 0.7} ${y - r * 0.6}, ${x + r} ${y - r * 0.1}, ${x + r} ${y + r * 0.35} a ${r} ${r} 0 0 1 ${-2 * r} 0 c 0 ${-r * 0.45} ${r * 0.3} ${-r * 0.95} ${r} ${-r * 1.85} Z`} fill="url(#juiceG)" opacity={o} />
);

// skin floor with a dark spot + lemon dripping on it
const SpotPlane: React.FC<{s: number; dark: number; drip?: number; scan?: number; lemonO?: number; flush?: number}> = ({s, dark, drip = 1, scan = 0, lemonO = 1, flush = 0}) => {
  const ph = (s * 0.8) % 1;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={250} bottom={1100} seed={5} color={LEMON} o={0.6} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={4} fx={{scan, flush}} />
      </g>
      <ellipse cx={W / 2} cy={1440} rx={170 + 40 * dark} ry={64 + 14 * dark} fill="url(#spotDark)" opacity={0.45 + 0.55 * dark} />
      <ellipse cx={W / 2 + 30} cy={1450} rx={80} ry={30} fill={SPOT} opacity={0.25 + 0.45 * dark} filter="url(#blur4)" />
      <g opacity={lemonO}>
        <LemonHalf x={W / 2 + 60} y={760 + Math.sin(s * 1.2) * 10} sc={1.05} rot={-16} squeeze={0.5 + 0.5 * Math.sin(s * 4)} />
        {drip > 0 && (
          <g opacity={drip}>
            <Juice x={W / 2 + 10} y={900 + ph * 520} r={20} o={1 - clamp((ph - 0.85) / 0.15)} />
            <Juice x={W / 2 + 70} y={900 + ((ph + 0.5) % 1) * 520} r={14} o={1 - clamp((((ph + 0.5) % 1) - 0.85) / 0.15)} />
            <ellipse cx={W / 2} cy={1440} rx={40 + 160 * ph} ry={12 + 46 * ph} fill="none" stroke={LEMON} strokeWidth={4} opacity={(1 - ph) * 0.8} />
          </g>
        )}
      </g>
    </g>
  );
};

// =============== A: hook — lemon juice dripping on a dark spot ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tFade = cue('fade');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <SpotPlane s={s} dark={0.3} />
      <Pill x={W / 2} y={1640} k={ease(prog(s, tFade - 0.2, tFade + 0.3))} text="YOUR DARK SPOT?" color={LEMON} size={32} />
    </Svg>
  );
};

// =============== B: viral kitchen hack -> spot gets darker ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tDark = cue('darker.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const hack = ease(prog(s, t0 - 0.3, t0 + 0.4)) * (1 - ease(prog(s, cue('skin,', 1) - 0.4, cue('skin,', 1))));
  const mac = ease(prog(s, cue('skin,', 1) - 0.4, cue('skin,', 1) + 0.2));
  const dark = ease(prog(s, tDark - 0.3, tDark + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={13} />
      <g opacity={hack}>
        {/* phone with a lemon hack */}
        <rect x={W / 2 - 230} y={640} width={460} height={820} rx={60} fill="#1D0F16" stroke="rgba(238,221,226,0.5)" strokeWidth={5} />
        <rect x={W / 2 - 205} y={680} width={410} height={740} rx={40} fill="#3A2230" />
        <LemonHalf x={W / 2} y={960} sc={0.9} rot={s * 10} />
        <text x={W / 2} y={1210} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={LEMON} letterSpacing={3}>
          LEMON SPOT HACK
        </text>
        {Array.from({length: 8}).map((_, i) => {
          const ph = (s * 0.5 + i / 8) % 1;
          const x = W / 2 + 150 + Math.sin(ph * 6 + i) * 30;
          const y = 1380 - ph * 600;
          return <path key={i} d="M0 8 C -24 -10, -12 -30, 0 -16 C 12 -30, 24 -10, 0 8 Z" fill="#FF6B7A" transform={`translate(${x} ${y}) scale(${1.4 * (1 - ph * 0.5)})`} opacity={1 - ph} />;
        })}
      </g>
      <g opacity={mac}>
        <SkinMacro cx={W / 2} cy={1060} r={340} seed={31} spots={[{x: 0, y: 10, r: 90 + 40 * dark, k: 0.45 + 0.55 * dark}]} />
        <ellipse cx={W / 2} cy={1070} rx={110 + 50 * dark} ry={90 + 40 * dark} fill="url(#spotDark)" opacity={0.3 + 0.6 * dark} />
        {Array.from({length: 5}).map((_, i) => {
          const ph = (s * 0.9 + i * 0.2) % 1;
          return <Juice key={i} x={W / 2 - 120 + i * 60} y={700 + ph * 360} r={14} o={(1 - ph) * (1 - dark * 0.5)} />;
        })}
      </g>
      <Pill x={W / 2} y={560} k={hack} text="VIRAL KITCHEN HACK" color={LEMON} size={30} />
      <Pill x={W / 2} y={1560} k={ease(prog(s, tDark - 0.4, tDark))} text="SPOT GETS DARKER" color={C.plum} fill="rgba(238,221,226,0.95)" size={30} />
    </Svg>
  );
};

// =============== C: pH scale — lemon ~2, skin ~4.7 (330 people) ===============
const phX = (v: number) => 120 + (v / 14) * 840;
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const t2 = cue('2.');
  const t330 = cue('330');
  const t47 = cue('4.7.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const barK = ease(prog(s, t0 - 0.2, t0 + 0.8));
  const lk = ease(prog(s, cue('acid.') - 0.3, cue('acid.') + 0.4));
  const sk = ease(prog(s, t47 - 0.6, t47 + 0.2));
  const val = (4.7 * ease(prog(s, t47 - 0.9, t47 + 0.05))).toFixed(1);
  const people = Math.round(330 * ease(prog(s, t330 - 0.8, t330 + 0.05)));
  const by = 1120;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={23} />
      <g opacity={inK}>
        <Label x={960} y={by + 180} text="pH SCALE" size={28} anchor="end" />
        <text x={960} y={by + 220} textAnchor="end" fontFamily="Poppins" fontWeight={600} fontSize={22} fill={C.blush} opacity={0.75} letterSpacing={2}>
          ← MORE ACIDIC
        </text>
        <rect x={100} y={by - 70} width={880 * barK} height={140} rx={70} fill="url(#phBar)" opacity={0.35} filter="url(#blur30)" />
        <rect x={120} y={by - 40} width={840 * barK} height={80} rx={40} fill="url(#phBar)" />
        {lk > 0 &&
          [0, 1].map((i) => {
            const ph = (s * 0.9 + i * 0.5) % 1;
            return <Juice key={i} x={phX(2)} y={by - 300 + ph * 240} r={14} o={lk * (1 - clamp((ph - 0.8) / 0.2))} />;
          })}
        {Array.from({length: 15}).map((_, i) => (
          <g key={i} opacity={barK}>
            <line x1={phX(i)} y1={by + 50} x2={phX(i)} y2={by + 70} stroke={C.blush} strokeWidth={3} opacity={0.6} />
            <text x={phX(i)} y={by + 104} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={24} fill={C.blush} opacity={0.75}>
              {i}
            </text>
          </g>
        ))}
        {/* lemon marker */}
        <g transform={`translate(${phX(2)} ${by - 40}) scale(${lk * (1 + 0.15 * Math.sin(clamp((s - t2 + 0.3) / 0.6) * Math.PI))})`} opacity={lk}>
          <path d="M0 0 L -22 -40 L 22 -40 Z" fill={LEMON} />
          <LemonHalf x={0} y={-190} sc={0.75} />
          <text y={-350} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={LEMON}>
            ~2
          </text>
        </g>
        {/* skin marker */}
        <g transform={`translate(${phX(4.7)} ${by + 40}) scale(${sk})`} opacity={sk}>
          <path d="M0 0 L -22 130 L 22 130 Z" fill={C.blush} transform="translate(0 0) scale(1 -1) translate(0 -130)" />
          <g transform="translate(0 260)">
            <SkinMacro cx={0} cy={0} r={120} seed={8} />
          </g>
          <text y={450} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.blush}>
            SKIN {val}
          </text>
        </g>
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, t330 - 0.3, t330 + 0.3))} text={`${people} PEOPLE · SKIN pH`} color={LEMON} size={30} />
      {(() => {
        const ck = ease(prog(s, t330 - 0.5, t330 + 0.3));
        const go = ease(prog(s, t47 - 0.5, t47 + 0.6));
        return ck > 0 ? (
          <g opacity={ck * (1 - go * 0.9)}>
            {Array.from({length: 330}).map((_, i) => {
              const x0 = 470 + (i % 22) * 22;
              const y0 = 660 + Math.floor(i / 22) * 22;
              const x = x0 + (phX(4.7) - x0) * go;
              const y = y0 + (by + 300 - y0) * go;
              return <circle key={i} cx={x} cy={y} r={7} fill={C.blush} opacity={clamp(ck * 2 - (i / 330))} />;
            })}
          </g>
        ) : null;
      })()}
      <Cite text="Lambers et al., Int J Cosmet Sci, 2006 · lemon juice pH 2.0–2.6: US FDA, 2007" k={inK} y={1720} />
    </Svg>
  );
};

// =============== D: each step x10 more acidic -> sting & irritate ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const t10 = cue('10');
  const tSting = cue('sting');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const stepK = (i: number) => ease(prog(s, t0 + i * 0.4, t0 + 0.4 + i * 0.4));
  const steps = ease(prog(s, t0 - 0.2, t0 + 0.2)) * (1 - ease(prog(s, tSting - 0.6, tSting - 0.1)));
  const sec = ease(prog(s, tSting - 0.6, tSting));
  const sting = ease(prog(s, tSting - 0.2, tSting + 0.6));
  const top = 1000;
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} />
      {/* staircase: 4.7 -> 3.7 -> 2.7 -> ~2 (log scale) */}
      <g opacity={inK * steps}>
        <ellipse cx={W / 2} cy={1250} rx={520} ry={380} fill="url(#lemonGlow)" opacity={0.6} />
        {[0, 1, 2, 3].map((i) => {
          const k = stepK(i);
          const x = 70 + i * 240;
          const h = [110, 230, 350, 470][i];
          const lem = i === 3;
          return (
            <g key={i} opacity={k}>
              <rect x={x} y={1560 - 560} width={220} height={600} rx={28} fill="rgba(255,255,255,0.06)" stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
              <rect x={x + 30} y={1530 - h * k} width={160} height={h * k} rx={18} fill={lem ? LEMON : i === 0 ? C.blush : '#F2B7A0'} opacity={0.9} />
              <rect x={x + 40} y={1540 - h * k} width={30} height={h * k - 20} rx={12} fill="#fff" opacity={0.25} />
              <text x={x + 110} y={1600} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={lem ? LEMON : C.blush}>
                {['SKIN 4.7', 'pH 3.7', 'pH 2.7', 'LEMON ~2'][i]}
              </text>
              <g transform={`translate(${x + 110} ${1530 - h - 60})`}>
                <rect x={i === 3 ? -115 : -90} y={-40} width={i === 3 ? 230 : 180} height={74} rx={37} fill="rgba(23,10,16,0.75)" stroke={LEMON} strokeWidth={3} />
                <text y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={LEMON}>
                  {['1×', '10×', '100×', '100–500×'][i]}
                </text>
              </g>
              {lem && <LemonHalf x={x + 110} y={1530 - h - 190} sc={0.45} />}
            </g>
          );
        })}
      </g>
      <Pill x={W / 2} y={600} k={ease(prog(s, t10 - 0.3, t10 + 0.3)) * steps} text="EACH STEP = 10× MORE ACID" color={LEMON} size={30} />
      {/* skin surface stinging */}
      {sec > 0 && (
        <g opacity={sec}>
          <SkinSection s={s} top={top} epi={190} seed={12} flush={0.7 * sting} />
          {Array.from({length: 10}).map((_, i) => {
            const ph = (s * 0.7 + rand(i * 3)) % 1;
            const x = 60 + i * 105;
            return <Juice key={i} x={x} y={top - 380 + ph * 360} r={16} o={1 - clamp((ph - 0.85) / 0.15)} />;
          })}
          {Array.from({length: 8}).map((_, i) => {
            const x = 100 + rand(i * 7) * 880;
            const fl = Math.max(0, Math.sin(s * 6 + i * 1.7));
            return (
              <g key={i} transform={`translate(${x} ${top - 10})`} opacity={sting * fl}>
                {[0, 1, 2, 3, 4].map((k) => (
                  <line key={k} x1={0} y1={0} x2={Math.cos((k / 5) * Math.PI + Math.PI) * 40} y2={Math.sin((k / 5) * Math.PI + Math.PI) * 40} stroke={C.uvb} strokeWidth={6} strokeLinecap="round" />
                ))}
              </g>
            );
          })}
          <Pill x={W / 2} y={600} k={sting} text="STING + IRRITATION" color={C.uvb} size={30} />
        </g>
      )}
      <Cite text="pH is a log scale · each unit = 10× acidity (arithmetic, not study data)" k={steps} y={1700} />
    </Svg>
  );
};

// =============== E: the sun — furocoumarins react with UVA ===============
const Furo: React.FC<{x: number; y: number; sc?: number; glow?: number}> = ({x, y, sc = 1, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <circle r={60} fill={C.uva} opacity={0.35 * glow} filter="url(#blur12)" />
    <path d="M-52 0 L -26 -15 L 0 0 L 0 30 L -26 45 L -52 30 Z" fill="none" stroke={glow > 0.5 ? C.uva : LEMON} strokeWidth={5} />
    <path d="M0 0 L 26 -15 L 52 0 L 52 30 L 26 45 L 0 30" fill="none" stroke={glow > 0.5 ? C.uva : LEMON} strokeWidth={5} />
    <path d="M52 0 L 74 -12 L 86 8 L 70 26 L 52 30" fill="none" stroke={glow > 0.5 ? C.uva : LEMON} strokeWidth={5} />
  </g>
);
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tFuro = cue('furocoumarins,');
  const tUva = cue('UVA');
  const push = 1 + 0.06 * ease(prog(s, t0, S(5)));
  const sunK = ease(prog(s, t0 - 0.7, t0 - 0.1));
  const mol = 0.45 + 0.55 * ease(prog(s, tFuro - 0.4, tFuro + 0.4));
  const beam = ease(prog(s, tUva - 0.6, tUva + 0.4));
  const act = ease(prog(s, tUva - 0.1, tUva + 0.6));
  return (
    <Svg cam={camZoom(push, W / 2, 1200)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={300} bottom={1100} seed={43} color={LEMON} o={0.5} />
      <Sun x={W / 2} y={640} s={s} k={sunK} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={6} fx={{flush: 0.4 * act}} />
      </g>
      {[0, 1, 2].map((i) => (
        <Beam key={i} d={wavePath(W / 2 - 80 + i * 80, 760, 260 + i * 280, 1360 + (i % 2) * 120, 18, 70, s * 8 + i, beam)} color={C.uva} o={beam} w={7} />
      ))}
      {Array.from({length: 7}).map((_, i) => {
        const x = 150 + i * 130 + Math.sin(s + i) * 8;
        const y = 1300 + (i % 2) * 140 + rand(i * 3) * 90;
        const k = clamp(mol * 1.5 - rand(i * 5) * 0.5) * ease(prog(s, t0 - 0.6, t0 + 0.1));
        return (
          <g key={i} opacity={k}>
            <Furo x={x} y={y} sc={0.85 * (0.6 + 0.4 * k) * (1 + 0.15 * act * Math.sin(s * 8 + i))} glow={act} />
          </g>
        );
      })}
      <Pill x={W / 2} y={1600} k={ease(prog(s, tFuro - 0.4, tFuro + 0.2)) * (1 - act)} text="FUROCOUMARINS (IN LEMON)" color={LEMON} size={28} />
      <Pill x={W / 2} y={1600} k={act} text="UVA SWITCHES THEM ON" color={C.uva} size={30} />
      <Cite text="Grosu et al., Life (Basel), 2024 · review" k={mol} y={1720} />
    </Svg>
  );
};

// =============== F: burn + blister -> brown marks for months ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tBl = cue('blister');
  const tBrown = cue('brown');
  const tMonths = cue('months.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(6)));
  const inK = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const burn = ease(prog(s, t0, t0 + 1.0));
  const bl = ease(prog(s, tBl - 0.4, tBl + 0.4)) * (1 - ease(prog(s, tBrown - 0.6, tBrown)));
  const br = ease(prog(s, tBrown - 0.5, tBrown + 0.5));
  const mo = Math.round(6 * ease(prog(s, tMonths - 0.8, tMonths + 1.2)));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={53} />
      <g opacity={inK}>
        <SkinMacro cx={W / 2} cy={1040} r={360} seed={41} redness={0.8 * burn * (1 - br * 0.8)} spots={[{x: -70, y: 30, r: 70, k: br}, {x: 60, y: -40, r: 90, k: br}, {x: 90, y: 90, r: 50, k: br * 0.8}]} />
        {/* splash-shaped brown marks */}
        {[
          [-70, 30, 70],
          [60, -40, 90],
          [90, 90, 50],
          [-120, -90, 30],
          [150, 10, 26],
        ].map(([x, y, r], i) => (
          <ellipse key={i} cx={W / 2 + x} cy={1040 + y} rx={r * br} ry={r * 0.8 * br} fill={SPOT} opacity={0.6 * br} filter="url(#blur4)" />
        ))}
        {/* blisters */}
        {[
          [-70, 30, 60],
          [60, -40, 74],
          [90, 90, 42],
        ].map(([x, y, r], i) => (
          <g key={i} opacity={bl}>
            <ellipse cx={W / 2 + x} cy={1040 + y + 16} rx={r * 1.05} ry={r * 0.4} fill="#C84A5A" opacity={0.4} />
            <ellipse cx={W / 2 + x} cy={1040 + y} rx={r * bl} ry={r * 0.8 * bl} fill="url(#blisterG)" stroke="#fff" strokeOpacity={0.6} strokeWidth={2} />
            <ellipse cx={W / 2 + x - r * 0.35} cy={1040 + y - r * 0.3} rx={r * 0.18} ry={r * 0.12} fill="#fff" opacity={0.9 * bl} />
          </g>
        ))}
      </g>
      {/* calendar */}
      <g transform="translate(540 1560)" opacity={ease(prog(s, tMonths - 1.0, tMonths - 0.4))}>
        <rect x={-190} y={-70} width={380} height={140} rx={24} fill="rgba(23,10,16,0.75)" stroke={C.blush} strokeWidth={3} />
        <rect x={-190} y={-70} width={380} height={40} rx={20} fill={C.uvb} opacity={0.8} />
        {[0, 1, 2].map((p2) => (
          <rect key={p2} x={-150 + p2 * 6} y={-24 - p2 * 4} width={300} height={6} rx={3} fill={C.blush} opacity={0.3 + 0.2 * Math.sin(s * 6 + p2)} transform={`rotate(${((s * 120 + p2 * 120) % 360) > 300 ? -6 : 0})`} />
        ))}
        <text y={44} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={44} fill={C.white}>
          MONTHS
        </text>
      </g>
      <Pill x={W / 2} y={560} k={burn * (1 - bl) * (1 - br)} text="SUNBURN-LIKE REACTION" color={C.uvb} size={28} />
      <Pill x={W / 2} y={560} k={bl} text="BLISTERS" color={C.uvb} size={30} />
      <Pill x={W / 2} y={560} k={br} text="BROWN MARKS · MONTHS" color={C.blush} size={30} />
      <Cite text="Cleveland Clinic, 2023 · Grosu et al., 2024" k={inK} y={1720} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSun = cue('sunscreen');
  const tProd = cue('product');
  const tPatch = cue('patch');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const base = 0.55 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  const kit = ease(prog(s, t0 - 0.7, t0 - 0.1));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={LEMON} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} />
      </g>
      {/* lemons back in a bowl */}
      <g transform={`translate(${W / 2} 700) scale(${0.8 + 0.2 * kit})`} opacity={kit}>
        <LemonHalf x={-70} y={-40} sc={0.45} rot={-10} />
        <ellipse cx={60} cy={-50} rx={70} ry={54} fill="#F7D842" />
        <ellipse cx={40} cy={-66} rx={20} ry={10} fill="#fff" opacity={0.5} />
        <path d="M-180 -10 L 180 -10 C 170 90, 90 130, 0 130 C -90 130, -170 90, -180 -10 Z" fill="#EDE3E6" />
        <path d="M-180 -10 L 180 -10" stroke="#fff" strokeWidth={6} />
        <text y={200} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={24} fill={C.blush} letterSpacing={3}>
          KITCHEN ONLY
        </text>
      </g>
      {/* spot on the skin floor fading with care */}
      <ellipse cx={W / 2} cy={1560} rx={180} ry={60} fill="url(#spotDark)" opacity={0.8 - 0.5 * k(tProd)} />
      <Tile x={190} y={1150} k={k(tSun)} base={base} label="DAILY SPF" sc={1.05}>
        <g transform="scale(1.5)">
          <circle cx={-26} cy={-22} r={20} fill={C.goldHot} />
          <rect x={-8} y={-34} width={44} height={80} rx={12} fill="#FBF3EA" />
          <rect x={-8} y={-44} width={44} height={14} rx={5} fill="#E8C27A" />
          <text x={14} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={17} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
      <Tile x={540} y={1150} k={k(tProd)} base={base} label="SPOT SERUM" sc={1.05}>
        <g transform="scale(1.4)">
          <rect x={-24} y={-6} width={48} height={60} rx={12} fill="#E9B76A" />
          <rect x={-14} y={-24} width={28} height={20} rx={4} fill="#2A141E" />
          <ellipse cx={0} cy={-38} rx={14} ry={16} fill="#2A141E" />
          <path d="M0 62 C 6 70, 8 74, 8 78 a 8 8 0 0 1 -16 0 c 0 -4 2 -8 8 -16 Z" fill="#FFE3A8" />
        </g>
      </Tile>
      <Tile x={890} y={1150} k={k(tPatch)} base={base} label="PATCH TEST" sc={1.05}>
        <g transform="scale(1.4)">
          <path d="M-60 30 C -30 10, 30 -10, 60 -30 L 64 -10 C 34 10, -26 30, -56 48 Z" fill="#E9B3AE" />
          <rect x={-14} y={-6} width={30} height={20} rx={6} fill="#FBF3EA" stroke="#C98A8E" strokeWidth={2} transform="rotate(-22)" />
        </g>
      </Tile>
      <Cite text="American Academy of Dermatology (2026 pages): dark spots; testing products" k={k(tSun)} y={1400} />
    </Svg>
  );
};

// =============== H: loop (lemon on the spot) + scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tDark = cue('darker.', 7);
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const dark = 0.3 + 0.7 * ease(prog(s, tDark - 0.5, tDark + 0.4));
  const scan = prog(s, tDark + 0.2, tGlowi - 0.1);
  const lemonO = 1 - ease(prog(s, tDark + 0.1, tDark + 0.8));
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1250)}>
        <g opacity={fade}>
          <SpotPlane s={s} dark={dark} scan={scan} lemonO={lemonO} />
          <ScanMesh k={ease(prog(s, tDark, tDark + 0.6)) * (1 - cardK)} scan={scan} top={1180} />
          <Pill x={W / 2} y={1640} k={ease(prog(s, tDark - 0.3, tDark + 0.3)) * (1 - cardK)} text="DARKER, NOT LIGHTER" color={C.uvb} size={30} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
