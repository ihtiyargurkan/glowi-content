import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, RealPlane, surfY} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Face, Nodes, mix} from './kit';

// 2026-12-29 adult acne — accent: rose-coral (hormone messengers, inflamed bumps)
const CORAL = '#FF8A7A';
const SvgA: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={CORAL} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

const PillW: React.FC<{x: number; y: number; k: number; text: string; size?: number}> = ({x, y, k: k0, text, size = 34}) => {
  const k = clamp(k0 * 2 - 1);
  if (k < 0.01) return null;
  const w = text.length * size * 0.64 + 80;
  return (
    <g transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * k})`} opacity={k}>
      <rect x={-w / 2} y={-size * 1.2} width={w} height={size * 2.1} rx={size * 1.05} fill={C.plum} stroke={CORAL} strokeWidth={4} />
      <text y={size * 0.36} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={size} fill={C.white} letterSpacing={1}>
        {text}
      </text>
    </g>
  );
};

// ---------- an inflamed bump (papule) ----------
const Bump: React.FC<{x: number; y: number; r: number; k: number; s: number; i?: number}> = ({x, y, r, k, s, i = 0}) => {
  if (k < 0.01) return null;
  const rr = r * easeOut(k) * (1 + 0.05 * Math.sin(s * 3 + i));
  return (
    <g opacity={clamp(k * 1.6)}>
      <circle cx={x} cy={y} r={rr * 2.3} fill="url(#redG)" opacity={0.55} />
      <circle cx={x} cy={y} r={rr} fill="#E2606C" />
      <circle cx={x} cy={y} r={rr * 0.72} fill="#EE7F86" />
      <circle cx={x - rr * 0.3} cy={y - rr * 0.35} r={rr * 0.28} fill="#FFE4E2" opacity={0.8} />
    </g>
  );
};

const BUMPS: [number, number, number][] = [
  [-150, 120, 22],
  [168, 92, 19],
  [-80, -232, 17],
  [70, -268, 15],
  [196, 200, 16],
  [-200, 214, 15],
  [10, 150, 12],
];

// ---------- the face in a round mirror (opening + loop image) ----------
const MirrorFace: React.FC<{id: string; s: number; x: number; y: number; sc: number; bumps: number[]; scan?: number; glint?: number; msg?: number}> = ({id, s, x, y, sc, bumps, scan = 0, glint = 0, msg = 0}) => {
  const R = 500 * sc;
  return (
    <g>
      <circle cx={x} cy={y} r={R + 60} fill={C.goldHot} opacity={0.14} filter="url(#blur30)" />
      <clipPath id={`${id}m`}>
        <circle cx={x} cy={y} r={R} />
      </clipPath>
      <g clipPath={`url(#${id}m)`}>
        <rect x={x - R} y={y - R} width={2 * R} height={2 * R} fill="#5A3142" />
        <circle cx={x - R * 0.4} cy={y - R * 0.5} r={R * 0.9} fill={C.rose} opacity={0.35} filter="url(#blur30)" />
        <Face id={id} s={s} x={x} y={y + 70 * sc} a={1} sc={0.95 * sc} scan={scan} smile={0.9} />
        <g transform={`translate(${x} ${y + 70 * sc}) scale(${0.95 * sc})`}>
          {BUMPS.map(([bx, by, br], i) => (
            <Bump key={i} x={bx} y={by} r={br} k={bumps[i] ?? 0} s={s} i={i} />
          ))}
        </g>
        {/* hormone messengers drifting around the face */}
        {msg > 0.01 &&
          Array.from({length: 14}).map((_, i) => {
            const a = s * (0.25 + rand(i) * 0.2) + i * 0.9;
            const rr = R * (0.55 + 0.35 * rand(i * 3));
            const px = x + Math.cos(a) * rr;
            const py = y + Math.sin(a) * rr * 0.95;
            return (
              <g key={i} opacity={msg * (0.6 + 0.4 * Math.sin(s * 2 + i))}>
                <circle cx={px} cy={py} r={22} fill={CORAL} opacity={0.3} filter="url(#blur4)" />
                <circle cx={px} cy={py} r={10} fill={CORAL} />
              </g>
            );
          })}
        {/* glass sheen sweep */}
        <rect x={x - R * 2 + glint * R * 4} y={y - R * 1.4} width={R * 0.45} height={R * 2.8} fill="#fff" opacity={0.16} transform={`rotate(24 ${x} ${y})`} filter="url(#blur12)" />
      </g>
      <circle cx={x} cy={y} r={R} fill="none" stroke={C.gold} strokeWidth={14} />
      <circle cx={x} cy={y} r={R + 10} fill="none" stroke={C.goldHot} strokeWidth={3} opacity={0.7} />
      <circle cx={x} cy={y} r={R - 9} fill="none" stroke="#fff" strokeWidth={2} opacity={0.35} />
    </g>
  );
};

// =============== A: hook — breakouts in the mirror, 20s and 30s ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tB = cue('breaking');
  const t20 = cue('20s', 0);
  const t30 = cue('30s?');
  const push = 1.0 + 0.1 * ease(prog(s, 0, S(1)));
  const bumps = BUMPS.map((_, i) => (i < 2 ? 0.55 + 0.45 * ease(prog(s, tB - 0.2 + i * 0.1, tB + 0.3)) : ease(prog(s, tB - 0.1 + i * 0.13, tB + 0.3 + i * 0.13))));
  return (
    <SvgA cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={4} glow={0.55} bokeh={CORAL} />
      <MirrorFace id="fA" s={s} x={540} y={1060} sc={1} bumps={bumps} glint={prog(s, 0, 2.6)} />
      <Chip x={410} y={1640} k={at(s, t20, 0.3, 0.2)} text="20s" color={CORAL} size={44} />
      <Chip x={670} y={1640} k={at(s, t30, 0.3, 0.2)} text="30s" color={CORAL} size={44} />
    </SvgA>
  );
};

// =============== B: the belief (acne ends with your teens) vs. adults ===============
const DECADES = [
  {label: 'TEENS', x: 330, y: 880},
  {label: '20s', x: 750, y: 880},
  {label: '30s', x: 330, y: 1330},
  {label: '40s', x: 750, y: 1330},
];
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tTeens = cue('teens.');
  const tAdults = cue('adults,', 1);
  const tNot = cue("doesn't.");
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(2)));
  const belief = at(s, t0 + 0.4, 0.4, 0.3) * (1 - at(s, tAdults, 0.2, 0.3));
  const real = at(s, tAdults, 0.2, 0.5);
  const stamp = at(s, tNot, 0.1, 0.25);
  return (
    <SvgA cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={12} glow={0.4} bokeh={CORAL} />
      {DECADES.map((d, j) => {
        const k = 1;
        const teen = j === 0;
        const bumpK = teen ? 1 : real * (j === 3 ? 0.6 : 1);
        const bk = BUMPS.map((_, i) => clamp(bumpK * 1.6 - i * 0.12) * (j === 3 && i > 3 ? 0 : 1));
        return (
          <g key={j} opacity={k} transform={`translate(0 ${(1 - k) * 50})`}>
            <rect x={d.x - 190} y={d.y - 210} width={380} height={420} rx={40} fill="rgba(238,221,226,0.08)" stroke={teen || real > 0.5 ? CORAL : 'rgba(238,221,226,0.35)'} strokeWidth={teen || real > 0.5 ? 4 : 2.5} />
            <clipPath id={`dc${j}`}>
              <rect x={d.x - 190} y={d.y - 210} width={380} height={420} rx={40} />
            </clipPath>
            <g clipPath={`url(#dc${j})`}>
              <Face id={`fB${j}`} s={s + j} x={d.x} y={d.y + 40} a={teen ? 0.55 : 1} sc={0.36} smile={0.8} lines={j === 3 ? 0.4 : 0} />
              <g transform={`translate(${d.x} ${d.y + 40}) scale(0.36)`}>
                {BUMPS.map(([bx, by, br], i) => (
                  <Bump key={i} x={bx} y={by} r={br * 1.5} k={bk[i]} s={s} i={i} />
                ))}
              </g>
            </g>
            <text x={d.x} y={d.y - 140} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.white}>
              {d.label}
            </text>
            {/* the belief: "clear" checks on adult cards */}
            {!teen && belief > 0.01 && (
              <g opacity={belief} transform={`translate(${d.x + 120} ${d.y + 150})`}>
                <circle r={34} fill="rgba(23,10,16,0.8)" stroke={C.blush} strokeWidth={3} />
                <path d="M-14 0 L -4 11 L 16 -12" stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
          </g>
        );
      })}
      <PillW x={W / 2} y={1640} k={belief} text="THE BELIEF: IT ENDS WITH YOUR TEENS" size={30} />
      <PillW x={W / 2} y={1640} k={real * (1 - stamp)} text="FOR MANY ADULTS, IT DOESN'T" size={34} />
      {stamp > 0.01 && (
        <g transform={`translate(${W / 2} 1105) rotate(-10) scale(${1.6 - 0.6 * stamp})`} opacity={stamp}>
          <rect x={-250} y={-90} width={500} height={180} rx={26} fill="rgba(23,10,16,0.82)" stroke={CORAL} strokeWidth={10} />
          <text y={36} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={104} fill={CORAL} letterSpacing={10}>
            MYTH
          </text>
        </g>
      )}
    </SvgA>
  );
};

// =============== C: the survey — 1,013 adults, women vs men by decade ===============
const WOMEN = [50.9, 35.2, 26.3, 15.3];
const MEN = [42.5, 20.1, 12.0, 7.3];
const GX = [250, 450, 650, 850];
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tN = cue('1,013');
  const tHalf = cue('half');
  const t30 = cue('30s,', 2);
  const tThree = cue('three.');
  const tMen = cue('Men');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(3)));
  const base = 1340;
  const hMax = 640 / 55;
  const grow = (i: number, men: boolean) => {
    if (men) return easeOut(prog(s, tMen - 0.35, tMen + 0.35));
    if (i === 0) return easeOut(prog(s, tHalf - 0.75, tHalf - 0.1));
    return easeOut(prog(s, t30 - 0.7 + (i - 1) * 0.12, t30 + 0.05 + (i - 1) * 0.12));
  };
  const focus = s < t30 - 0.3 ? 0 : s < tMen - 0.3 ? 1 : -1;
  const inK = at(s, t0, 0.3, 0.4);
  // headline numbers: count-ups land before the spoken word
  const pre = ease(prog(s, t0 - 0.2, t0 + 1.0));
  const k1 = at(s, tHalf - 0.6, 0.2, 0.2) * (1 - at(s, t30 - 0.35, 0.1, 0.1));
  const k2 = at(s, t30 - 0.2, 0.1, 0.15) * (1 - at(s, tMen - 0.3, 0.1, 0.1));
  const k3 = at(s, tMen - 0.15, 0.1, 0.2);
  return (
    <SvgA cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={21} glow={0.35} bokeh={CORAL} />
      <Pill x={W / 2} y={600} k={k1} text="50.9%" color={C.plum} fill={CORAL} size={66} w={330} />
      <Pill x={W / 2} y={600} k={k2} text="35.2%" color={C.plum} fill={CORAL} size={66} w={330} />
      {[[k1, 'OF WOMEN IN THEIR 20s'], [k2, 'OF WOMEN IN THEIR 30s']].map(([kk, txt], i) => {
        const kq = clamp((kk as number) * 2 - 1);
        return kq > 0.01 ? (
          <text key={i} x={W / 2} y={712} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.white} opacity={kq} letterSpacing={1}>
            {txt as string}
          </text>
        ) : null;
      })}
      <Pill x={W / 2} y={620} k={k3} text="MEN: LESS OFTEN" color={C.plum} fill={C.blush} size={46} />
      <Chip x={W / 2} y={620} k={at(s, t0 + 0.2, 0.3, 0.3) * (1 - at(s, tHalf - 0.6, 0.1, 0.1))} text="1,013 ADULTS SURVEYED" color={C.white} size={40} />
      <g opacity={inK}>
        <line x1={120} y1={base} x2={980} y2={base} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        {GX.map((gx, i) => (
          <g key={i}>
            {focus === i && <rect x={gx - 100} y={base - 640} width={200} height={640} rx={30} fill={CORAL} opacity={0.12} />}
            {[0, 1].map((m) => {
              const men = m === 1;
              const v = (men ? MEN : WOMEN)[i];
              const g = grow(i, men);
              const h = v * hMax * g;
              const bx = gx + (men ? 8 : -78);
              return (
                <g key={m}>
                  <rect x={bx} y={base - v * hMax} width={70} height={v * hMax} rx={14} fill={men ? C.blush : CORAL} fillOpacity={0.1} stroke={men ? C.blush : CORAL} strokeWidth={2.5} strokeDasharray="10 9" opacity={0.6 * (1 - g)} transform={`translate(0 ${base}) scale(1 ${pre}) translate(0 ${-base})`} />
                  <rect x={bx} y={base - h} width={70} height={h} rx={14} fill={men ? C.blush : CORAL} opacity={men ? 0.85 : 1} />
                  {g > 0.97 && (
                    <text x={bx + 35} y={base - h - 16} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={men ? C.blush : CORAL}>
                      {v.toFixed(1)}%
                    </text>
                  )}
                </g>
              );
            })}
            <text x={gx} y={base + 54} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={C.white}>
              {['20s', '30s', '40s', '50+'][i]}
            </text>
          </g>
        ))}
        <g fontFamily="Poppins" fontWeight={700} fontSize={30}>
          <rect x={300} y={1432} width={30} height={30} rx={8} fill={CORAL} />
          <text x={342} y={1458} fill={CORAL}>WOMEN</text>
          <rect x={590} y={1432} width={30} height={30} rx={8} fill={C.blush} opacity={at(s, tMen, 0.4, 0.2) * 0.85 + 0.15} />
          <text x={632} y={1458} fill={C.blush} opacity={at(s, tMen, 0.4, 0.2) * 0.85 + 0.15}>MEN</text>
        </g>
      </g>
      <CiteB text="Collier et al., J Am Acad Dermatol, 2008 · self-reported" k={inK} y={1560} />
    </SvgA>
  );
};

// ---------- oil droplets rising in a follicle canal ----------
const OilRise: React.FC<{s: number; x: number; y0: number; y1: number; rate: number; k: number; n?: number}> = ({s, x, y0, y1, rate, k, n = 7}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {Array.from({length: n}).map((_, i) => {
        const ph = (s * rate + i / n) % 1;
        const r = 11 * (1 - 0.3 * ph);
        return <circle key={i} cx={x + Math.sin(ph * 7 + i) * 6} cy={mix(y0, y1, ph)} r={r} fill="url(#globule)" />;
      })}
    </g>
  ) : null;

// hormone messengers travelling from the vessel to the gland
const Messengers: React.FC<{s: number; k: number; tx: number; ty: number; vy: number; n?: number; rate?: number}> = ({s, k, tx, ty, vy, n = 10, rate = 0.45}) =>
  k > 0.01 ? (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const ph = (s * rate + rand(i * 7)) % 1;
        const x0 = 80 + rand(i * 3) * 920;
        const x = mix(x0, tx, ease(ph));
        const y = mix(vy, ty, ease(ph)) + Math.sin(ph * 6 + i) * 14;
        return (
          <g key={i} opacity={k * Math.sin(ph * Math.PI)}>
            <circle cx={x} cy={y} r={30} fill={CORAL} opacity={0.3} filter="url(#blur4)" />
            <circle cx={x} cy={y} r={13} fill={CORAL} />
            <circle cx={x - 4} cy={y - 4} r={4} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
    </g>
  ) : null;

// gland glow + pump rings
const GlandPump: React.FC<{s: number; x: number; y: number; power: number; k?: number}> = ({s, x, y, power, k = 1}) => {
  const ph = (s * (0.8 + 1.6 * power)) % 1;
  return (
    <g opacity={k}>
      <circle cx={x} cy={y} r={120 + 30 * power} fill={C.goldHot} opacity={0.18 + 0.25 * power} filter="url(#blur30)" />
      <circle cx={x} cy={y} r={60 + 90 * ph} fill="none" stroke={C.goldHot} strokeWidth={5} opacity={(1 - ph) * (0.35 + 0.5 * power)} />
    </g>
  );
};

// =============== D: oil glands = tiny pumps; hormones = messengers ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tRet = cue('retire');
  const tPump = cue('taps,');
  const tHorm = cue('hormones', 3);
  const tUp = cue('up.', 3);
  const top = 720;
  const epi = 200;
  const fx = 540;
  const gx = fx + 80;
  const gy = top + epi + 130;
  const vy = top + epi + 330;
  const push = 1.04 + 0.08 * ease(prog(s, t0, S(4)));
  const power = 0.25 + 0.75 * at(s, tUp, 0.4, 0.4);
  const msgK = at(s, tHorm, 0.3, 0.4);
  const dial = mix(0, -70, clamp((power - 0.25) / 0.75));
  return (
    <SvgA cam={camZoom(push, 560, 1050)}>
      <Bg s={s} seed={31} glow={0.3} bokeh={C.goldHot} />
      <SkinSection s={s} top={top} epi={epi} seed={41} follicles={[fx]} />
      <GlandPump s={s} x={gx} y={gy} power={power} k={at(s, t0 + 0.2, 0.4, 0.4)} />
      <OilRise s={s} x={fx} y0={gy} y1={top + 10} rate={0.35 + 0.9 * power} k={at(s, t0 + 0.4, 0.4, 0.4)} />
      <Messengers s={s} k={msgK} tx={gx} ty={gy} vy={vy} rate={0.5} n={16} />
      <Chip x={850} y={gy} k={at(s, t0 + 0.5, 0.3, 0.4)} text="OIL GLAND" color={C.goldHot} size={30} />
      {/* the oil tap: handle turns up, the stream thickens */}
      <g transform={`translate(300 640) scale(${0.85 + 0.15 * at(s, tPump, 0.4, 0.3)})`} opacity={at(s, tPump, 0.4, 0.3)}>
        <circle r={130} fill="rgba(23,10,16,0.8)" stroke={C.goldHot} strokeWidth={4} />
        <rect x={-70} y={-40} width={90} height={40} rx={14} fill="url(#steelG)" />
        <path d="M20 -40 L 46 -40 C 70 -40 76 -20 76 0 L 76 14 L 52 14 L 52 2 C 52 -10 48 -16 40 -16 L 20 -16 Z" fill="url(#steelG)" />
        <rect x={-36} y={-62} width={20} height={24} rx={4} fill="url(#steelG)" />
        <g transform={`rotate(${dial} -26 -66)`}>
          <rect x={-76} y={-76} width={100} height={20} rx={10} fill={C.goldHot} />
        </g>
        <rect x={64 - 4 - 8 * power} y={14} width={8 + 16 * power} height={70} rx={6} fill="url(#globule)" opacity={0.95} />
        {[0, 1, 2].map((i) => {
          const ph = (s * (1 + 2 * power) + i / 3) % 1;
          return <circle key={i} cx={64} cy={90 + ph * 22} r={6 + 6 * power} fill={C.goldHot} opacity={1 - ph} />;
        })}
        <text y={-86} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.goldHot}>OIL TAP</text>
      </g>
      <Chip x={W / 2} y={1640} k={at(s, tRet, 0.3, 0.3) * (1 - at(s, tHorm - 0.4, 0.1, 0.1))} text="STILL ACTIVE IN ADULTS" color={C.goldHot} size={36} />
      <CiteB text="American Academy of Dermatology" k={at(s, tRet, 0.3, 0.3)} y={1745} />
      <Chip x={W / 2} y={1640} k={msgK} text="HORMONE MESSENGERS" color={CORAL} size={38} />
    </SvgA>
  );
};

// =============== E: oil + dead cells pile up → the pore plugs like a blocked drain; stress ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tPile = cue('pile');
  const tPlug = cue('plugs,');
  const tDrain = cue('drain.');
  const tStress = cue('Stress');
  const top = 720;
  const epi = 200;
  const fx = 540;
  const gx = fx + 80;
  const gy = top + epi + 130;
  const push = 1.18 + 0.1 * ease(prog(s, t0, S(5)));
  const pile = ease(prog(s, t0 + 0.2, tPlug));
  const plug = at(s, tPlug, 0.2, 0.4);
  const swell = ease(prog(s, tPlug + 0.2, tDrain + 0.6));
  const stress = at(s, tStress, 0.2, 0.4);
  const y0 = surfY(fx, top);
  const drainK = at(s, tDrain, 0.4, 0.3);
  return (
    <>
      <SvgA cam={camZoom(push, 560, 980)}>
        <Bg s={s} seed={33} glow={0.3} bokeh={C.goldHot} />
        <SkinSection s={s} top={top} epi={epi} seed={41} follicles={[fx]} flush={0.25 * swell + 0.5 * stress} />
        <GlandPump s={s} x={gx} y={gy} power={0.5 + 0.5 * stress} />
        <OilRise s={s} x={fx} y0={gy} y1={y0 + 120 * pile + 10} rate={0.6 + 0.6 * stress} k={1 - 0.6 * plug} />
        {/* pile-up: oil globules and dead-cell flakes packing the canal from the top down */}
        {Array.from({length: 16}).map((_, i) => {
          const k = clamp(pile * 1.4 - (i / 16) * 0.9);
          if (k < 0.02) return null;
          const yy = y0 + 18 + (i % 8) * 17;
          const xx = fx + (rand(i * 5) - 0.5) * 34;
          return i % 2 === 0 ? (
            <circle key={i} cx={xx} cy={yy} r={10 * k} fill="url(#globule)" />
          ) : (
            <rect key={i} x={xx - 15} y={yy - 6} width={30 * k} height={12} rx={5} fill="#FFF1EC" stroke="#D9A9A8" strokeWidth={2} transform={`rotate(${(rand(i) - 0.5) * 50} ${xx} ${yy})`} />
          );
        })}
        {/* the plug cap at the opening */}
        {plug > 0.01 && (
          <g opacity={plug}>
            <ellipse cx={fx} cy={y0 + 6} rx={46 * plug} ry={22 * plug} fill="#FBEFD9" stroke="#C99A5A" strokeWidth={3} />
            <ellipse cx={fx - 10} cy={y0} rx={14} ry={6} fill="#fff" opacity={0.8} />
          </g>
        )}
        {/* swelling under the plug */}
        {swell > 0.01 && (
          <g opacity={swell}>
            <ellipse cx={fx} cy={y0 + 110} rx={120 + 40 * stress} ry={150 + 30 * stress} fill="url(#redG)" opacity={0.55 + 0.3 * stress} />
            <path d={`M${fx - 150} ${y0 + 2} Q ${fx} ${y0 - 70 * swell - 20 * stress} ${fx + 150} ${y0 + 2}`} fill="#E2737D" opacity={0.85} />
            <ellipse cx={fx} cy={y0 - 40 * swell} rx={30} ry={14} fill="#FBEFD9" opacity={0.9 * plug} />
          </g>
        )}
        <Messengers s={s} k={stress} tx={gx} ty={gy} vy={top + epi + 330} n={14} rate={0.8} />
      </SvgA>
      <SvgA>
        <Chip x={W / 2} y={1640} k={at(s, tPile, 0.3, 0.3) * (1 - at(s, tPlug - 0.2, 0.1, 0.1))} text="OIL + DEAD CELLS" color={C.goldHot} size={38} />
        <Chip x={W / 2} y={1640} k={at(s, tPlug - 0.1, 0.1, 0.2) * (1 - at(s, tStress - 0.2, 0.1, 0.1))} text="PLUGGED PORE" color={CORAL} size={40} />
        <Chip x={W / 2} y={1640} k={at(s, tStress - 0.1, 0.1, 0.2)} text="STRESS CAN MAKE IT WORSE" color={CORAL} size={36} />
        {drainK > 0.01 && (
          <g transform={`translate(830 600) scale(${0.85 + 0.15 * drainK})`} opacity={drainK}>
            <circle r={120} fill="rgba(23,10,16,0.82)" stroke={CORAL} strokeWidth={5} />
            <circle r={70} fill="#8FA4B6" stroke="#E7EEF5" strokeWidth={8} />
            {[-40, -20, 0, 20, 40].map((d) => (
              <rect key={d} x={d - 4} y={-52} width={8} height={104} rx={4} fill="#3E4B58" />
            ))}
            <ellipse cx={0} cy={4} rx={54} ry={30} fill="#FBEFD9" stroke="#C99A5A" strokeWidth={3} />
            <path d="M-90 -90 L 90 90" stroke={CORAL} strokeWidth={12} strokeLinecap="round" />
            <text y={164} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white}>BLOCKED DRAIN</text>
          </g>
        )}
        {stress > 0.01 && (
          <g transform={`translate(250 600) scale(${0.85 + 0.15 * stress})`} opacity={stress}>
            <circle r={120} fill="rgba(23,10,16,0.82)" stroke={CORAL} strokeWidth={5} />
            <path d="M18 -80 L -40 10 L 0 10 L -20 80 L 46 -14 L 6 -14 L 30 -80 Z" fill={CORAL} />
            <text y={164} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white}>STRESS</text>
          </g>
        )}
      </SvgA>
    </>
  );
};

// ---------- product props ----------
const Jar: React.FC<{x: number; y: number; k: number; tilt: number}> = ({x, y, k, tilt}) => (
  <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${0.85 + 0.15 * k})`} opacity={k}>
    <rect x={-110} y={-30} width={220} height={130} rx={30} fill="url(#tubeG)" stroke="#C9A3AF" strokeWidth={3} />
    <rect x={-120} y={-74} width={240} height={56} rx={18} fill={C.plum} />
    <rect x={-70} y={10} width={140} height={46} rx={12} fill="#fff" opacity={0.7} />
    <text y={42} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum}>RICH</text>
  </g>
);
const Dropper: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <g transform={`translate(${x} ${y}) rotate(14) scale(${0.85 + 0.15 * k})`} opacity={k}>
    <rect x={-60} y={-60} width={120} height={180} rx={34} fill="#E8A94C" opacity={0.9} stroke="#FFE3A8" strokeWidth={3} />
    <rect x={-40} y={-30} width={22} height={120} rx={11} fill="#fff" opacity={0.35} />
    <rect x={-26} y={-120} width={52} height={64} rx={10} fill={C.plum} />
    <ellipse cx={0} cy={-128} rx={34} ry={20} fill="#5B3646" />
    <text y={70} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum}>OIL</text>
  </g>
);
const Person: React.FC<{x: number; y: number; sc: number; k: number}> = ({x, y, sc, k}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <circle cy={-70} r={58} fill={C.blush} />
    <path d="M-90 90 C -90 10 -50 -6 0 -6 C 50 -6 90 10 90 90 Z" fill={C.blush} opacity={0.9} />
    {[[-22, -80], [24, -60], [-10, -46]].map(([dx, dy], i) => (
      <circle key={i} cx={dx} cy={dy} r={9 * k} fill={CORAL} />
    ))}
  </g>
);

// =============== F: products add to the plug (a lid), and it runs in families ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tCream = cue('creams');
  const tHair = cue('hair');
  const tLid = cue('lid.');
  const tFam = cue('acne', 5) + 0.15;
  const top = 1020;
  const epi = 190;
  const fols = [300, 780];
  const push = 1.03 + 0.06 * ease(prog(s, t0, S(6)));
  const jar = at(s, tCream, 0.4, 0.3);
  const drop = at(s, tHair, 0.4, 0.3);
  const lid = ease(prog(s, tLid - 0.7, tLid + 0.2));
  const fam = at(s, tFam, 0.5, 0.3);
  const prodK = 1 - ease(prog(s, tFam - 0.9, tFam - 0.45));
  return (
    <SvgA cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} glow={0.3} bokeh={C.goldHot} cy={800} />
      <SkinSection s={s} top={top} epi={epi} seed={52} follicles={fols} />
      {fols.map((x, i) => (
        <ellipse key={i} cx={x} cy={surfY(x, top) + 6} rx={34} ry={16} fill="#FBEFD9" stroke="#C99A5A" strokeWidth={3} opacity={0.5 + 0.5 * lid} />
      ))}
      <g opacity={prodK}>
        <Jar x={300} y={720} k={Math.max(0.7 * at(s, t0, 0.3, 0.4), jar)} tilt={-18 * jar} />
        <Dropper x={780} y={700} k={Math.max(0.7 * at(s, t0, 0.3, 0.4), drop)} />
        {jar > 0.5 &&
          [0, 1, 2].map((i) => {
            const ph = (s * 0.7 + i / 3) % 1;
            return <ellipse key={i} cx={360 + i * 14} cy={mix(800, top - 30, ph)} rx={26} ry={18} fill="#FFF7F2" opacity={(1 - ph * 0.6) * (1 - lid)} />;
          })}
        {drop > 0.5 &&
          [0, 1, 2, 3].map((i) => {
            const ph = (s * 0.9 + i / 4) % 1;
            return <circle key={i} cx={800} cy={mix(830, top - 30, ph)} r={12} fill="url(#globule)" opacity={(1 - ph * 0.5) * (1 - lid)} />;
          })}
      </g>
      {lid > 0.01 && (
        <g opacity={lid} transform={`translate(0 ${(1 - lid) * -120})`}>
          <rect x={-60} y={top - 46} width={W + 120} height={44} rx={22} fill="#F6D9A0" opacity={0.85} />
          <rect x={-60} y={top - 46} width={W + 120} height={10} rx={5} fill="#fff" opacity={0.7} />
          <rect x={-200 + ((s * 300) % 1400)} y={top - 46} width={160} height={44} fill="#fff" opacity={0.35} filter="url(#blur4)" />
        </g>
      )}
      {fam > 0.01 && (
        <g opacity={fam} transform={`translate(0 ${(1 - fam) * 40})`}>
          <rect x={200} y={560} width={680} height={330} rx={44} fill="rgba(23,10,16,0.6)" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
          <path d="M360 640 L 360 600 L 720 600 L 720 640 M540 600 L 540 680" stroke={C.blush} strokeWidth={4} opacity={0.6} fill="none" />
          <Person x={360} y={760} sc={0.9} k={fam} />
          <Person x={720} y={760} sc={0.9} k={fam} />
          <Person x={540} y={800} sc={0.62} k={fam} />
        </g>
      )}
      <Chip x={W / 2} y={1640} k={at(s, t0 + 0.3, 0.4, 0.3) * (1 - at(s, tLid - 0.3, 0.1, 0.1))} text="PRODUCTS CAN ADD TO THE PLUG" color={C.goldHot} size={34} />
      <Chip x={W / 2} y={1640} k={at(s, tLid - 0.2, 0.1, 0.2) * (1 - fam)} text="LIKE A LID" color={C.goldHot} size={40} />
      <Chip x={W / 2} y={1640} k={fam} text="CAN RUN IN FAMILIES" color={CORAL} size={38} />
      <CiteB text="American Academy of Dermatology · Mayo Clinic" k={at(s, t0 + 0.5, 0.4, 0.3)} y={1745} />
    </SvgA>
  );
};

// ---------- fix tiles ----------
const FixTile: React.FC<{x: number; y: number; k: number; label: string; children: React.ReactNode}> = ({x, y, k, label, children}) => (
  <g transform={`translate(${x} ${y}) scale(${0.9 + 0.1 * k})`} opacity={Math.max(0.4, k)}>
    <circle r={200} fill={C.goldHot} opacity={0.16 * k} filter="url(#blur30)" />
    <circle r={115} fill="rgba(23,10,16,0.72)" stroke={k > 0.5 ? CORAL : 'rgba(238,221,226,0.4)'} strokeWidth={4} />
    {children}
    <text y={172} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.white} letterSpacing={1}>
      {label}
    </text>
  </g>
);

// =============== G: the fix — check labels, simple + steady, dermatologist ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tNC = cue('non-comedogenic');
  const tOF = cue('oil-free.');
  const tSimple = cue('gently,');
  const tSwitch = cue('switch');
  const tDerm = cue('dermatologist.');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const c1 = at(s, tNC, 0.3, 0.3);
  const c2 = at(s, tOF, 0.3, 0.3);
  const k1 = at(s, tSimple, 0.4, 0.3);
  const k2 = at(s, tDerm, 0.5, 0.3);
  const bot = at(s, t0, 0.2, 0.5);
  const rows: [string, string, number, number][] = [
    ['NON-', 'COMEDOGENIC', c1, -60],
    ['OIL-FREE', '', c2, 70],
  ];
  return (
    <SvgA cam={camZoom(push, 540, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <RealPlane s={s} seed={7} fx={{film: 0.5 * k1, filmSheen: prog(s, tSimple, S(7))}} />
      <g transform={`translate(540 ${700 + (1 - bot) * 60})`} opacity={bot}>
        <circle r={300} fill={C.goldHot} opacity={0.18} filter="url(#blur30)" />
        <rect x={-175} y={-190} width={350} height={380} rx={60} fill="url(#tubeG)" stroke="#C9A3AF" strokeWidth={4} />
        <rect x={-50} y={-270} width={100} height={84} rx={16} fill={C.plum} />
        <rect x={-150} y={-110} width={300} height={250} rx={24} fill="#fff" opacity={0.88} />
        {rows.map(([a, b, k, y], i) => (
          <g key={i} transform={`translate(0 ${y})`}>
            <text x={-130} y={b ? -6 : 12} fontFamily="Poppins" fontWeight={700} fontSize={b ? 28 : 34} fill={C.plum}>{a}</text>
            {b && <text x={-136} y={28} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.plum}>{b}</text>}
            <g transform={`translate(${b ? 118 : 110} ${b ? -22 : 0})`} opacity={k}>
              <circle r={26} fill={CORAL} />
              <path d="M-11 0 L -3 9 L 13 -9" stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </g>
        ))}
      </g>
      <FixTile x={340} y={1270} k={k1} label="WASH GENTLY">
        {[[-34, 10, 30], [18, -18, 36], [36, 30, 22], [-8, 44, 16]].map(([bx, by, br], i) => (
          <g key={i} transform={`translate(0 ${Math.sin(s * 2 + i) * 5})`}>
            <circle cx={bx} cy={by} r={br} fill="rgba(255,255,255,0.25)" stroke="#fff" strokeWidth={3} />
            <circle cx={bx - br * 0.35} cy={by - br * 0.35} r={br * 0.2} fill="#fff" />
          </g>
        ))}
      </FixTile>
      <FixTile x={740} y={1270} k={k2} label="DERMATOLOGIST">
        <g stroke={C.blush} strokeWidth={8} fill="none" strokeLinecap="round">
          <path d="M-40 -50 L -40 0 C -40 40 40 40 40 0 L 40 -50" />
          <path d="M0 30 L 0 50 C 0 70 50 70 50 40" />
        </g>
        <circle cx={50} cy={34} r={12} fill={CORAL} />
      </FixTile>
      <Chip x={W / 2} y={1640} k={at(s, t0 + 0.1, 0.3, 0.3) * (1 - at(s, tSwitch - 0.3, 0.1, 0.1))} text="CHECK THE LABEL" color={CORAL} size={40} />
      <Chip x={W / 2} y={1640} k={at(s, tSwitch - 0.2, 0.1, 0.2) * (1 - at(s, tDerm - 1.2, 0.1, 0.1))} text="DON'T SWITCH TOO OFTEN" color={C.goldHot} size={36} />
      <Chip x={W / 2} y={1640} k={at(s, tDerm - 1.1, 0.1, 0.2)} text="NOTHING HELPS? ASK A DERM" color={C.white} size={36} />
      <CiteB text="American Academy of Dermatology" k={bot} y={1745} />
    </SvgA>
  );
};

// =============== H: loop — the mirror again, still listening to hormones; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tOut = cue('outgrow');
  const tListen = cue('listening');
  const tGlowi = cue('Glowi');
  const push = 1.02 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const calm = ease(prog(s, t0 + 0.3, tOut + 0.6));
  const bumps = BUMPS.map((_, i) => (i < 3 ? 1 - 0.55 * calm : 1 - calm));
  const msg = at(s, tListen, 0.4, 0.5);
  const scan = prog(s, tListen + 0.9, tGlowi - 0.05);
  const pts: [number, number][] = [
    [400, 1000], [680, 1000], [470, 1180], [610, 1180], [540, 1300], [420, 1380], [660, 1380], [540, 860], [360, 1200], [720, 1200], [540, 1480],
  ];
  return (
    <>
      <SvgA cam={camZoom(push, 540, 1080)}>
        <Bg s={s} seed={4} glow={0.55} bokeh={CORAL} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <MirrorFace id="fH" s={s} x={540} y={1060} sc={1} bumps={bumps} scan={scan} msg={msg} glint={prog(s, t0, t0 + 2.6)} />
          <Nodes pts={pts} k={at(s, tListen + 1.4, 0.3, 0.3)} />
          <Chip x={W / 2} y={1640} k={at(s, tOut, 0.4, 0.3) * (1 - at(s, tListen - 0.3, 0.1, 0.1))} text="NOT A FAILURE" color={CORAL} size={40} />
          <Chip x={W / 2} y={1640} k={at(s, tListen - 0.2, 0.1, 0.2)} text="HORMONES · STRESS · PRODUCTS" color={CORAL} size={34} />
        </g>
      </SvgA>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
