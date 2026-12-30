import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, mix} from './kit';

// topic accent: stretch-mark violet-pink; scar silver
const STR = '#C97BB0';
const SIL = '#EDE6EE';
const SvgM: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={STR} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const cmix = (a: string, b: string, k: number) => {
  const pa = hex(a);
  const pb = hex(b);
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(k))).join(',')})`;
};

// stretch-mark streaks: slightly curved, indented bands. col: 0 pink, 1 purple, 2 silver
const streakCol = (stage: number) => (stage < 1 ? cmix('#E58FA2', '#9B4E8C', stage) : cmix('#9B4E8C', '#F1E9EE', stage - 1));
const Marks: React.FC<{cx: number; cy: number; k: number; stage: number; sc?: number; n?: number; seed?: number; o?: number}> = ({cx, cy, k, stage, sc = 1, n = 6, seed = 1, o = 1}) =>
  k > 0.01 ? (
    <g transform={`translate(${cx} ${cy}) scale(${sc}) rotate(-16)`} opacity={o}>
      {Array.from({length: n}).map((_, i) => {
        const y = (i - (n - 1) / 2) * 62 + (rand(i + seed) - 0.5) * 18;
        const L = 300 + rand(i * 3 + seed) * 180;
        const grow = clamp(k * 1.4 - i * 0.07);
        if (grow <= 0.01) return null;
        const len = L * grow;
        const x0 = -L / 2 + (rand(i * 5 + seed) - 0.5) * 80;
        const bend = 18 + rand(i * 7 + seed) * 20;
        const w = 16 + rand(i * 11 + seed) * 14;
        // tapered band along a quadratic curve
        const N = 24;
        const pt = (u: number) => {
          const x = x0 + u * len;
          const yy = y - 4 * bend * u * (1 - u) + 4 * u;
          return [x, yy];
        };
        const top: string[] = [];
        const bot: string[] = [];
        for (let j = 0; j <= N; j++) {
          const u = j / N;
          const [x, yy] = pt(u);
          const hw = (w / 2) * Math.pow(Math.sin(Math.PI * u), 0.55) * (0.85 + 0.15 * Math.sin(u * 17 + i));
          top.push(`${x.toFixed(1)} ${(yy - hw).toFixed(1)}`);
          bot.unshift(`${x.toFixed(1)} ${(yy + hw).toFixed(1)}`);
        }
        const band = `M${top.join(' L ')} L ${bot.join(' L ')} Z`;
        const mid = Array.from({length: N + 1}).map((__, j) => pt(j / N)).map(([x, yy], j) => `${j ? 'L' : 'M'}${x.toFixed(1)} ${yy.toFixed(1)}`).join(' ');
        const col = streakCol(stage);
        return (
          <g key={i}>
            <path d={band} fill={col} opacity={0.28} filter="url(#blur12)" transform="scale(1 1.6)" style={{transformOrigin: `${x0 + len / 2}px ${y}px`}} />
            <path d={band} fill={col} opacity={stage > 1.5 ? 0.75 : 0.62} filter="url(#blur4)" />
            <path d={mid} stroke="#6E3248" strokeWidth={2} fill="none" opacity={stage > 1.5 ? 0.12 : 0.28} />
            <path d={mid} stroke="#FFFFFF" strokeWidth={w * 0.18} fill="none" strokeLinecap="round" opacity={0.22} transform={`translate(0 ${-w * 0.25})`} />
            {Array.from({length: 9}).map((__, j) => {
              const u = 0.1 + (j / 8) * 0.8;
              const [xx, yy] = pt(u);
              const hw = (w / 2) * Math.pow(Math.sin(Math.PI * u), 0.55);
              return <path key={j} d={`M${xx - 3} ${yy - hw * 0.8} q 5 ${hw * 0.8} 0 ${hw * 1.6}`} stroke="#6E3248" strokeWidth={1.5} fill="none" opacity={0.3} />;
            })}
          </g>
        );
      })}
    </g>
  ) : null;

// knitted collagen net
const Net: React.FC<{s: number; cx: number; cy: number; w: number; h: number; stretch: number; tear: number; patch?: number; patchCol?: string; k?: number}> = ({s, cx, cy, w, h, stretch, tear, patch = 0, patchCol = STR, k = 1}) => {
  const sx = 1 + 0.35 * stretch;
  const rows = 9;
  const cols = 9;
  const torn = (r: number, c: number) => tear > 0 && Math.abs(c - 4) <= 1 && r >= 2 && r <= 6 && rand(r * 13 + c) < 0.85;
  const lines: React.ReactNode[] = [];
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = cx + ((c / cols - 0.5) * w) * sx;
      const x1 = cx + (((c + 1) / cols - 0.5) * w) * sx;
      const y = cy + (r / rows - 0.5) * h + Math.sin(s * 1.5 + r + c) * 3 * (1 - stretch);
      const wav = 14 * (1 - 0.8 * stretch);
      const t = torn(r, c) ? ease(clamp(tear * 1.6 - rand(r + c * 7) * 0.6)) : 0;
      const gap = t * 28;
      const mid = (x0 + x1) / 2;
      lines.push(
        <g key={`h${r}-${c}`}>
          <path d={`M${x0} ${y} Q ${(x0 + mid) / 2} ${y - wav} ${mid - gap} ${y + t * 10}`} stroke="#F3DCC8" strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d={`M${mid + gap} ${y + t * 10} Q ${(mid + x1) / 2} ${y + wav} ${x1} ${y}`} stroke="#F3DCC8" strokeWidth={9} fill="none" strokeLinecap="round" />
          {t > 0.2 && t < 0.9 && <circle cx={mid} cy={y} r={20 * (1 - t) + 6} fill={C.goldHot} opacity={0.8 * (1 - t)} />}
        </g>,
      );
    }
  }
  for (let c = 0; c <= cols; c++) {
    const x = cx + ((c / cols - 0.5) * w) * sx;
    lines.push(<path key={`v${c}`} d={`M${x} ${cy - h / 2} C ${x + 14} ${cy - h / 6} ${x - 14} ${cy + h / 6} ${x} ${cy + h / 2}`} stroke="#E8C4B8" strokeWidth={6} fill="none" opacity={0.75} />);
  }
  return (
    <g opacity={k}>
      {lines}
      {patch > 0.01 && (
        <g opacity={patch}>
          {Array.from({length: 10}).map((_, i) => {
            const y = cy - h * 0.28 + i * (h * 0.56) / 9;
            const half = (w / cols) * 1.4 * sx * patch;
            return <line key={i} x1={cx - half} y1={y} x2={cx + half} y2={y} stroke={patchCol} strokeWidth={10} strokeLinecap="round" />;
          })}
        </g>
      )}
    </g>
  );
};

// big skin close-up (opening + loop)
const Patch: React.FC<{s: number; marks: number; stage: number; cream?: number; scan?: number}> = ({s, marks, stage, cream = 0, scan = 0}) => (
  <g>
    <SkinMacro cx={540} cy={1200} r={0} shape="rect" w={1300} h={1600} seed={11} rim="rgba(0,0,0,0)" />
    <rect x={-200} y={380} width={W + 400} height={240} fill="url(#topFade)" />
    <ellipse cx={720} cy={900} rx={420} ry={200} fill="#FFF3EC" opacity={0.3} filter="url(#blur30)" />
    <Marks cx={540} cy={1140} k={marks} stage={stage} sc={1.25} n={6} seed={3} />
    {cream > 0.01 && (
      <g opacity={cream}>
        <path d={`M${250} 1320 C 400 ${1180 - 40 * Math.sin(s * 2)} 650 1300 ${250 + 600 * clamp(cream * 1.3)} 1200`} stroke="#FFFDF8" strokeWidth={70} fill="none" strokeLinecap="round" opacity={0.6} filter="url(#blur4)" />
        <path d={`M${250} 1320 C 400 ${1180 - 40 * Math.sin(s * 2)} 650 1300 ${250 + 600 * clamp(cream * 1.3)} 1200`} stroke="#FFFFFF" strokeWidth={26} fill="none" strokeLinecap="round" opacity={0.7} />
      </g>
    )}
    {scan > 0 && scan < 1 && (
      <g>
        <rect x={-60} y={520 + 1150 * scan - 3} width={W + 120} height={6} fill={C.blush} />
        <rect x={-60} y={520 + 1150 * scan - 60} width={W + 120} height={120} fill={C.blush} opacity={0.3} filter="url(#blur12)" />
      </g>
    )}
  </g>
);
const TopFade = () => (
  <defs>
    <linearGradient id="topFade" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={C.plumDeep} stopOpacity="1" />
      <stop offset="1" stopColor={C.plumDeep} stopOpacity="0" />
    </linearGradient>
  </defs>
);

// cream jar
const Jar: React.FC<{x: number; y: number; sc?: number; label?: string}> = ({x, y, sc = 1, label = 'CREAM'}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={70} rx={130} ry={24} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <rect x={-120} y={-40} width={240} height={110} rx={26} fill="#F4E6D6" stroke="#D2B9A4" strokeWidth={4} />
    <rect x={-128} y={-82} width={256} height={52} rx={18} fill={C.plum} stroke={C.blush} strokeWidth={3} />
    <text y={30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={label.length > 8 ? 22 : 30} fill="#8A5A44" letterSpacing={label.length > 8 ? 1 : 3}>
      {label}
    </text>
  </g>
);

// =============== A: hook — cream every day, the marks stay ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tSt = cue('stretch');
  const tCr = cue('cream');
  const push = 1.0 + 0.08 * ease(prog(s, 0, 3.8));
  const marks = 0.55 + 0.45 * ease(prog(s, -0.2, tSt + 0.5));
  const cream = ease(prog(s, tCr - 0.3, tCr + 0.6)) * (1 - ease(prog(s, tCr + 0.9, tCr + 1.6)));
  return (
    <SvgM cam={camZoom(push, 540, 1150)}>
      <TopFade />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      <Patch s={s} marks={marks} stage={0.6} cream={cream} />
      <g opacity={ease(prog(s, tCr - 0.4, tCr + 0.2))}>
        <Jar x={800} y={1600} sc={0.9} />
      </g>
      <Chip x={300} y={1610} k={ease(prog(s, tCr + 0.2, tCr + 0.6))} text="EVERY DAY" color={C.white} size={32} />
    </SvgM>
  );
};

// =============== B: not on the surface — deeper, in the dermis ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSu = cue('surface.');
  const tDe = cue('deeper,');
  const tDm = cue('dermis.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const film = ease(prog(s, tSu - 0.6, tSu));
  const deep = ease(prog(s, tDe - 0.3, tDm + 0.3));
  const TOP = 860;
  return (
    <SvgM cam={`${camZoom(push, 540, 1100)} translate(0 ${-140 * deep})`}>
      <rect x={-200} y={-400} width={W + 400} height={H + 800} fill={C.plumDeep} />
      <circle cx={540} cy={640} r={500} fill={C.plum} opacity={0.6} filter="url(#blur30)" />
      <SkinSection s={s} top={TOP} epi={200} seed={8} bottom={H + 400} />
      <rect x={-60} y={TOP - 30} width={W + 120} height={36} rx={18} fill="#FFFDF8" opacity={0.8 * film} />
      <text x={56} y={TOP - 60} fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.white} letterSpacing={3} opacity={film}>
        CREAM SITS UP HERE
      </text>
      <g opacity={deep}>
        <rect x={-60} y={TOP + 220} width={W + 120} height={560} fill={STR} opacity={0.16} />
        <rect x={-60} y={TOP + 220} width={W + 120} height={560} fill="none" stroke={STR} strokeWidth={6} strokeDasharray="22 14" />
        <text x={56} y={TOP + 290} fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.white} letterSpacing={4}>
          DERMIS
        </text>
        <path d={`M940 ${TOP - 40} L 940 ${TOP + 260}`} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
        <path d={`M912 ${TOP + 228} L 940 ${TOP + 264} L 968 ${TOP + 228}`} stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <Chip x={540} y={600 + 140 * deep} k={at(s, tSu, 0.4, 0.3) * (1 - deep)} text="NOT ON THE SURFACE" color={C.white} size={32} />
      <Chip x={540} y={600 + 140 * deep} k={deep} text="IT STARTS DEEPER" color={STR} size={32} />
    </SvgM>
  );
};

// =============== C: a knitted net of collagen — stretched too fast, fibres tear ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tNet = cue('net');
  const tFa = cue('faster');
  const tTe = cue('tear.');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.5));
  const stretch = ease(prog(s, tFa - 0.4, tTe - 0.1));
  const tear = ease(prog(s, tTe - 0.6, tTe + 0.2));
  const pull = stretch * (1 - 0.3 * tear);
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#derm)" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.45} />
      <circle cx={540} cy={1100} r={560} fill={STR} opacity={0.14 + 0.12 * tear} filter="url(#blur30)" />
      <Net s={s} cx={540} cy={1100} w={760} h={720} stretch={pull} tear={tear} k={inK} />
      {/* pulling hands-arrows */}
      {[-1, 1].map((m) => (
        <g key={m} opacity={stretch} transform={`translate(${540 + m * (400 + 120 * stretch)} 1100)`}>
          <path d={`M${-m * 40} 0 L ${m * 60} 0`} stroke={C.white} strokeWidth={14} strokeLinecap="round" />
          <path d={`M${m * 30} -32 L ${m * 66} 0 L ${m * 30} 32`} stroke={C.white} strokeWidth={14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <Chip x={540} y={600} k={at(s, tNet, 0.5, 0.3) * (1 - stretch)} text="A KNITTED NET OF COLLAGEN" color={C.white} size={30} />
      <Chip x={540} y={600} k={stretch * (1 - tear)} text="STRETCHED TOO FAST" color={C.goldHot} size={32} />
      <Chip x={540} y={600} k={tear} text="FIBRES TEAR" color={STR} size={34} />
      <CiteB text="StatPearls, 2024: Striae distensae" k={inK} y={1700} />
    </SvgM>
  );
};

// =============== D: when it happens ===============
const Icon: React.FC<{x: number; y: number; k: number; hi: number; label: string; children: React.ReactNode}> = ({x, y, k, hi, label, children}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 40}) scale(${0.9 + 0.1 * k + 0.06 * hi})`} opacity={k}>
      <circle r={170} fill={STR} opacity={0.08 + 0.2 * hi} filter="url(#blur30)" />
      <circle r={115} fill="rgba(23,10,16,0.72)" stroke={hi > 0.5 ? STR : 'rgba(238,221,226,0.6)'} strokeWidth={hi > 0.5 ? 5 : 3} />
      {children}
      <rect x={-200} y={135} width={400} height={58} rx={29} fill="rgba(23,10,16,0.75)" />
      <text y={175} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={hi > 0.5 ? STR : C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  ) : null;
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tGr = cue('growth');
  const tPr = cue('pregnancy,');
  const tMu = cue('muscle');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const k = (t: number) => Math.max(inK * 0.65, ease(prog(s, t - 0.5, t + 0.1)));
  const h = (a: number, b: number) => at(s, a, 0.4, 0.1) * (1 - at(s, b, 0.4, 0.1));
  const grow = ease(prog(s, tGr - 0.3, tGr + 0.8));
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={31} cy={1080} glow={0.4} bokeh={STR} />
      {/* a skin band stretching in the middle */}
      <g transform="translate(540 1500)" opacity={inK}>
        <rect x={-300 - 80 * Math.sin(s * 1.2) ** 2} y={-40} width={600 + 160 * Math.sin(s * 1.2) ** 2} height={80} rx={40} fill="url(#epi)" />
        <Marks cx={0} cy={0} k={0.8} stage={0.5} sc={0.32} n={4} seed={7} />
        <text y={110} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={3}>
          FAST STRETCH
        </text>
      </g>
      <Icon x={540} y={800} k={k(tGr)} hi={h(tGr, tPr)} label="GROWTH SPURTS">
        <g>
          <rect x={-60} y={-70} width={24} height={140} rx={6} fill={C.blush} />
          {Array.from({length: 6}).map((_, i) => (
            <line key={i} x1={-36} y1={-60 + i * 24} x2={-20} y2={-60 + i * 24} stroke={C.plum} strokeWidth={4} />
          ))}
          <circle cx={30} cy={mix(-20, -60, grow)} r={18} fill={STR} />
          <rect x={14} y={mix(0, -40, grow)} width={32} height={mix(70, 110, grow)} rx={12} fill={STR} />
        </g>
      </Icon>
      <Icon x={290} y={1150} k={k(tPr)} hi={h(tPr, tMu)} label="PREGNANCY">
        <path d="M-10 -80 C 20 -80 30 -50 16 -30 C 70 -10 76 50 30 70 L -20 70 L -24 -20 C -40 -40 -36 -80 -10 -80 Z" fill={STR} />
      </Icon>
      <Icon x={790} y={1150} k={k(tMu)} hi={at(s, tMu, 0.4, 0.3)} label="WEIGHT / MUSCLE">
        <g>
          <rect x={-60} y={-8} width={120} height={16} rx={8} fill={C.blush} />
          <rect x={-80} y={-40} width={22} height={80} rx={8} fill={STR} />
          <rect x={58} y={-40} width={22} height={80} rx={8} fill={STR} />
        </g>
      </Icon>
    </SvgM>
  );
};

// =============== E: patched like a scar — pink/purple, then silver ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSc = cue('scar.');
  const tPu = cue('purple');
  const tSi = cue('silver');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const patch = ease(prog(s, t0 + 0.3, tSc + 0.3));
  const stage = 0.2 + 0.8 * ease(prog(s, tPu - 0.6, tPu + 0.3)) + ease(prog(s, tSi - 0.6, tSi + 0.6));
  const surf = ease(prog(s, tPu - 1.0, tPu - 0.3));
  const time = prog(s, tPu - 0.6, tSi + 0.8);
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <TopFade />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
      {/* net with the scar patch (fades into the surface view) */}
      <g opacity={1 - surf}>
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#derm)" opacity={0.55} />
        <Net s={s} cx={540} cy={1100} w={760} h={720} stretch={0.3} tear={1} patch={patch} patchCol={streakCol(stage)} k={inK} />
      </g>
      <g opacity={surf}>
        <Patch s={s} marks={1} stage={stage} />
        {/* timeline: months */}
        <g transform="translate(540 1620)">
          <rect x={-330} y={-50} width={660} height={100} rx={50} fill="rgba(23,10,16,0.75)" />
          <rect x={-300} y={-8} width={600} height={16} rx={8} fill="rgba(238,221,226,0.3)" />
          <rect x={-300} y={-8} width={600 * time} height={16} rx={8} fill={streakCol(stage)} />
          <circle cx={-300 + 600 * time} cy={0} r={18} fill={C.white} />
          <text x={0} y={-70} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.plum} letterSpacing={3}>
            MONTHS TO YEARS
          </text>
        </g>
      </g>
      <Chip x={540} y={600} k={at(s, tSc, 0.6, 0.3) * (1 - surf)} text="PATCHED LIKE A SCAR" color={C.white} size={32} />
      <Chip x={540} y={600} k={surf * (1 - at(s, tSi, 0.4, 0.3))} text="PINK OR PURPLE AT FIRST" color="#E0A0D0" size={30} />
      <Chip x={540} y={600} k={at(s, tSi, 0.4, 0.3)} text="THEN PALE SILVER LINES" color={SIL} size={30} />
    </SvgM>
  );
};

// =============== F: the cocoa butter trial — 44% vs 55%, could be chance ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tCo = cue('cocoa');
  const t300 = cue('300');
  const t44 = cue('44%');
  const t55 = cue('55%');
  const tCh = cue('chance.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const qK = at(s, tCo, 0.3, 0.3) * (1 - at(s, t300, 0.4, 0.2));
  const nK = at(s, t300, 0.3, 0.3);
  const a = easeOut(prog(s, t44 - 0.15, t44 + 0.45));
  const b = easeOut(prog(s, t55 - 0.15, t55 + 0.45));
  const chK = at(s, tCh, 0.4, 0.3);
  const base = 1450;
  const hMax = 640;
  const bar = (x: number, v: number, k: number, label: string, col: string, val: number) => (
    <g opacity={Math.max(0.35 * nK, k > 0 ? 1 : 0)}>
      <rect x={x - 120} y={base - hMax} width={240} height={hMax} rx={24} fill="rgba(238,221,226,0.08)" stroke="rgba(238,221,226,0.3)" strokeWidth={3} />
      <rect x={x - 120} y={base - hMax * v * k} width={240} height={hMax * v * k} rx={24} fill={col} />
      <text x={x} y={base - hMax * v * k - 30} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={64} fill={C.white} opacity={clamp(k * 2 - 0.6)}>
        {val}%
      </text>
      <text x={x} y={base + 60} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  );
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} cy={1050} glow={0.4} bokeh={STR} />
      {/* skin behind the question: cream sits on the surface */}
      <g opacity={qK * 0.9}>
        <SkinSection s={s} top={1380} epi={180} seed={12} />
        <rect x={-60} y={1350} width={W + 120} height={36} rx={18} fill="#FFFDF8" opacity={0.85} />
        <ellipse cx={540} cy={1080} rx={380} ry={300} fill={C.goldHot} opacity={0.12} filter="url(#blur30)" />
      </g>
      {/* the question: a cocoa butter jar */}
      <g opacity={qK} transform="translate(540 1020) scale(1.6)">
        <Jar x={0} y={0} label="COCOA BUTTER" />
        <text y={-150} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={90} fill={C.goldHot}>
          ?
        </text>
      </g>
      <g opacity={nK}>
        {bar(330, 0.44, a, 'COCOA BUTTER', STR, 44)}
        {bar(750, 0.55, b, 'PLAIN CREAM', '#B8A9B4', 55)}
        <text x={540} y={base + 120} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.blush} letterSpacing={3}>
          GOT STRETCH MARKS
        </text>
      </g>
      {chK > 0.01 && (
        <g transform={`translate(540 960) rotate(-8) scale(${1.4 - 0.4 * chK})`} opacity={chK}>
          <rect x={-300} y={-70} width={600} height={140} rx={24} fill="rgba(23,10,16,0.6)" stroke={C.goldHot} strokeWidth={8} />
          <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill={C.goldHot} letterSpacing={4}>
            COULD BE CHANCE
          </text>
        </g>
      )}
      <Chip x={540} y={600} k={nK} text="300 PREGNANT WOMEN" color={C.white} size={32} />
      <CiteB text="Buchanan et al., Int J Gynaecol Obstet, 2010" k={nK} y={1700} />
    </SvgM>
  );
};

// =============== G: reviews — no clear effect; cream can't reach the net ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tNo = cue('no');
  const tCr = cue('cream', 6);
  const tRe = cue('tears');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const stamp = at(s, tNo, 0.2, 0.3);
  const sect = ease(prog(s, tCr - 0.35, tCr + 0.15));
  const TOP = 900;
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={61} cy={1050} glow={0.35} bokeh={STR} />
      <g opacity={inK * (1 - sect)}>
        {Array.from({length: 6}).map((_, i) => {
          const x = 250 + (i % 3) * 290;
          const y = 900 + Math.floor(i / 3) * 400;
          const k = ease(prog(s, t0 - 0.2 + i * 0.12, t0 + 0.3 + i * 0.12));
          return (
            <g key={i} transform={`translate(${x} ${y + (1 - k) * 60}) rotate(${(rand(i) - 0.5) * 10})`} opacity={k}>
              <rect x={-110} y={-150} width={220} height={300} rx={14} fill="#FBF6F8" />
              {Array.from({length: 8}).map((_, j) => (
                <rect key={j} x={-80} y={-110 + j * 30} width={j % 3 === 2 ? 100 : 160} height={10} rx={5} fill="#BBA9B3" />
              ))}
            </g>
          );
        })}
        {stamp > 0.01 && (
          <g transform={`translate(540 1110) rotate(-12) scale(${1.5 - 0.5 * stamp})`} opacity={stamp}>
            <rect x={-280} y={-80} width={560} height={160} rx={24} fill="rgba(23,10,16,0.55)" stroke={C.uvb} strokeWidth={10} />
            <text y={-14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.uvb} letterSpacing={6}>
              NO CLEAR
            </text>
            <text y={50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={60} fill={C.uvb} letterSpacing={8}>
              EFFECT
            </text>
          </g>
        )}
      </g>
      {sect > 0.01 && (
        <g opacity={sect}>
          <SkinSection s={s} top={TOP} epi={200} seed={9} />
          <rect x={-60} y={TOP - 34} width={W + 120} height={40} rx={20} fill="#FFFDF8" opacity={0.85} />
          <g transform={`translate(0 ${TOP + 330})`}>
            <Net s={s} cx={540} cy={170} w={1000} h={360} stretch={0} tear={0} k={0.55} />
          </g>
          {[300, 540, 780].map((x, i) => {
            const d = ease(prog(s, tRe - 0.4 + i * 0.1, tRe + 0.2 + i * 0.1));
            return (
              <g key={i}>
                <path d={`M${x} ${TOP - 20} L ${x} ${TOP + 40 + 100 * d}`} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
                <g transform={`translate(${x} ${TOP + 180})`} opacity={d}>
                  <circle r={38} fill="rgba(23,10,16,0.8)" stroke={C.uvb} strokeWidth={6} />
                  <path d="M-16 -16 L 16 16 M16 -16 L -16 16" stroke={C.uvb} strokeWidth={8} strokeLinecap="round" />
                </g>
              </g>
            );
          })}
        </g>
      )}
      <Chip x={540} y={600} k={inK * (1 - sect)} text="A REVIEW OF CREAMS + OILS" color={C.white} size={30} />
      <Chip x={540} y={600} k={sect} text="CREAM ON TOP, TEARS BELOW" color={STR} size={30} />
      <CiteB text="Brennan et al., Cochrane review, 2012 (via McAvoy, Br J Gen Pract, 2013)" k={inK * (1 - sect)} y={1700} />
    </SvgM>
  );
};

// =============== H: common, fade with time, ask a dermatologist ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tCo = cue('common');
  const tFa = cue('fade');
  const tDe = cue('dermatologist.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const fade = ease(prog(s, tFa - 0.3, tFa + 1.2));
  const docK = at(s, tDe, 0.6, 0.3);
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={71} cy={1050} glow={0.4} bokeh={STR} />
      {/* a row of different bodies (abstract torsos), all with marks */}
      <g opacity={inK * (1 - 0.85 * docK)}>
        {Array.from({length: 5}).map((_, i) => {
          const x = 140 + i * 200;
          const wv = 60 + rand(i * 3) * 30;
          const k = ease(prog(s, tCo - 0.6 + i * 0.1, tCo + i * 0.1));
          const tone = ['#F2CDBF', '#D9A585', '#B97A5A', '#8E5A42', '#E8BBA8'][i];
          return (
            <g key={i} transform={`translate(${x} ${1100 + (1 - k) * 40})`} opacity={0.5 + 0.5 * k}>
              <path d={`M${-wv} -260 C ${-wv - 20} -100 ${-wv - 30} 60 ${-wv + 10} 260 L ${wv - 10} 260 C ${wv + 30} 60 ${wv + 20} -100 ${wv} -260 Z`} fill={tone} />
              <Marks cx={0} cy={60} k={1} stage={0.9 + 1.1 * fade} sc={0.26} n={4} seed={i + 2} o={0.9 - 0.4 * fade} />
            </g>
          );
        })}
      </g>
      {docK > 0.01 && (
        <g opacity={docK} transform={`translate(540 ${mix(1150, 1080, docK)}) scale(1.25)`}>
          <circle r={240} fill={STR} opacity={0.18} filter="url(#blur30)" />
          <circle r={140} fill="rgba(23,10,16,0.85)" stroke={STR} strokeWidth={5} />
          <path d="M-46 -60 L -46 0 Q -46 46 0 46 Q 46 46 46 0 L 46 -60" stroke={C.blush} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M0 46 L 0 70 Q 0 92 34 92 L 52 92" stroke={C.blush} strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={66} cy={78} r={26} fill={STR} stroke={C.blush} strokeWidth={6} />
        </g>
      )}
      <Chip x={540} y={600} k={at(s, tCo, 0.4, 0.3) * (1 - at(s, tFa, 0.3, 0.3))} text="VERY COMMON" color={C.white} size={34} />
      <Chip x={540} y={600} k={at(s, tFa, 0.3, 0.3) * (1 - docK)} text="THEY FADE WITH TIME" color={SIL} size={32} />
      <Pill x={540} y={1560} k={docK} text="ASK A DERMATOLOGIST" color={C.plum} fill={STR} size={34} />
      <CiteB text="StatPearls, 2024: Striae distensae" k={inK} y={1700} />
    </SvgM>
  );
};

// =============== I: loop — the same skin, not a fail; scan; Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tFl = cue('fail.');
  const tGr = cue('grew');
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const soft = ease(prog(s, tGr - 0.4, tGr + 0.8));
  const scan = prog(s, tGr + 0.1, tGlowi + 0.7);
  return (
    <>
      <SvgM cam={camZoom(push, 540, 1150)}>
        <TopFade />
        <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
        <Patch s={s} marks={1} stage={0.6 + 1.2 * soft} scan={scan} />
        <g opacity={0.8 * (1 - cardK)}>
          <Jar x={800} y={1600} sc={0.9} />
        </g>
        <Chip x={540} y={1450} k={at(s, tFl, 0.4, 0.3) * (1 - at(s, tGr, 0.4, 0.3))} text="NOT A SKINCARE FAIL" color={C.white} size={34} />
        <Chip x={540} y={1450} k={at(s, tGr, 0.4, 0.3) * (1 - cardK)} text="YOUR SKIN GREW FAST" color={STR} size={34} />
      </SvgM>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), S(8), end];
