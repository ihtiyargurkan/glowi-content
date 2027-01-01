import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection} from './realskin';
import {camZoom, Pill, Tile, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, mix} from './kit';

// topic accent: nickel teal-silver; jewellery gold; rash red
const NI = '#8FD3C1';
const GOLD = '#F2C879';
const SvgN: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={NI} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

const NDefs = () => (
  <defs>
    <radialGradient id="earG" cx="0.4" cy="0.35" r="0.8">
      <stop offset="0" stopColor="#F8DDD4" />
      <stop offset="0.6" stopColor="#EDBFB4" />
      <stop offset="1" stopColor="#C98A86" />
    </radialGradient>
    <radialGradient id="goldG2" cx="0.35" cy="0.3">
      <stop offset="0" stopColor="#FFF6D8" />
      <stop offset="0.5" stopColor={GOLD} />
      <stop offset="1" stopColor="#B07A2A" />
    </radialGradient>
    <linearGradient id="goldLin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#FFF1C8" />
      <stop offset="0.5" stopColor={GOLD} />
      <stop offset="1" stopColor="#A8712A" />
    </linearGradient>
    <linearGradient id="niLin" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#EEF7F5" />
      <stop offset="0.5" stopColor="#A9C9C2" />
      <stop offset="1" stopColor="#5E7F79" />
    </linearGradient>
    <radialGradient id="rashG">
      <stop offset="0" stopColor="#E8364F" stopOpacity="0.85" />
      <stop offset="0.6" stopColor="#E8364F" stopOpacity="0.4" />
      <stop offset="1" stopColor="#E8364F" stopOpacity="0" />
    </radialGradient>
    <radialGradient id="cellG" cx="0.4" cy="0.35">
      <stop offset="0" stopColor="#FFF4F7" />
      <stop offset="0.6" stopColor="#E4C9E8" />
      <stop offset="1" stopColor="#B08CC0" />
    </radialGradient>
  </defs>
);

const EAR = 'M-40 -300 C 100 -330 190 -230 180 -90 C 176 0 140 60 124 130 C 112 190 146 240 104 292 C 62 336 -44 330 -74 280 C -98 236 -72 184 -84 140 C -104 80 -144 20 -144 -100 C -144 -220 -110 -290 -40 -300 Z';
// an ear with an earring through the lobe. rash 0..1, itch 0..1 (scratch marks), kind: hoop | stud
const Ear: React.FC<{id: string; s: number; x: number; y: number; sc?: number; rash?: number; itch?: number; kind?: 'hoop' | 'stud'; glow?: number; scan?: number}> = ({id, s, x, y, sc = 1, rash = 0, itch = 0, kind = 'hoop', glow = 0, scan = 0}) => {
  const px = 20;
  const py = 262;
  const swing = Math.sin(s * 1.6 + x) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${sc})`}>
      <defs>
        <clipPath id={`${id}c`}>
          <path d={EAR} />
        </clipPath>
        <filter id={`${id}m`} x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={3} seed={4} />
          <feColorMatrix type="matrix" values="0 0 0 0 0.78  0 0 0 0 0.38  0 0 0 0 0.4  0 0 0 0.9 -0.36" />
        </filter>
      </defs>
      {glow > 0.01 && <circle cx={0} cy={0} r={360} fill={NI} opacity={0.22 * glow} filter="url(#blur30)" />}
      <ellipse cx={30} cy={40} rx={230} ry={360} fill="#2A1119" opacity={0.35} filter="url(#blur30)" />
      <path d={EAR} fill="url(#earG)" stroke="#8E4B55" strokeWidth={6} />
      <g clipPath={`url(#${id}c)`}>
        <rect x={-200} y={-340} width={420} height={700} filter={`url(#${id}m)`} opacity={0.4} />
        <ellipse cx={-10} cy={-30} rx={70} ry={110} fill="#B9737F" opacity={0.28} filter="url(#blur12)" />
        <ellipse cx={100} cy={-60} rx={40} ry={200} fill="#FFF3EC" opacity={0.35} filter="url(#blur12)" />
        {rash > 0.01 && (
          <g opacity={rash}>
            <ellipse cx={px} cy={py - 10} rx={120} ry={110} fill="url(#rashG)" />
            {Array.from({length: 14}).map((_, i) => {
              const a = rand(i * 3 + 1) * Math.PI * 2;
              const r = 30 + rand(i * 5 + 1) * 70;
              return <circle key={i} cx={px + Math.cos(a) * r} cy={py - 10 + Math.sin(a) * r * 0.9} r={5 + rand(i) * 5} fill="#C9243C" opacity={0.6} />;
            })}
          </g>
        )}
      </g>
      <path d="M-70 -236 C 50 -268 130 -180 122 -80 C 117 -10 84 40 62 96" stroke="#B9737F" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M-70 -236 C 50 -268 130 -180 122 -80" stroke="#FFF3EC" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} transform="translate(-6 -6)" />
      {/* antihelix (Y), concha, tragus, lobe crease */}
      <path d="M-30 -190 C 50 -180 78 -110 56 -30 C 40 30 6 70 -14 118" stroke="#A8616E" strokeWidth={16} fill="none" strokeLinecap="round" opacity={0.45} />
      <path d="M-30 -190 C 50 -180 78 -110 56 -30 C 40 30 6 70 -14 118" stroke="#FFF3EC" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.55} transform="translate(8 -4)" />
      <path d="M40 -150 C 0 -176 -50 -170 -80 -150" stroke="#A8616E" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.4} />
      <path d="M-60 -40 C -34 -84 16 -76 20 -22 C 22 30 -16 66 -60 54 Z" fill="#B9737F" opacity={0.22} filter="url(#blur12)" />
      <path d="M-134 -20 C -104 -44 -78 -6 -92 36 C -104 62 -134 44 -134 -20 Z" fill="#EDBFB4" stroke="#A8616E" strokeWidth={3} />
      <path d="M-126 -12 C -110 -24 -96 -4 -102 20" stroke="#FFF3EC" strokeWidth={4} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d="M-50 200 C -10 214 40 210 86 196" stroke="#B9737F" strokeWidth={5} fill="none" opacity={0.35} strokeLinecap="round" />
      {itch > 0.01 &&
        [0, 1, 2].map((i) => {
          const ph = (s * 2.2 + i * 0.33) % 1;
          return (
            <path key={i} d={`M${px - 150 - i * 20} ${py - 90 + i * 40} l -40 -10 M${px + 140 + i * 16} ${py - 60 + i * 44} l 44 -12`} stroke="#FF6B7D" strokeWidth={8} strokeLinecap="round" opacity={itch * (1 - ph)} transform={`translate(${Math.sin(ph * 20) * 4} 0)`} />
          );
        })}
      <circle cx={px} cy={py} r={9} fill="#7A3346" />
      {kind === 'hoop' ? (
        <g transform={`rotate(${swing} ${px} ${py})`}>
          <circle cx={px} cy={py + 95} r={95} fill="none" stroke="#7A5420" strokeWidth={22} />
          <circle cx={px} cy={py + 95} r={95} fill="none" stroke="url(#goldLin)" strokeWidth={16} />
          <path d={`M${px - 60} ${py + 30} A 95 95 0 0 1 ${px + 40} ${py + 5}`} stroke="#FFF8E0" strokeWidth={5} fill="none" opacity={0.8} strokeLinecap="round" />
        </g>
      ) : (
        <g>
          <circle cx={px} cy={py} r={34} fill="url(#goldG2)" stroke="#8A5A20" strokeWidth={3} />
          <circle cx={px} cy={py} r={18} fill="#E9F6FF" />
          <circle cx={px - 6} cy={py - 6} r={6} fill="#fff" />
        </g>
      )}
      {scan > 0 && scan < 1 && (
        <g clipPath={`url(#${id}c)`}>
          <rect x={-200} y={-320 + 660 * scan - 3} width={420} height={6} fill={C.blush} />
          <rect x={-200} y={-320 + 660 * scan - 50} width={420} height={100} fill={C.blush} opacity={0.3} filter="url(#blur12)" />
        </g>
      )}
    </g>
  );
};

const NiDot: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 10, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2.4} fill={NI} opacity={0.3} filter="url(#blur4)" />
    <circle cx={x} cy={y} r={r} fill={NI} stroke="#fff" strokeWidth={2} />
  </g>
);

const Cell: React.FC<{x: number; y: number; r?: number; s: number; alert?: number; seed?: number}> = ({x, y, r = 70, s, alert = 0, seed = 1}) => {
  const pts = Array.from({length: 24}).map((_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const rr = r * (1 + 0.08 * Math.sin(a * 3 + s * 2 + seed) + 0.05 * Math.sin(a * 5 - s * 1.4));
    return `${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`;
  });
  return (
    <g>
      {alert > 0.01 && <circle cx={x} cy={y} r={r * 1.6} fill="none" stroke={C.uvb} strokeWidth={6} opacity={alert * (0.6 + 0.4 * Math.sin(s * 8))} />}
      <polygon points={pts.join(' ')} fill="url(#cellG)" stroke="#fff" strokeWidth={2} opacity={0.95} />
      {Array.from({length: 8}).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + seed;
        return <line key={i} x1={x + Math.cos(a) * r} y1={y + Math.sin(a) * r} x2={x + Math.cos(a) * (r + 16)} y2={y + Math.sin(a) * (r + 16)} stroke="#D7B7E0" strokeWidth={6} strokeLinecap="round" />;
      })}
      <circle cx={x - r * 0.15} cy={y - r * 0.1} r={r * 0.38} fill="#9A6FB0" opacity={0.75} />
    </g>
  );
};

const Poster: React.FC<{x: number; y: number; k: number; sc?: number; rot?: number; match?: number; s: number}> = ({x, y, k, sc = 1, rot = -4, match = 0}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 60}) rotate(${rot}) scale(${sc * (0.9 + 0.1 * k)})`} opacity={k}>
      {match > 0.01 && <rect x={-230} y={-300} width={460} height={600} rx={30} fill={C.uvb} opacity={0.35 * match} filter="url(#blur30)" />}
      <rect x={-200} y={-270} width={400} height={540} rx={14} fill="#F4E7D3" stroke="#C9A982" strokeWidth={6} />
      <circle cx={0} cy={-250} r={14} fill={C.uvb} />
      <text y={-170} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={70} fill="#6E3A2A" letterSpacing={6}>
        WANTED
      </text>
      <rect x={-130} y={-130} width={260} height={230} rx={10} fill="#E8D6BC" />
      <NiDot x={0} y={-16} r={46} />
      <text y={6} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={48} fill={C.plum}>
        Ni
      </text>
      <text y={170} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill="#6E3A2A" letterSpacing={4}>
        NICKEL
      </text>
      {match > 0.01 && (
        <g transform={`rotate(-14) scale(${1.5 - 0.5 * match})`} opacity={match}>
          <rect x={-170} y={150} width={340} height={96} rx={16} fill="rgba(23,10,16,0.35)" stroke={C.uvb} strokeWidth={8} />
          <text y={218} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={56} fill={C.uvb} letterSpacing={6}>
            MATCH
          </text>
        </g>
      )}
    </g>
  ) : null;

const TwoEars: React.FC<{s: number; rash: number; calm?: number; scan?: number; glow?: number}> = ({s, rash, calm = 1, scan = 0, glow = 0}) => (
  <g>
    <Ear id="el" s={s} x={300} y={1080} sc={1.05} rash={rash} itch={rash} kind="hoop" scan={scan} glow={glow} />
    <g opacity={calm}>
      <Ear id="er" s={s} x={790} y={1080} sc={1.05} kind="stud" scan={scan} />
    </g>
  </g>
);

// =============== A: hook — one earring itches, the other doesn't ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tIt = cue('itch,');
  const tOt = cue('others?');
  const push = 1.0 + 0.07 * ease(prog(s, 0, 3.8));
  const rash = 0.35 + 0.65 * ease(prog(s, tIt - 0.6, tIt + 0.5));
  const ok = ease(prog(s, tOt - 0.3, tOt + 0.3));
  return (
    <SvgN cam={camZoom(push, 540, 1150)}>
      <NDefs />
      <Bg s={s} seed={5} cy={1100} glow={0.35} bokeh={NI} />
      <TwoEars s={s} rash={rash} />
      <Chip x={300} y={1560} k={ease(prog(s, tIt - 0.3, tIt + 0.2))} text="ITCHY" color="#FF8A9A" size={32} />
      <Chip x={790} y={1560} k={ok} text="FINE" color={NI} size={32} />
    </SvgN>
  );
};

// =============== B: not the price — one metal: nickel ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tPr = cue('style.');
  const tNi = cue('nickel.', 1);
  const tOne = cue('one');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.2));
  const cross = ease(prog(s, tPr - 0.1, tPr + 0.4));
  const tagsOut = ease(prog(s, tOne - 0.4, tOne + 0.1));
  const reveal = ease(prog(s, tOne - 0.3, tOne + 0.3));
  const tileK = ease(prog(s, tNi - 0.3, tNi + 0.3));
  const tag = (x: number, label: string, i: number) => (
    <g transform={`translate(${x} 1000) rotate(${Math.sin(s * 1.5 + i) * 6})`}>
      <line x1={0} y1={-260} x2={0} y2={-110} stroke={C.blush} strokeWidth={4} />
      <path d="M-110 -110 L 110 -110 L 110 200 L 0 260 L -110 200 Z" fill="#F4E7D3" stroke="#C9A982" strokeWidth={5} />
      <circle cx={0} cy={-70} r={16} fill={C.plumDeep} />
      <text y={90} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={label.length > 2 ? 80 : 96} fill={C.plum}>
        {label}
      </text>
      <path d="M-120 -80 L 120 220 M120 -80 L -120 220" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" opacity={cross} strokeDasharray={`${420 * cross} 420`} />
    </g>
  );
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NDefs />
      <Bg s={s} seed={21} cy={1050} glow={0.35 + 0.25 * reveal} bokeh={NI} />
      <g opacity={inK * (1 - tagsOut)}>
        <Ear id="bh" s={s} x={300} y={1000} sc={0.8} kind="hoop" />
        <Ear id="bs" s={s} x={790} y={1000} sc={0.8} kind="stud" />
        <Chip x={300} y={1420} k={inK} text="HOOP" color={C.white} size={28} />
        <Chip x={790} y={1420} k={inK} text="STUD" color={C.white} size={28} />
        {[300, 790].map((x) => (
          <g key={x} transform={`translate(${x + 110} 1420) scale(${0.6 + 0.4 * cross})`} opacity={cross}>
            <circle r={30} fill="rgba(23,10,16,0.85)" stroke={C.uvb} strokeWidth={5} />
            <path d="M-12 -12 L 12 12 M12 -12 L -12 12" stroke={C.uvb} strokeWidth={6} strokeLinecap="round" />
          </g>
        ))}
      </g>
      {reveal > 0.01 && (
        <g opacity={reveal} transform={`translate(540 1080) scale(${0.85 + 0.15 * reveal})`}>
          <circle r={300} fill="none" stroke="#7A5420" strokeWidth={88} />
          <circle r={300} fill="none" stroke="url(#goldLin)" strokeWidth={78} />
          <circle r={300} fill="none" stroke="url(#niLin)" strokeWidth={40} strokeDasharray={`${700 * tileK} 2000`} transform="rotate(200)" />
          <text y={50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={200} fill={C.white} opacity={reveal * (1 - tileK)}>?</text>
          <path d="M-250 -160 A 300 300 0 0 1 60 -296" stroke="#FFF8E0" strokeWidth={10} fill="none" opacity={0.7} strokeLinecap="round" />
          <g transform={`scale(${0.6 + 0.4 * tileK})`} opacity={tileK}>
            <rect x={-130} y={-140} width={260} height={280} rx={24} fill="rgba(23,10,16,0.82)" stroke={NI} strokeWidth={5} />
            <text x={-100} y={-96} fontFamily="Poppins" fontWeight={700} fontSize={32} fill={NI}>
              28
            </text>
            <text y={40} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={130} fill={C.white}>
              Ni
            </text>
            <text y={104} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={NI} letterSpacing={4}>
              NICKEL
            </text>
          </g>
        </g>
      )}
      <Chip x={540} y={600} k={at(s, tPr, 0.4, 0.3) * (1 - reveal)} text="NOT THE STYLE" color={C.white} size={34} />
      <Chip x={540} y={600} k={reveal * (1 - tileK)} text="USUALLY ONE METAL" color={NI} size={34} />
      <Chip x={540} y={600} k={tileK} text="NICKEL" color={NI} size={40} />
    </SvgN>
  );
};

// =============== C: the metal releases nickel; it slips in through the piercing ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tRe = cue('releases');
  const tSl = cue('slips');
  const tPi = cue('piercing.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const rel = ease(prog(s, tRe - 0.3, tRe + 0.6));
  const slip = ease(prog(s, tSl - 0.3, tSl + 0.8));
  const pier = ease(prog(s, tPi - 0.4, tPi + 0.3));
  const TOP = 900;
  const px = 540;
  return (
    <SvgN cam={camZoom(push, 540, 1150)}>
      <NDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <circle cx={540} cy={620} r={480} fill={C.plum} opacity={0.6} filter="url(#blur30)" />
      <SkinSection s={s} top={TOP} epi={220} seed={6} />
      <rect x={px - 40} y={TOP - 10} width={80} height={440} rx={40} fill="#5E2232" opacity={0.75} />
      <rect x={px - 40} y={TOP - 10} width={80} height={440} rx={40} fill="none" stroke={NI} strokeWidth={6} opacity={pier} strokeDasharray="20 12" />
      <rect x={px - 22} y={TOP - 130} width={44} height={540} rx={22} fill="url(#goldLin)" />
      <circle cx={px} cy={TOP + 420} r={46} fill="url(#goldG2)" stroke="#8A5A20" strokeWidth={4} />
      <circle cx={px} cy={TOP - 140} r={62} fill="url(#goldG2)" stroke="#8A5A20" strokeWidth={4} />
      <circle cx={px} cy={TOP - 140} r={32} fill="#E9F6FF" />
      {Array.from({length: 34}).map((_, i) => {
        const side = i % 2 ? 1 : -1;
        const y0 = TOP - 80 + rand(i * 3) * 500;
        const ph = (s * 0.35 + rand(i * 7)) % 1;
        const inChannel = y0 > TOP && y0 < TOP + 420;
        const out = rel * (30 + ph * 140) + slip * ph * (inChannel ? 220 : 80);
        const o = rel * (inChannel ? 0.5 + 0.5 * pier : 1) * (1 - ph * 0.5);
        return <NiDot key={i} x={px + side * (26 + out)} y={y0 + (inChannel ? 0 : slip * ph * 200)} r={8 + rand(i) * 5} o={o} />;
      })}
      <text x={56} y={TOP + 60} fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum} letterSpacing={4} opacity={inK}>
        SKIN
      </text>
      <Chip x={540} y={600} k={ease(prog(s, tRe - 0.5, tRe - 0.1)) * (1 - ease(prog(s, tSl - 0.5, tSl - 0.1)))} text="METAL RELEASES NICKEL" color={NI} size={32} />
      <Chip x={540} y={600} k={ease(prog(s, tSl - 0.5, tSl - 0.1)) * (1 - ease(prog(s, tPi - 0.5, tPi - 0.1)))} text="IT SLIPS IN" color={C.white} size={34} />
      <Chip x={540} y={600} k={ease(prog(s, tPi - 0.5, tPi - 0.1))} text="THROUGH A PIERCING" color={NI} size={32} />
    </SvgN>
  );
};

// =============== D: immune system flags nickel — a wanted poster ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tFl = cue('flag');
  const tIn = cue('intruder,');
  const tPo = cue('poster.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(4)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const grab = ease(prog(s, tFl - 0.5, tFl + 0.3));
  const alert = ease(prog(s, tIn - 0.3, tIn + 0.3));
  const post = ease(prog(s, tPo - 0.5, tPo + 0.2));
  const cx = 540;
  const cy = 1150;
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NDefs />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#derm)" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.5} />
      <circle cx={cx} cy={cy} r={560} fill={NI} opacity={0.08 + 0.1 * alert} filter="url(#blur30)" />
      <g opacity={inK * (1 - 0.6 * post)}>
        {[
          [220, 900, 50, 2],
          [860, 980, 56, 3],
          [250, 1500, 60, 4],
          [840, 1520, 48, 5],
        ].map(([x, y, r, sd], i) => (
          <Cell key={i} x={x + Math.sin(s * 0.8 + i) * 14} y={y + Math.cos(s * 0.7 + i) * 12} r={r} s={s} seed={sd} alert={alert * 0.5} />
        ))}
        <Cell x={cx} y={cy} r={110} s={s} alert={alert} seed={1} />
        <NiDot x={mix(cx + 320, cx + 104, grab)} y={mix(cy - 260, cy - 40, grab)} r={20} />
      </g>
      <Poster x={540} y={1120} k={post} s={s} sc={1.15} />
      <Chip x={540} y={600} k={at(s, tFl, 0.4, 0.2) * (1 - alert)} text="IMMUNE CELL" color={C.white} size={34} />
      <Chip x={540} y={600} k={alert * (1 - post)} text="FLAGGED AS AN INTRUDER" color={C.uvb} size={32} />
      <Chip x={540} y={600} k={post} text="WANTED: NICKEL" color={NI} size={34} />
    </SvgN>
  );
};

// =============== E: next time it recognizes it — rash in a day or two, where the metal touched ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tRe = cue('recognizes');
  const tRa = cue('rash');
  const tDay = cue('within');
  const tTo = cue('touched.');
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const come = ease(prog(s, t0, tRe - 0.1));
  const match = ease(prog(s, tRe - 0.2, tRe + 0.3));
  const earK = ease(prog(s, tRa - 0.8, tRa - 0.3));
  const rash = ease(prog(s, tRa - 0.2, tRa + 1.2));
  const dayK = ease(prog(s, tDay - 0.5, tDay - 0.1));
  const touch = ease(prog(s, tTo - 0.5, tTo - 0.1));
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NDefs />
      <Bg s={s} seed={41} cy={1100} glow={0.3 + 0.2 * match} bokeh={NI} />
      <g opacity={inK * (1 - earK)}>
        <Poster x={540} y={1060} k={1} s={s} sc={1.0} match={match} />
        <NiDot x={mix(1000, 700, come)} y={mix(700, 900, come)} r={24} />
      </g>
      {earK > 0.01 && (
        <g opacity={earK}>
          <Ear id="ee" s={s} x={520} y={1020} sc={1.45} rash={rash} itch={rash} kind="hoop" />
          {touch > 0.01 && <circle cx={520 + 20 * 1.45} cy={1020 + 262 * 1.45} r={150 + 10 * Math.sin(s * 4)} fill="none" stroke={C.white} strokeWidth={5} strokeDasharray="16 12" opacity={touch} />}
        </g>
      )}
      <Chip x={540} y={600} k={match * (1 - earK)} text="RECOGNIZED" color={C.uvb} size={34} />
      <Chip x={540} y={600} k={earK * (1 - dayK)} text="ITCHY, RED RASH" color="#FF8A9A" size={34} />
      <Chip x={540} y={600} k={dayK * (1 - touch)} text="USUALLY WITHIN 1–2 DAYS" color={C.white} size={30} />
      <Chip x={540} y={600} k={touch} text="WHERE THE METAL TOUCHED" color={C.white} size={30} />
      <CiteB text="Mayo Clinic, Nickel allergy, 2025" k={earK} y={1790} />
    </SvgN>
  );
};

// =============== F: the study — 3,119 adults, 14.5%, women 22% vs men 5% ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t3k = cue('3,000');
  const t14 = cue('14.5%');
  const t22 = cue('22%');
  const t5 = cue('5%');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const dots = ease(prog(s, t0 - 0.3, t0 + 0.4));
  const lit = ease(prog(s, t14 - 0.1, t14 + 0.4));
  const barsK = ease(prog(s, t22 - 0.5, t22 - 0.1));
  const b22 = easeOut(prog(s, t22 - 0.15, t22 + 0.4));
  const b5 = easeOut(prog(s, t5 - 0.15, t5 + 0.4));
  const base = 1460;
  const hMax = 700;
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NDefs />
      <Bg s={s} seed={51} cy={1050} glow={0.4} bokeh={NI} />
      <g opacity={inK * (1 - barsK)}>
        {Array.from({length: 100}).map((_, i) => {
          const r = Math.floor(i / 10);
          const c = i % 10;
          const x = 180 + c * 80;
          const y = 760 + r * 86;
          const k = clamp(dots * 1.6 - ((r * 10 + c) / 100) * 0.6);
          const on = i < 14 ? lit : i === 14 ? lit * 0.5 : 0;
          const col = on > 0.3 ? NI : 'rgba(238,221,226,0.55)';
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${k})`}>
              <circle cy={-18} r={13} fill={col} />
              <path d="M-20 22 C -20 0 20 0 20 22 Z" fill={col} />
            </g>
          );
        })}
        <Pill x={540} y={1690} k={lit} text="14.5% NICKEL ALLERGY" color={C.plum} fill={NI} size={34} />
      </g>
      {barsK > 0.01 && (
        <g opacity={barsK}>
          {[
            {x: 330, v: 0.22, k: b22, label: 'WOMEN', col: NI, val: '22%'},
            {x: 750, v: 0.05, k: b5, label: 'MEN', col: '#B8A9B4', val: '5%'},
          ].map((b, i) => (
            <g key={i}>
              <rect x={b.x - 120} y={base - hMax} width={240} height={hMax} rx={24} fill="rgba(238,221,226,0.08)" stroke="rgba(238,221,226,0.3)" strokeWidth={3} />
              <rect x={b.x - 120} y={base - hMax * b.v * b.k} width={240} height={hMax * b.v * b.k} rx={24} fill={b.col} />
              <text x={b.x} y={base - hMax * b.v * b.k - 30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={70} fill={C.white} opacity={clamp(b.k * 2 - 0.6)}>
                {b.val}
              </text>
              <text x={b.x} y={base + 60} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.blush} letterSpacing={3}>
                {b.label}
              </text>
            </g>
          ))}
          <text x={910} y={base - hMax + 10} fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} opacity={0.7}>100%</text>
          <text x={910} y={base + 8} fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} opacity={0.7}>0%</text>
        </g>
      )}
      <Chip x={540} y={600} k={inK * (1 - barsK)} text="3,119 ADULTS · 5 COUNTRIES" color={C.white} size={30} />
      <Chip x={540} y={600} k={barsK} text="ALLERGIC TO NICKEL" color={NI} size={34} />
      <CiteB text="Schuttelaar et al., Contact Dermatitis, 2018 (EDEN study)" k={inK} y={1790} />
    </SvgN>
  );
};

// =============== G: for life — choose titanium, surgical steel, solid gold; polish chips; patch test ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tLi = cue('life.');
  const tTi = cue('titanium,');
  const tSt = cue('steel');
  const tGo = cue('gold.');
  const tCh = cue('chips');
  const tPa = cue('patch');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const lifeK = 1 - ease(prog(s, tTi - 0.7, tTi - 0.2));
  const lock = ease(prog(s, tLi - 0.4, tLi + 0.2));
  const tilesK = ease(prog(s, tTi - 0.6, tTi - 0.1));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.2));
  const pos = [
    [540, 880],
    [210, 880],
    [870, 880],
    [340, 1300],
    [740, 1300],
  ];
  const stud = (fill: string, label: string) => (
    <g>
      <circle r={48} fill={fill} stroke="#fff" strokeWidth={3} />
      <circle cx={-14} cy={-14} r={12} fill="#fff" opacity={0.7} />
      <text y={12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum}>
        {label}
      </text>
    </g>
  );
  const tiles = [
    {t: tTi, label: 'TITANIUM', icon: stud('url(#niLin)', 'Ti')},
    {t: tSt, label: 'SURGICAL STEEL', icon: stud('#D9DDE2', 'Fe')},
    {t: tGo, label: 'SOLID GOLD 12K+', icon: stud('url(#goldG2)', 'Au')},
    {
      t: tCh,
      label: 'POLISH CHIPS OFF',
      icon: (
        <g>
          <rect x={-26} y={-20} width={52} height={70} rx={10} fill="#F4B6C8" />
          <rect x={-10} y={-62} width={20} height={44} rx={6} fill={C.plum} />
          <path d="M-70 70 L 70 -70" stroke={C.uvb} strokeWidth={10} strokeLinecap="round" />
        </g>
      ),
    },
    {
      t: tPa,
      label: 'PATCH TEST',
      icon: (
        <g>
          <rect x={-60} y={-44} width={120} height={88} rx={16} fill="#F6EDEF" />
          {[-30, 0, 30].map((x) => (
            <circle key={x} cx={x} cy={0} r={12} fill={x === 0 ? NI : '#E6C8D0'} />
          ))}
        </g>
      ),
    },
  ];
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NDefs />
      <Bg s={s} seed={61} cy={1050} glow={0.35} bokeh={NI} />
      {lifeK > 0.01 && (
        <g opacity={inK * lifeK}>
          <Poster x={540} y={1080} k={1} s={s} sc={0.95} rot={2} />
          <g transform={`translate(760 1340) scale(${0.8 + 0.2 * lock})`} opacity={lock}>
            <circle r={90} fill="rgba(23,10,16,0.85)" stroke={NI} strokeWidth={5} />
            <rect x={-40} y={-12} width={80} height={62} rx={10} fill={NI} />
            <path d="M-26 -12 L -26 -34 A 26 26 0 0 1 26 -34 L 26 -12" stroke={NI} strokeWidth={10} fill="none" />
          </g>
        </g>
      )}
      {tilesK > 0.01 && (
        <g opacity={tilesK * (1 - at(s, tPa, 0.5, 0.2))}>
          <ellipse cx={540} cy={1620} rx={420} ry={70} fill="rgba(23,10,16,0.6)" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
          <ellipse cx={540} cy={1600} rx={360} ry={40} fill={GOLD} opacity={0.12} filter="url(#blur12)" />
          {[
            [300, 'url(#niLin)', tTi],
            [440, '#D9DDE2', tSt],
            [580, 'url(#goldG2)', tGo],
            [720, 'url(#niLin)', tTi],
            [820, 'url(#goldG2)', tGo],
          ].map(([x, f, tt], i) => (
            <g key={i} opacity={ease(prog(s, (tt as number) - 0.3, (tt as number) + 0.2))} transform={`translate(${x} ${1600 + Math.sin(s * 1.3 + i) * 4})`}>
              <circle r={26} fill={f as string} stroke="#fff" strokeWidth={2} />
              <circle cx={-8} cy={-8} r={7} fill="#fff" opacity={0.7} />
            </g>
          ))}
        </g>
      )}
      {tilesK > 0.01 &&
        tiles.map((it, i) => (
          <Tile key={i} x={pos[i][0]} y={pos[i][1]} k={k(it.t)} base={0} label={it.label} sc={i < 3 ? 0.95 : 1.1}>
            {it.icon}
          </Tile>
        ))}
      <Chip x={540} y={600} k={at(s, tLi, 0.5, 0.2) * lifeK} text="USUALLY FOR LIFE" color={NI} size={34} />
      <Chip x={540} y={600} k={tilesK * (1 - at(s, tPa, 0.5, 0.2))} text="CHOOSE NICKEL-FREE" color={C.white} size={34} />
      <Chip x={540} y={600} k={at(s, tPa, 0.5, 0.2)} text="RASH KEEPS COMING BACK?" color={C.white} size={30} />
      <Pill x={540} y={1610} k={at(s, tPa, 0.4, 0.3)} text="ASK A DERMATOLOGIST" color={C.plum} fill={NI} size={32} />
      <CiteB text={tilesK > 0.5 ? 'DermNet, 2023 · Mayo Clinic, 2025' : 'DermNet, 2023 · Cleveland Clinic, 2024'} k={inK} y={1790} />
    </SvgN>
  );
};

// =============== H: loop — same two ears; skin remembering; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRem = cue('remembering.');
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const mem = ease(prog(s, tRem - 0.15, tRem + 0.3));
  const scan = prog(s, tRem + 0.4, tGlowi + 0.4);
  return (
    <>
      <SvgN cam={camZoom(push, 540, 1150)}>
        <NDefs />
        <Bg s={s} seed={5} cy={1100} glow={0.35} bokeh={NI} />
        <g opacity={0.5 * mem * (1 - cardK)}>
          <Poster x={300} y={1000} k={1} s={s} sc={0.7} rot={-6} />
        </g>
        <TwoEars s={s} rash={1} scan={scan} glow={mem} />
        <Chip x={300} y={1560} k={1 - mem} text="ITCHY" color="#FF8A9A" size={32} />
        <Chip x={300} y={1560} k={mem} text="IT REMEMBERS" color={NI} size={32} />
        <Chip x={790} y={1560} k={1} text="FINE" color={NI} size={32} />
      </SvgN>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
