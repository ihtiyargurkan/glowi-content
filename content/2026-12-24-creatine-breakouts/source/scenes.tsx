import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {SkinSection, RealPlane} from './realskin';
import {camZoom, Pill, Label, Tile, ScanMesh, EndCard} from './common';

// topic accent: aqua (creatine / hormone messengers); gold light stays the brand light
const AQUA = '#7FE3D2';
const AQUA_HOT = '#D8FFF7';
const HZ = 900;

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="aquaGlow">
        <stop offset="0" stopColor={AQUA} stopOpacity="0.55" />
        <stop offset="1" stopColor={AQUA} stopOpacity="0" />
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
      <linearGradient id="metalG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#F7EEF1" />
        <stop offset="1" stopColor="#BFA7B1" />
      </linearGradient>
      <linearGradient id="shakerG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="rgba(238,221,226,0.18)" />
        <stop offset="0.5" stopColor="rgba(238,221,226,0.32)" />
        <stop offset="1" stopColor="rgba(238,221,226,0.14)" />
      </linearGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number; glow?: number}> = ({s, seed, cy = 1050, glow = 0.2}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#aquaGlow)" opacity={glow} />
    <Bokeh s={s} seed={seed} o={0.5} color={AQUA_HOT} />
  </g>
);

const CiteB: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 1640}) =>
  k > 0.01 ? (
    <g opacity={k}>
      <rect x={W / 2 - text.length * 7.2 - 30} y={y - 30} width={text.length * 14.4 + 60} height={44} rx={22} fill="rgba(23,10,16,0.72)" />
      <text x={W / 2} y={y} textAnchor="middle" fontFamily="Poppins" fontWeight={500} fontSize={24} fill={C.blush} opacity={0.92}>
        {text}
      </text>
    </g>
  ) : null;

// perspective mapping of the skin floor (same as realskin RealPlane)
const planeXY = (u: number, z: number) => {
  const y = HZ + (H - HZ) * Math.pow(z, 1.5);
  const spread = W * (0.5 + 2.6 * Math.pow(z, 1.5));
  return {x: W / 2 + (u - 0.5) * spread, y};
};

// inflamed bumps on the skin floor
const PIMPLES = [
  [0.4, 0.42, 1],
  [0.6, 0.55, 1.1],
  [0.47, 0.72, 1.35],
  [0.7, 0.82, 1.4],
  [0.3, 0.62, 1.15],
  [0.55, 0.36, 0.8],
];
const Pimples: React.FC<{k: number; fade?: number}> = ({k, fade = 0}) => (
  <g>
    {PIMPLES.map(([u, z, sc], i) => {
      const g = easeOut(clamp(k * 1.6 - i * 0.12)) * (1 - fade);
      if (g <= 0.01) return null;
      const {x, y} = planeXY(u, z);
      const r = (16 + 40 * Math.pow(z, 1.6)) * sc;
      return (
        <g key={i} opacity={g}>
          <ellipse cx={x} cy={y} rx={r * 3.2} ry={r * 1.5} fill="url(#redHalo)" />
          <ellipse cx={x} cy={y - r * 0.25 * g} rx={r * 1.15 * g} ry={r * 0.75 * g} fill="url(#pimpleG)" />
          <ellipse cx={x - r * 0.3} cy={y - r * 0.55 * g} rx={r * 0.3 * g} ry={r * 0.16 * g} fill="#FFF" opacity={0.7} />
        </g>
      );
    })}
  </g>
);

// creatine scoop tipping white powder
const Scoop: React.FC<{x: number; y: number; s: number; tilt: number; pour: number; sc?: number}> = ({x, y, s, tilt, pour, sc = 1}) => (
  <g>
    {pour > 0.01 &&
      Array.from({length: 46}).map((_, i) => {
        const ph = (s * 0.7 + rand(i * 3)) % 1;
        const px = x + 70 * sc + (rand(i * 7) - 0.5) * 60 * sc * (0.4 + ph) + Math.sin(ph * 6 + i) * 6;
        const py = y + 30 * sc + ph * 620;
        return <circle key={i} cx={px} cy={py} r={(2.5 + rand(i) * 4.5) * sc} fill="#FFFFFF" opacity={pour * (0.9 - 0.7 * ph)} />;
      })}
    {pour > 0.01 && <ellipse cx={x + 70 * sc} cy={y + 360} rx={40 * sc} ry={240} fill="#FFFFFF" opacity={0.08 * pour} filter="url(#blur12)" />}
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${sc})`}>
      <circle r={170} fill={C.goldHot} opacity={0.18} filter="url(#blur30)" />
      <rect x={-250} y={-16} width={190} height={30} rx={15} fill="url(#metalG)" />
      <path d="M-70 -40 L 70 -40 Q 74 70 0 74 Q -74 70 -70 -40 Z" fill="url(#metalG)" stroke="#fff" strokeWidth={3} />
      <path d="M-58 -30 Q 0 -10 58 -30" stroke="#A88E99" strokeWidth={4} fill="none" opacity={0.6} />
      <path d="M-68 -38 Q -40 -92 4 -86 Q 48 -94 68 -38 Z" fill="#FFFFFF" />
      <path d="M-40 -60 Q -10 -82 24 -76" stroke="#E9E1F0" strokeWidth={6} fill="none" opacity={0.8} />
      {Array.from({length: 10}).map((_, i) => (
        <circle key={i} cx={-50 + rand(i * 5) * 100} cy={-46 - rand(i * 9) * 34} r={2 + rand(i) * 2.5} fill={AQUA_HOT} opacity={0.6 + 0.4 * Math.sin(s * 4 + i)} />
      ))}
    </g>
  </g>
);

// T-shirt (jersey / gym clothes)
const Shirt: React.FC<{x: number; y: number; sc?: number; fill: string; stroke?: string; num?: string; o?: number}> = ({x, y, sc = 1, fill, stroke = 'rgba(255,255,255,0.5)', num, o = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`} opacity={o}>
    <path d="M-50 -70 L -20 -80 Q 0 -64 20 -80 L 50 -70 L 84 -36 L 60 -12 L 46 -26 L 46 72 L -46 72 L -46 -26 L -60 -12 L -84 -36 Z" fill={fill} stroke={stroke} strokeWidth={4} strokeLinejoin="round" />
    {num && (
      <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={56} fill={C.plumDeep}>
        {num}
      </text>
    )}
  </g>
);

// =============== A: hook — new scoop, new breakouts ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tBreak = cue('breaking');
  const push = 1 + 0.07 * ease(prog(s, 0, S(1)));
  const pim = ease(prog(s, cue('now') - 0.1, tBreak + 0.6));
  const day = 1 + Math.floor(5.99 * clamp(prog(s, 0, tBreak + 0.4)));
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={HZ} seed={5} color={AQUA_HOT} o={0.6} />
      <RealPlane s={s} seed={3} fx={{flush: 0.35 * pim}} />
      <Pimples k={pim} />
      <Scoop x={470 + 10 * Math.sin(s * 1.4)} y={640} s={s} tilt={-8 + 30 * ease(prog(s, 0, 0.8))} pour={ease(prog(s, 0, 0.5))} sc={1.15} />
      <Pill x={W / 2} y={1580} k={1} text={`DAY ${day} ON CREATINE`} color={C.plum} fill={AQUA} size={34} />
    </Svg>
  );
};

// =============== B: the internet blames a hormone spike — evidence thin ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSpike = cue('spike');
  const tThin = cue('thin');
  const push = 1.04 - 0.04 * ease(prog(s, t0 - 0.2, S(2)));
  const feed = ease(prog(s, t0 - 0.3, t0 + 0.5));
  const spike = ease(prog(s, tSpike - 0.5, tSpike + 0.3));
  const stamp = ease(prog(s, tThin - 0.15, tThin + 0.25));
  const deflate = ease(prog(s, tThin, tThin + 0.9));
  const h = 520 * spike * (1 - 0.8 * deflate);
  const cx = W / 2;
  const base = 1300;
  let d = '';
  for (let i = 0; i <= 60; i++) {
    const x = 150 + i * 13;
    const u = (x - cx) / 120;
    const yy = base - h * Math.exp(-u * u) - 10 * Math.sin(i * 0.9 + s * 2) * (1 - spike);
    d += (i ? 'L' : 'M') + x + ' ' + yy.toFixed(1);
  }
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={21} glow={0.12} />
      <g opacity={feed} transform={`translate(0 ${(1 - feed) * 60})`}>
        <rect x={110} y={560} width={860} height={940} rx={56} fill="rgba(238,221,226,0.07)" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
        <circle cx={190} cy={640} r={34} fill={C.roseDeep} />
        <rect x={244} y={616} width={260} height={20} rx={10} fill="rgba(238,221,226,0.5)" />
        <rect x={244} y={648} width={170} height={16} rx={8} fill="rgba(238,221,226,0.3)" />
        <Label x={W / 2} y={770} text="“CREATINE SPIKES YOUR HORMONES”" size={30} color={C.white} k={1} />
        <line x1={150} y1={base} x2={930} y2={base} stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
        <path d={d} stroke={C.uvb} strokeWidth={30} fill="none" opacity={0.25} filter="url(#blur12)" />
        <path d={d} stroke={C.uvb} strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        {spike > 0.2 && (
          <g transform={`translate(${cx + 40} ${base - h - 40})`} opacity={spike * (1 - deflate)}>
            <path d="M0 0 L 0 -70 M -26 -44 L 0 -72 L 26 -44" stroke={C.uvb} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        )}
        {Array.from({length: 9}).map((_, i) => {
          const ph = (s * 0.5 + rand(i * 3)) % 1;
          const x = 760 + rand(i * 5) * 160;
          const y = 1440 - ph * 380;
          return (
            <path
              key={i}
              d={`M${x} ${y + 12} C ${x - 22} ${y - 4} ${x - 14} ${y - 22} ${x} ${y - 12} C ${x + 14} ${y - 22} ${x + 22} ${y - 4} ${x} ${y + 12} Z`}
              fill={C.uvb}
              opacity={feed * (1 - ph) * (1 - 0.7 * stamp)}
            />
          );
        })}
      </g>
      {stamp > 0 && (
        <g transform={`translate(${W / 2} 1060) rotate(-12) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
          <rect x={-260} y={-84} width={520} height={168} rx={24} fill="rgba(23,10,16,0.6)" stroke={AQUA} strokeWidth={10} />
          <text x={0} y={-14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={AQUA} letterSpacing={6}>
            EVIDENCE
          </text>
          <text x={0} y={54} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={66} fill={AQUA} letterSpacing={8}>
            THIN
          </text>
        </g>
      )}
    </Svg>
  );
};

// =============== C: one small study — 20 rugby players, 3 weeks ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tOne = cue('one', 2);
  const t20 = cue('20');
  const tWeeks = cue('weeks', 2);
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.2, S(3)));
  const paper = ease(prog(s, t0 - 0.3, tOne + 0.3));
  const shrink = ease(prog(s, t20 - 0.6, t20 + 0.2));
  const cal = prog(s, tWeeks - 0.6, tWeeks + 1.2);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={31} glow={0.18} />
      <g transform={`translate(${W / 2 + 300 * shrink} ${960 - 380 * shrink}) scale(${1 - 0.55 * shrink}) rotate(${-4 + 4 * shrink})`} opacity={paper}>
        <rect x={-190} y={-250} width={380} height={500} rx={22} fill="#F6EDEF" />
        <rect x={-150} y={-200} width={300} height={22} rx={11} fill={C.roseDeep} />
        {Array.from({length: 9}).map((_, j) => (
          <rect key={j} x={-150} y={-150 + j * 40} width={j % 3 === 2 ? 170 : 300} height={14} rx={7} fill="#C9AEB6" />
        ))}
        <Label x={0} y={226} text="2009 · SMALL STUDY" size={24} color={C.plum} k={1} />
      </g>
      {Array.from({length: 20}).map((_, i) => {
        const k = ease(prog(s, t20 - 0.3 + i * 0.04, t20 + 0.2 + i * 0.04));
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 190 + col * 175;
        const y = 820 + row * 175;
        return <Shirt key={i} x={x} y={y + (1 - k) * 40} sc={0.85} fill={i % 2 ? C.blush : '#F3D6D6'} num={`${i + 1}`} o={k} />;
      })}
      <g opacity={ease(prog(s, tWeeks - 0.7, tWeeks - 0.2))}>
        {Array.from({length: 21}).map((_, i) => {
          const on = cal * 21 > i;
          const x = 140 + i * 38.5;
          return <rect key={i} x={x} y={1525} width={30} height={46} rx={8} fill={on ? AQUA : 'rgba(238,221,226,0.18)'} />;
        })}
        <Label x={W / 2} y={1495} text="3 WEEKS ON CREATINE" size={34} color={AQUA_HOT} k={1} />
      </g>
      <CiteB text="van der Merwe et al., Clin J Sport Med, 2009 · 20 rugby players" k={shrink} y={1700} />
    </Svg>
  );
};

// =============== D: DHT pushes the oil gland, +56% ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tDHT = cue('DHT');
  const tGl = cue('glands');
  const t56 = cue('56%');
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, t0 + 1.4));
  const mol = ease(prog(s, tDHT - 0.3, tDHT + 0.5));
  const gl = ease(prog(s, tGl - 0.3, tGl + 0.5));
  const n = Math.round(56 * easeOut(prog(s, t56 - 1.0, t56)));
  const pillK = ease(prog(s, t56 - 1.1, t56 - 0.7));
  const early = ease(prog(s, t0 - 0.2, t0 + 0.4));
  const top = 780;
  const fx = 470;
  const gx = fx + 80;
  const gy = top + 230 + 140;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={top + 260} fill="url(#sky)" />
      <Bokeh s={s} top={420} bottom={top} seed={41} color={AQUA_HOT} o={0.5} />
      <SkinSection s={s} top={top} epi={230} seed={7} follicles={[fx]} />
      <circle cx={gx} cy={gy} r={150 + 20 * gl * Math.sin(s * 9)} fill={C.oil} opacity={0.12 + 0.35 * gl} filter="url(#blur30)" />
      {gl > 0 &&
        Array.from({length: 10}).map((_, i) => {
          const ph = (s * (0.5 + 0.6 * gl) + i / 10) % 1;
          return <circle key={i} cx={fx + 6 + Math.sin(ph * 8 + i) * 6} cy={gy - 40 - ph * 300} r={11 * (1 - ph * 0.5)} fill={C.oil} opacity={gl * (1 - ph)} />;
        })}
      {mol > 0 &&
        Array.from({length: 14}).map((_, i) => {
          const ph = (s * 0.45 + rand(i * 5)) % 1;
          const x0 = 120 + rand(i * 3) * 860;
          const y0 = top + 230 + 330;
          const x = x0 + (gx - x0) * ph;
          const y = y0 + (gy - y0) * ph;
          return (
            <g key={i} opacity={mol * (0.4 + 0.6 * (1 - ph))} transform={`translate(${x} ${y}) rotate(${s * 40 + i * 30})`}>
              <circle r={30} fill={AQUA} opacity={0.3} filter="url(#blur4)" />
              <polygon points={Array.from({length: 6}).map((__, j) => `${Math.cos((j * Math.PI) / 3) * 16},${Math.sin((j * Math.PI) / 3) * 16}`).join(' ')} fill={AQUA} stroke="#fff" strokeWidth={2} />
            </g>
          );
        })}
      <g opacity={mol}>
        <rect x={720} y={top + 600} width={250} height={56} rx={28} fill="rgba(23,10,16,0.72)" stroke={AQUA} strokeWidth={2.5} />
        <Label x={845} y={top + 638} text="DHT" size={28} color={AQUA} k={1} />
      </g>
      <g opacity={gl}>
        <rect x={gx + 140} y={gy - 26} width={240} height={52} rx={26} fill="rgba(23,10,16,0.72)" />
        <Label x={gx + 260} y={gy + 9} text="OIL GLAND" size={24} color={C.goldHot} k={1} />
      </g>
      <Pill x={W / 2} y={600} k={Math.max(early * (1 - pillK), 0)} text="DHT · A HORMONE" color={AQUA} size={40} w={420} />
      <Pill x={W / 2} y={600} k={pillK} text={`+${n}% DHT`} sub="7-DAY LOADING · STILL IN NORMAL RANGE" color={C.plum} fill={AQUA} size={50} w={420} />
      <CiteB text={pillK > 0.5 ? 'van der Merwe 2009 · normal range: Antonio et al., 2021' : 'DHT & oil glands: Ju et al., Clin Dermatol, 2017'} k={Math.max(gl, pillK)} y={1690} />
    </Svg>
  );
};

// =============== E: never repeated — 10 of 12 no change — zero creatine/acne studies ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tReview = cue('review');
  const t10 = cue('10');
  const tCould = cue('couldnt');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const ghost = ease(prog(s, t0 - 0.2, t0 + 0.6)) * (1 - ease(prog(s, tReview - 0.5, tReview)));
  const grid = ease(prog(s, tReview - 0.3, tReview + 0.4)) * (1 - ease(prog(s, tCould - 0.4, tCould + 0.2)));
  const judge = ease(prog(s, t10 - 0.2, t10 + 1.0));
  const zero = ease(prog(s, tCould - 0.1, tCould + 0.6));
  const glass = prog(s, tCould, tCould + 2.2);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={51} glow={0.16} />
      <g opacity={ghost}>
        <g transform="translate(300 980)">
          <rect x={-150} y={-200} width={300} height={400} rx={20} fill="#F6EDEF" />
          {Array.from({length: 7}).map((_, j) => (
            <rect key={j} x={-110} y={-150 + j * 40} width={j % 3 === 2 ? 130 : 220} height={13} rx={6} fill="#C9AEB6" />
          ))}
          <Label x={0} y={170} text="2009" size={30} color={C.plum} k={1} />
        </g>
        {[0, 1].map((i) => (
          <g key={i} transform={`translate(${620 + i * 260} 980)`}>
            <rect x={-110} y={-200} width={220} height={400} rx={20} fill="none" stroke="rgba(238,221,226,0.5)" strokeWidth={4} strokeDasharray="18 14" />
            <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={90} fill="rgba(238,221,226,0.5)">
              ?
            </text>
          </g>
        ))}
        <Pill x={W / 2} y={1340} k={ghost} text="NOT REPEATED" color={AQUA} size={34} />
      </g>
      {grid > 0 &&
        Array.from({length: 12}).map((_, i) => {
          const k = ease(prog(s, tReview - 0.3 + i * 0.05, tReview + 0.2 + i * 0.05));
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = 205 + col * 223;
          const y = 720 + row * 270;
          const flat = i !== 4 && i !== 9;
          const jj = ease(prog(s, t10 - 0.2 + i * 0.06, t10 + 0.2 + i * 0.06)) * judge;
          let d = '';
          for (let q = 0; q <= 20; q++) {
            const xx = -70 + q * 7;
            const bump = flat ? 0 : 14 * Math.exp(-(((q - 12) / 3) ** 2));
            d += (q ? 'L' : 'M') + xx + ' ' + (20 - bump * jj + Math.sin(q + i) * 2).toFixed(1);
          }
          return (
            <g key={i} transform={`translate(${x} ${y + (1 - k) * 50})`} opacity={k * grid}>
              <rect x={-95} y={-110} width={190} height={220} rx={18} fill="rgba(238,221,226,0.08)" stroke={jj > 0.5 ? (flat ? AQUA : 'rgba(238,221,226,0.5)') : 'rgba(238,221,226,0.3)'} strokeWidth={jj > 0.5 && flat ? 4 : 2.5} />
              <rect x={-70} y={-80} width={140} height={12} rx={6} fill="rgba(238,221,226,0.35)" />
              <rect x={-70} y={-58} width={90} height={12} rx={6} fill="rgba(238,221,226,0.25)" />
              <path d={d} stroke={flat ? AQUA : C.blush} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.4 + 0.6 * jj} />
              {flat && jj > 0.3 && <path d="M-22 70 L -6 84 L 24 54" stroke={AQUA} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={jj} />}
              {!flat && jj > 0.3 && (
                <text y={84} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} opacity={jj * 0.95}>
                  tiny
                </text>
              )}
            </g>
          );
        })}
      <Pill x={W / 2} y={1560} k={judge * grid} text="10 OF 12: NO TESTOSTERONE CHANGE" color={C.plum} fill={AQUA} size={32} />
      {zero > 0 && (
        <g opacity={zero}>
          <ellipse cx={W / 2} cy={1020} rx={520} ry={420} fill="url(#aquaGlow)" opacity={0.5} />
          {Array.from({length: 9}).map((_, i) => (
            <g key={i} transform={`translate(${150 + (i % 3) * 390 + (rand(i) - 0.5) * 60} ${700 + Math.floor(i / 3) * 330}) rotate(${(rand(i * 3) - 0.5) * 16})`} opacity={0.22}>
              <rect x={-100} y={-130} width={200} height={260} rx={14} fill="#F6EDEF" />
              {Array.from({length: 5}).map((__, j) => (
                <rect key={j} x={-70} y={-90 + j * 36} width={j % 2 ? 90 : 140} height={10} rx={5} fill="#C9AEB6" />
              ))}
            </g>
          ))}
          <rect x={190} y={760} width={700} height={520} rx={40} fill="rgba(36,19,27,0.82)" stroke="rgba(238,221,226,0.45)" strokeWidth={4} strokeDasharray="22 16" />
          <Label x={W / 2} y={850} text="CREATINE + ACNE" size={34} color={C.blush} k={1} />
          <text x={W / 2} y={1150} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={220} fill={C.white} opacity={0.95}>
            0
          </text>
          <Label x={W / 2} y={1230} text="STUDIES FOUND" size={30} color={AQUA} k={1} />
          <g transform={`translate(${300 + 480 * ease(glass)} ${980 + 80 * Math.sin(glass * 5)})`}>
            <circle r={84} fill="rgba(216,255,247,0.08)" stroke={AQUA_HOT} strokeWidth={12} />
            <circle r={84} fill="none" stroke="#fff" strokeWidth={3} opacity={0.5} transform="scale(0.8)" />
            <path d="M60 60 L 130 130" stroke={AQUA_HOT} strokeWidth={22} strokeLinecap="round" />
          </g>
        </g>
      )}
      <CiteB text={s > tCould - 0.45 ? 'Our search of published studies, Dec 2026' : 'Antonio et al., J Int Soc Sports Nutr, 2021 · review'} k={ease(prog(s, tReview - 0.3, tReview + 0.3))} y={1700} />
    </Svg>
  );
};

// =============== F: what else changed — lineup: scoop, gym clothes, whey ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tUn = cue('unwashed');
  const tWhey = cue('whey');
  const tBO = cue('breakouts', 5);
  const push = 1.04 - 0.04 * ease(prog(s, t0 - 0.2, S(6)));
  const line = ease(prog(s, t0 - 0.3, t0 + 0.6));
  const shirtK = ease(prog(s, tUn - 0.4, tUn + 0.3));
  const wheyK = ease(prog(s, tWhey - 0.4, tWhey + 0.3));
  const backK = ease(prog(s, tBO - 1.4, tBO - 0.6));
  const spots = ease(prog(s, tBO - 0.4, tBO + 0.6));
  const scoopDim = Math.max(shirtK, wheyK);
  const slot = (x: number, lit: number, dim: number, label: string, child: React.ReactNode) => (
    <g transform={`translate(${x} 800)`} opacity={line * (1 - 0.55 * dim)}>
      <ellipse cx={0} cy={250} rx={140} ry={30} fill={C.goldHot} opacity={0.12 + 0.35 * lit} filter="url(#blur12)" />
      <path d="M-120 -280 L 120 -280 L 150 250 L -150 250 Z" fill={C.goldHot} opacity={0.04 + 0.14 * lit} />
      {child}
      <rect x={-130} y={300} width={260} height={56} rx={28} fill="rgba(23,10,16,0.72)" stroke={lit > 0.5 ? AQUA : 'rgba(238,221,226,0.35)'} strokeWidth={2.5} />
      <Label x={0} y={338} text={label} size={24} color={lit > 0.5 ? AQUA : C.blush} k={1} />
    </g>
  );
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={61} glow={0.12} cy={1000} />
      <g opacity={1 - 0.75 * backK}>
        {slot(
          200,
          0,
          scoopDim,
          'CREATINE',
          <g transform="scale(0.55) translate(60 0)">
            <Scoop x={0} y={0} s={s} tilt={0} pour={0} />
          </g>,
        )}
        {slot(
          540,
          shirtK,
          wheyK * 0.6,
          'GYM CLOTHES',
          <g>
            <Shirt x={0} y={10} sc={1.3} fill="#9A8A93" stroke="rgba(255,255,255,0.4)" />
            {shirtK > 0 && (
              <g opacity={shirtK}>
                <ellipse cx={-22} cy={-10} rx={30} ry={40} fill="#6E5E68" opacity={0.7} />
                <ellipse cx={28} cy={50} rx={26} ry={30} fill="#6E5E68" opacity={0.6} />
                {Array.from({length: 6}).map((_, i) => {
                  const ph = (s * 0.8 + i / 6) % 1;
                  return <path key={i} d={`M${-60 + i * 24} ${100 + ph * 80} q 6 10 0 18 q -6 -8 0 -18 Z`} fill={C.water} opacity={1 - ph} />;
                })}
                {[-40, 0, 40].map((dx, i) => (
                  <path key={i} d={`M${dx} -120 q 14 -20 0 -40 q -14 -20 0 -40`} stroke={C.blush} strokeWidth={5} fill="none" opacity={0.5 * (0.5 + 0.5 * Math.sin(s * 3 + i))} strokeLinecap="round" />
                ))}
              </g>
            )}
          </g>,
        )}
        {slot(
          880,
          wheyK,
          0,
          'WHEY SHAKE',
          <g transform="translate(0 20)">
            <rect x={-62} y={-130} width={124} height={250} rx={26} fill="url(#shakerG)" stroke="rgba(255,255,255,0.7)" strokeWidth={4} />
            <rect x={-58} y={-20} width={116} height={136} rx={22} fill="#E8D2BE" opacity={0.85} />
            <rect x={-70} y={-172} width={140} height={50} rx={14} fill={C.roseDeep} />
            <rect x={-20} y={-200} width={40} height={30} rx={8} fill={C.roseDeep} />
            <text y={56} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum}>
              WHEY
            </text>
          </g>,
        )}
      </g>
      {backK > 0 && (
        <g opacity={backK} transform={`translate(${W / 2} 1040) scale(${0.92 + 0.08 * backK})`}>
          <path d="M-330 420 C -330 200, -300 40, -170 -10 C -120 -30, -80 -60, -70 -130 L 70 -130 C 80 -60, 120 -30, 170 -10 C 300 40, 330 200, 330 420 Z" fill="#E7B3AE" />
          <path d="M-330 420 C -330 200, -300 40, -170 -10 C -120 -30, -80 -60, -70 -130 L 70 -130 C 80 -60, 120 -30, 170 -10 C 300 40, 330 200, 330 420 Z" fill="none" stroke="#FFF6F2" strokeWidth={4} opacity={0.6} />
          <path d="M0 -40 L 0 400" stroke="#C98A8E" strokeWidth={5} opacity={0.5} />
          <path d="M-160 60 Q -110 120 -150 220 M160 60 Q 110 120 150 220" stroke="#C98A8E" strokeWidth={4} fill="none" opacity={0.45} />
          {[
            [-120, 40],
            [-60, 110],
            [90, 70],
            [150, 160],
            [-170, 190],
            [40, 230],
            [-30, 300],
            [120, 290],
          ].map(([x, y], i) => {
            const g = easeOut(clamp(spots * 1.6 - i * 0.1));
            return (
              <g key={i} opacity={g}>
                <circle cx={x} cy={y} r={30} fill="url(#redHalo)" />
                <circle cx={x} cy={y} r={11 * g} fill="url(#pimpleG)" />
              </g>
            );
          })}
          <rect x={-200} y={440} width={400} height={56} rx={28} fill="rgba(23,10,16,0.72)" />
          <Label x={0} y={478} text="CHEST & BACK" size={26} color={C.blush} k={1} />
        </g>
      )}
      <CiteB text="Cengiz et al., Health Promot Perspect, 2017 · 6-patient case series" k={wheyK} y={1700} />
    </Svg>
  );
};

// =============== G: the fix ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const ts = [cue('Shower'), cue('clean'), cue('one', 6), cue('weeks', 6)];
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const kk = (i: number) => ease(prog(s, ts[i] - 0.4, ts[i] + 0.2));
  const base = 0.35 * ease(prog(s, t0 - 0.3, t0 + 0.4));
  const cal = prog(s, ts[3] - 0.2, ts[3] + 1.4);
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={71} glow={0.18} cy={980} />
      <Tile x={290} y={720} k={kk(0)} base={base} label="SHOWER SOON">
        <g>
          <path d="M-46 -40 Q 0 -80 46 -40 Z" fill={C.blush} />
          <rect x={-6} y={-90} width={12} height={34} fill={C.blush} />
          {Array.from({length: 9}).map((_, i) => {
            const ph = (s * 1.2 + i / 9) % 1;
            return <line key={i} x1={-36 + (i % 5) * 18} y1={-28 + ph * 80} x2={-40 + (i % 5) * 18} y2={-14 + ph * 80} stroke={AQUA} strokeWidth={5} strokeLinecap="round" opacity={1 - ph} />;
          })}
        </g>
      </Tile>
      <Tile x={790} y={720} k={kk(1)} base={base} label="CLEAN GYM CLOTHES">
        <g>
          <Shirt x={0} y={4} sc={0.7} fill={C.blush} />
          {[
            [44, -44],
            [-48, 30],
          ].map(([x, y], i) => (
            <path key={i} d={`M${x} ${y - 16} L ${x + 4} ${y - 4} L ${x + 16} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 16} L ${x - 4} ${y + 4} L ${x - 16} ${y} L ${x - 4} ${y - 4} Z`} fill={AQUA_HOT} opacity={0.6 + 0.4 * Math.sin(s * 4 + i)} />
          ))}
        </g>
      </Tile>
      <Tile x={290} y={1100} k={kk(2)} base={base} label="ONE CHANGE AT A TIME">
        <text y={36} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={104} fill={AQUA}>
          1
        </text>
      </Tile>
      <Tile x={790} y={1100} k={kk(3)} base={base} label="GIVE IT A FEW WEEKS">
        <g>
          <rect x={-58} y={-50} width={116} height={104} rx={14} fill="none" stroke={C.blush} strokeWidth={6} />
          <rect x={-58} y={-50} width={116} height={24} rx={8} fill={C.blush} />
          {Array.from({length: 12}).map((_, i) => (
            <rect key={i} x={-46 + (i % 4) * 26} y={-16 + Math.floor(i / 4) * 22} width={18} height={14} rx={4} fill={cal * 12 > i ? AQUA : 'rgba(238,221,226,0.25)'} />
          ))}
        </g>
      </Tile>
    </Svg>
  );
};

// =============== H: loop — the scoop, calm skin, the real record; scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRec = cue('record');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const calm = ease(prog(s, t0 + 0.3, cue('innocent') + 0.6));
  const scan = prog(s, tRec - 0.5, tGlowi - 0.1);
  const mesh = ease(prog(s, tRec - 0.3, tRec + 0.6)) * (1 - cardK);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1200)}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
        <Bokeh s={s} top={200} bottom={HZ} seed={5} color={AQUA_HOT} o={0.6} />
        <RealPlane s={s} seed={3} fx={{flush: 0.3 * (1 - calm), film: calm * 0.6, filmSheen: prog(s, t0, t0 + 3), scan}} />
        <Pimples k={1} fade={calm} />
        <Scoop x={470 + 10 * Math.sin(s * 1.4)} y={640} s={s} tilt={-8} pour={0} sc={1.15} />
        <ScanMesh k={mesh} scan={scan} />
        <Pill x={W / 2} y={1580} k={ease(prog(s, tRec - 0.4, tRec + 0.2)) * (1 - cardK)} text="TRACK WHAT CHANGED" color={C.plum} fill={AQUA} size={34} />
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
