import React from 'react';
import {C, W, H, clamp, ease, prog, rand} from './theme';
import {Defs, Bokeh} from './parts';
import {cue, S} from './timeline';
import {RealPlane, SkinSection} from './realskin';
import {camZoom, Pill, Label, Tile, ScanMesh, EndCard} from './common';

// accent for this topic: DNA mint; salmon-pink strand
const MINT = '#8FE3C8';
const SALMON = '#FF9E8A';

const Svg: React.FC<{children: React.ReactNode; cam?: string}> = ({children, cam}) => (
  <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{position: 'absolute', inset: 0}}>
    <Defs />
    <defs>
      <radialGradient id="mintGlow">
        <stop offset="0" stopColor={MINT} stopOpacity="0.5" />
        <stop offset="1" stopColor={MINT} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="brickG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FBE3E1" />
        <stop offset="1" stopColor="#E2AAB0" />
      </linearGradient>
      <linearGradient id="creamG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.9" />
        <stop offset="1" stopColor="#FBE6EC" stopOpacity="0.7" />
      </linearGradient>
      <linearGradient id="bottleG" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#E98FA0" />
        <stop offset="0.35" stopColor="#FFD3DA" />
        <stop offset="1" stopColor="#C46A7E" />
      </linearGradient>
      <radialGradient id="molG" cx="0.35" cy="0.3">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.5" stopColor={C.goldHot} />
        <stop offset="1" stopColor={C.gold} />
      </radialGradient>
    </defs>
    <g transform={cam}>{children}</g>
  </svg>
);

const Bg: React.FC<{s: number; seed: number; cy?: number}> = ({s, seed, cy = 1050}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} />
    <circle cx={W / 2} cy={cy} r={820} fill={C.plum} opacity={0.8} filter="url(#blur30)" />
    <ellipse cx={W / 2} cy={cy} rx={560} ry={460} fill="url(#mintGlow)" opacity={0.3} />
    <Bokeh s={s} seed={seed} o={0.5} color={MINT} />
  </g>
);

// DNA double helix between (x0,y) and (x1,y)
const Helix: React.FC<{x0: number; x1: number; y: number; amp: number; s: number; wl?: number; w?: number; o?: number; glow?: number}> = ({x0, x1, y, amp, s, wl = 220, w = 10, o = 1, glow = 1}) => {
  const n = Math.max(8, Math.floor((x1 - x0) / 8));
  const pts = (ph: number) => {
    let d = '';
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n;
      const yy = y + Math.sin(((x - x0) / wl) * Math.PI * 2 + s * 2 + ph) * amp;
      d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + yy.toFixed(1);
    }
    return d;
  };
  const rungs = Math.floor((x1 - x0) / (wl / 6));
  return (
    <g opacity={o}>
      <rect x={x0} y={y - amp - 40} width={x1 - x0} height={amp * 2 + 80} rx={amp} fill={MINT} opacity={0.12 * glow} filter="url(#blur30)" />
      {Array.from({length: rungs}).map((_, i) => {
        const x = x0 + (i + 0.5) * (wl / 6);
        const a = Math.sin(((x - x0) / wl) * Math.PI * 2 + s * 2) * amp;
        const b = Math.sin(((x - x0) / wl) * Math.PI * 2 + s * 2 + Math.PI) * amp;
        return <line key={i} x1={x} y1={y + a} x2={x} y2={y + b} stroke={i % 2 ? MINT : C.goldHot} strokeWidth={w * 0.5} opacity={0.75} />;
      })}
      <path d={pts(0)} stroke={SALMON} strokeWidth={w} fill="none" strokeLinecap="round" />
      <path d={pts(Math.PI)} stroke={MINT} strokeWidth={w} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Mol: React.FC<{x: number; y: number; r?: number; o?: number}> = ({x, y, r = 12, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2} fill={C.goldHot} opacity={0.2} filter="url(#blur4)" />
    <circle cx={x} cy={y} r={r} fill="url(#molG)" />
  </g>
);

// stratum corneum brick wall with gaps
const BH = 50;
const ROWS = 4;
const Wall: React.FC<{top: number; o?: number}> = ({top, o = 1}) => {
  const bricks: React.ReactNode[] = [];
  for (let r = 0; r < ROWS; r++)
    for (let c = -1; c < 7; c++) {
      const x = c * 184 + (r % 2) * 92;
      const y = top + r * (BH + 14);
      bricks.push(<rect key={`${r}-${c}`} x={x} y={y} width={170} height={BH} rx={14} fill="url(#brickG)" stroke="#C98A8E" strokeWidth={2} />);
    }
  return (
    <g opacity={o}>
      <rect x={-100} y={top - 8} width={W + 200} height={ROWS * (BH + 14) + 8} fill={C.gold} opacity={0.6} />
      {bricks}
    </g>
  );
};
const wallH = ROWS * (BH + 14);

// generic serum dropper bottle
const Bottle: React.FC<{x: number; y: number; sc?: number; label?: string}> = ({x, y, sc = 1, label = 'PDRN'}) => (
  <g transform={`translate(${x} ${y}) scale(${sc})`}>
    <ellipse cx={0} cy={170} rx={130} ry={24} fill="#000" opacity={0.25} filter="url(#blur12)" />
    <rect x={-95} y={-40} width={190} height={210} rx={40} fill="url(#bottleG)" />
    <rect x={-60} y={-110} width={120} height={80} rx={14} fill="#2A141E" />
    <ellipse cx={0} cy={-130} rx={46} ry={40} fill="#2A141E" />
    <rect x={-80} y={20} width={160} height={90} rx={16} fill="rgba(255,255,255,0.85)" />
    <text y={80} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={40} fill={C.plum} letterSpacing={3}>
      {label}
    </text>
    <rect x={-80} y={-30} width={22} height={180} rx={11} fill="#fff" opacity={0.35} />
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

// helix hovering over a skin floor next to a cream jar (hook + loop)
const HelixOverSkin: React.FC<{s: number; scan?: number; big?: number; stuck?: number}> = ({s, scan = 0, big = 0, stuck = 0}) => {
  const y = 800 + Math.sin(s * 1.1) * 14 + stuck * 330;
  return (
    <g>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={250} bottom={1100} seed={5} color={MINT} o={0.6} />
      <g transform="translate(0 260)">
        <RealPlane s={s} seed={4} fx={{scan}} />
      </g>
      {/* cream film on the skin */}
      <ellipse cx={W / 2} cy={1420} rx={460} ry={150} fill="url(#creamG)" opacity={0.55} />
      <ellipse cx={W / 2} cy={1420} rx={460} ry={150} fill="none" stroke="#fff" strokeWidth={3} opacity={0.3} />
      <g transform={`rotate(${-8 + Math.sin(s * 0.6) * 3} ${W / 2} ${y})`}>
        <Helix x0={170} x1={W - 170} y={y} amp={90 + 40 * big} s={s} w={14 + 6 * big} />
      </g>
    </g>
  );
};

// =============== A: hook ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tReb = cue('rebuild');
  const push = 1 + 0.08 * ease(prog(s, 0, S(1)));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <HelixOverSkin s={s} />
      <Bottle x={W / 2} y={1200} sc={0.7} label="DNA" />
      <Pill x={W / 2} y={1600} k={ease(prog(s, tReb - 0.3, tReb + 0.2))} text="SALMON DNA CREAM" color={MINT} size={30} />
    </Svg>
  );
};

// =============== B: viral K-beauty PDRN; size is the problem ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSize = cue('size');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const sz = ease(prog(s, tSize - 0.6, tSize + 0.4));
  return (
    <Svg cam={camZoom(push, W / 2, 1050)}>
      <Bg s={s} seed={13} />
      <g opacity={inK * (1 - sz)}>
        <rect x={W / 2 - 230} y={620} width={460} height={840} rx={60} fill="#1D0F16" stroke="rgba(238,221,226,0.5)" strokeWidth={5} />
        <rect x={W / 2 - 205} y={660} width={410} height={760} rx={40} fill="#3A2230" />
        <Bottle x={W / 2} y={1000} sc={1} />
        <text x={W / 2} y={1330} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={MINT} letterSpacing={3}>
          VIRAL K-BEAUTY
        </text>
        {Array.from({length: 8}).map((_, i) => {
          const ph = (s * 0.5 + i / 8) % 1;
          return <path key={i} d="M0 8 C -24 -10, -12 -30, 0 -16 C 12 -30, 24 -10, 0 8 Z" fill="#FF6B7A" transform={`translate(${W / 2 + 160 + Math.sin(ph * 6 + i) * 30} ${1380 - ph * 600}) scale(${1.4 * (1 - ph * 0.5)})`} opacity={1 - ph} />;
        })}
      </g>
      {/* size: a giant helix next to the skin's surface */}
      <g opacity={sz}>
        <Wall top={1300} />
        <g transform={`translate(${W / 2} 980) scale(${0.6 + 0.4 * sz}) translate(${-W / 2} -980)`}>
          <Helix x0={190} x1={W - 190} y={980} amp={170} s={s} w={22} />
        </g>
        {Array.from({length: 6}).map((_, i) => (
          <Mol key={i} x={160 + i * 150} y={1240 - (i % 2) * 30} r={9} />
        ))}
      </g>
      <Pill x={W / 2} y={560} k={inK * (1 - sz)} text="PDRN · SALMON DNA" color={MINT} size={32} />
      <Pill x={W / 2} y={560} k={sz} text="THE PROBLEM: SIZE" color={C.plum} fill="rgba(238,221,226,0.95)" size={32} />
    </Svg>
  );
};

// =============== C: tight wall; only small molecules slip through ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tWall = cue('wall');
  const tSmall = cue('small');
  const top = 1000;
  const push = 1.0 + 0.07 * ease(prog(s, t0 - 0.3, S(3)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const sm = ease(prog(s, tSmall - 0.5, tSmall + 0.3));
  const gaps = [87, 271, 455, 639, 823, 1007];
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={23} cy={800} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={200} seed={12} />
        <Wall top={top} />
        {/* small molecules slipping through the gaps */}
        {gaps.map((gx, i) =>
          [0, 1].map((m) => {
            const ph = (s * 0.45 + m * 0.5 + rand(i * 3) * 0.5) % 1;
            const y = top - 240 + ph * (wallH + 420);
            return <Mol key={`${i}-${m}`} x={gx + (m ? 92 : 0) * ((Math.floor(ph * 4) % 2) ? 1 : 0)} y={y} r={10} o={sm * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
          }),
        )}
      </g>
      <Label x={60} y={top + wallH + 60} text="OUTER LAYER" size={24} anchor="start" k={inK} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tWall - 0.4, tWall + 0.2)) * (1 - ease(prog(s, tSmall - 0.9, tSmall - 0.5)))} text="A TIGHT WALL" color={C.gold} size={34} />
      <Pill x={W / 2} y={620} k={ease(prog(s, tSmall - 0.5, tSmall - 0.1))} text="ONLY SMALL MOLECULES PASS" color={MINT} size={30} />
    </Svg>
  );
};

// =============== D: the 500 Dalton rule ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const t500 = cue('500', 3);
  const tUnder = cue('under');
  const top = 1150;
  const push = 1 + 0.05 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const gate = ease(prog(s, t500 - 0.5, t500 + 0.3));
  const pass = ease(prog(s, tUnder - 0.6, tUnder + 0.4));
  const val = Math.round(500 * ease(prog(s, t500 - 0.8, t500 + 0.05)));
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={33} cy={900} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={200} seed={14} />
        <Wall top={top} />
        {/* molecules of many sizes drifting above the wall from the start */}
        {Array.from({length: 9}).map((_, i) => {
          const r = 8 + rand(i * 5) * 46;
          const x = 90 + i * 112 + Math.sin(s * 0.8 + i) * 14;
          const y = top - 200 - rand(i * 7) * 170 + Math.cos(s * 0.9 + i) * 12;
          return <circle key={i} cx={x} cy={y} r={r} fill="url(#molG)" opacity={0.75 * (1 - gate * (r > 20 ? 0.5 : 0))} />;
        })}
        {/* size gauge above the wall: a gate frame */}
        <g opacity={gate} transform={`translate(${W / 2} ${top - 10})`}>
          <rect x={-70} y={-300} width={140} height={300} rx={20} fill="rgba(255,255,255,0.05)" stroke={C.goldHot} strokeWidth={6} strokeDasharray="18 10" />
          <text y={-320} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.goldHot} letterSpacing={3}>
            RULE OF THUMB
          </text>
        </g>
        {/* small molecules pass the gate, a medium one bounces */}
        {[0, 1, 2].map((i) => {
          const ph = (s * 0.5 + i / 3) % 1;
          const y = top - 260 + ph * (wallH + 360);
          return <Mol key={i} x={W / 2 + (i - 1) * 30} y={y} r={12} o={pass * (ph < 0.9 ? 1 : (1 - ph) * 10)} />;
        })}
        {(() => {
          const ph = (s * 0.6) % 1;
          const y = top - 380 + Math.sin(ph * Math.PI) * 160;
          return (
            <g opacity={pass}>
              <circle cx={W / 2 + 260} cy={y} r={58} fill="url(#molG)" opacity={0.9} />
              <path d={`M${W / 2 + 230} ${y - 10} l 60 20 M${W / 2 + 290} ${y - 10} l -60 20`} stroke={C.uvb} strokeWidth={8} strokeLinecap="round" />
            </g>
          );
        })()}
      </g>
      <Pill x={W / 2} y={620} k={gate} text={`UNDER ~${val} DALTONS`} color={C.goldHot} size={36} sub="THE 500 DALTON RULE" />
      <CiteB text="Bos & Meinardi, Exp Dermatol, 2000" k={inK} y={1720} />
    </Svg>
  );
};

// =============== E: PDRN 50,000 to 1.5 million Da — at least 100x over ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t100 = cue('100');
  const tLine = cue('line.');
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const grow = ease(prog(s, t0 - 0.6, t0 + 2.4));
  const hundred = ease(prog(s, t100 - 0.4, t100 + 0.3));
  const line = ease(prog(s, tLine - 0.6, tLine + 0.2));
  // 100 small molecules = one PDRN fragment (lower bound)
  return (
    <Svg cam={camZoom(push, W / 2, 1100)}>
      <Bg s={s} seed={43} />
      <g opacity={inK}>
        {/* the line */}
        <g opacity={0.5 + 0.5 * line}>
          <line x1={80} y1={1420} x2={W - 80} y2={1420} stroke={C.goldHot} strokeWidth={6} strokeDasharray="20 12" />
          <text x={90} y={1470} textAnchor="start" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.goldHot} letterSpacing={3}>
            500 Da LINE
          </text>
        </g>
        <Mol x={W - 140} y={1380} r={14} />
        <text x={W - 140} y={1340} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.goldHot}>
          500 Da
        </text>
        {/* PDRN fragment grows */}
        <g transform={`translate(${W / 2 + 60} 930) scale(${0.3 + 0.7 * grow}) translate(${-W / 2 - 60} -930)`}>
          <Helix x0={W / 2 - 300} x1={W / 2 + 300} y={930} amp={120} s={s} w={20} />
        </g>
        {/* 100 small molecules forming a block next to the fragment */}
        {Array.from({length: 100}).map((_, i) => {
          const k = clamp(hundred * 1.6 - (i / 100) * 0.6);
          return <circle key={i} cx={130 + (i % 10) * 26} cy={1160 + Math.floor(i / 10) * 26} r={9} fill="url(#molG)" opacity={k * (1 - line * 0.3)} />;
        })}
      </g>
      <Pill x={W / 2} y={620} k={inK * (1 - ease(prog(s, t100 - 0.7, t100 - 0.4)))} text={s < cue('1.5') - 0.1 ? '50,000 Da' : '1,500,000 Da'} color={MINT} size={40} sub="PDRN FRAGMENTS: 50,000 – 1.5 MILLION" />
      <Pill x={W / 2} y={620} k={ease(prog(s, t100 - 0.4, t100))} text="≥100× OVER THE LINE" color={C.plum} fill="rgba(238,221,226,0.95)" size={38} />
      <CiteB text="Squadrito et al., Front Pharmacol, 2017 · Bos & Meinardi, 2000" k={inK} y={1720} />
    </Svg>
  );
};

// =============== F: research used injections — skip the wall ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tInj = cue('injections,');
  const tSkip = cue('skip');
  const top = 1000;
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(6)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const needle = ease(prog(s, tInj - 0.6, tInj + 0.3));
  const deliver = ease(prog(s, tSkip - 0.3, tSkip + 0.9));
  const tipY = top - 260 + needle * 420 + deliver * 260;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={53} cy={800} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={200} seed={16} />
        <Wall top={top} />
        {/* papers stack: "research" */}
        <g opacity={1 - needle} transform="translate(540 760)">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${(i - 1) * 150} ${Math.abs(i - 1) * 20}) rotate(${(i - 1) * 8})`}>
              <rect x={-90} y={-120} width={180} height={240} rx={12} fill="#FBF6F2" />
              {[0, 1, 2, 3, 4].map((l) => (
                <rect key={l} x={-60} y={-80 + l * 34} width={l === 4 ? 70 : 120} height={10} rx={5} fill="#C9B7BD" />
              ))}
            </g>
          ))}
        </g>
        {/* syringe */}
        <g opacity={needle} transform={`translate(840 ${tipY}) scale(0.62)`}>
          <rect x={-6} y={-260} width={12} height={260} fill="#E9EEF3" />
          <rect x={-46} y={-640} width={92} height={380} rx={18} fill="rgba(230,240,250,0.35)" stroke="#fff" strokeWidth={5} />
          <rect x={-40} y={-460 + 160 * deliver} width={80} height={190 - 160 * deliver} fill={MINT} opacity={0.7} />
          <rect x={-70} y={-660} width={140} height={22} rx={10} fill="#fff" />
        </g>
        {/* delivered fragments in the dermis */}
        {deliver > 0 && (
          <g opacity={deliver}>
            <Helix x0={520} x1={1020} y={top + wallH + 330} amp={50} s={s} w={10} wl={160} />
          </g>
        )}
      </g>
      <Pill x={W / 2} y={560} k={ease(prog(s, t0 - 0.3, t0 + 0.3)) * (1 - ease(prog(s, tInj - 0.9, tInj - 0.6)))} text="THE RESEARCH" color={C.blush} size={32} />
      <Pill x={W / 2} y={560} k={ease(prog(s, tInj - 0.6, tInj - 0.2)) * (1 - ease(prog(s, tSkip - 0.5, tSkip - 0.3)))} text="INJECTIONS" color={MINT} size={36} />
      <Pill x={W / 2} y={560} k={ease(prog(s, tSkip - 0.3, tSkip + 0.1))} text="SKIPS THE WALL" color={C.plum} fill="rgba(238,221,226,0.95)" size={34} />
      <CiteB text="Kim, Pharmaceutics, 2025 · review" k={inK} y={1720} />
    </Svg>
  );
};

// =============== G: in a cream it stays on the surface; evidence is thin ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSurf = cue('surface,');
  const tThin = cue('thin.');
  const top = 1050;
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.75, t0 - 0.2));
  const land = ease(prog(s, t0 - 0.2, tSurf + 0.2));
  const tEv = cue('evidence');
  const thin = ease(prog(s, tEv - 0.2, tEv + 0.4)) + 0 * tThin;
  return (
    <Svg cam={camZoom(push, W / 2, 1150)}>
      <Bg s={s} seed={63} cy={800} />
      <g opacity={inK}>
        <SkinSection s={s} top={top + wallH} epi={200} seed={18} />
        <Wall top={top} />
        {/* cream layer */}
        <path d={`M-60 ${top - 6} L ${W + 60} ${top - 6} L ${W + 60} ${top - 130} Q ${W / 2} ${top - 170} -60 ${top - 130} Z`} fill="url(#creamG)" opacity={0.9} />
        {[0, 1, 2].map((i) => {
          const x0 = 60 + i * 340;
          const y = top - 520 + 450 * land + Math.sin(s * 1.5 + i) * 6;
          return <Helix key={i} x0={x0} x1={x0 + 280} y={y} amp={34} s={s + i} w={9} wl={140} />;
        })}
        {/* blocked arrows */}
        {land > 0.8 &&
          [0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${200 + i * 340} ${top + 40})`} opacity={(land - 0.8) * 5}>
              <rect x={-80} y={-26} width={160} height={46} rx={23} fill="rgba(23,10,16,0.8)" stroke={C.blush} strokeWidth={2} />
              <text y={6} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.blush} letterSpacing={2}>TOO BIG</text>
            </g>
          ))}
      </g>
      {/* evidence meter */}
      <g transform="translate(540 1680)" opacity={0}>
        <rect x={-260} y={-22} width={520} height={44} rx={22} fill="rgba(255,255,255,0.1)" stroke="rgba(238,221,226,0.5)" strokeWidth={2} />
        <rect x={-256} y={-18} width={90} height={36} rx={18} fill={C.uvb} />
        <text x={0} y={-40} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
          EVIDENCE FOR CREAMS
        </text>
      </g>
      <Pill x={W / 2} y={600} k={land * (1 - thin)} text="MOSTLY STAYS ON TOP" color={MINT} size={32} />
      <Pill x={W / 2} y={600} k={thin} text="EVIDENCE FOR CREAMS: THIN" color={C.plum} fill="rgba(238,221,226,0.95)" size={32} />
      <CiteB text="Inferred from molecule size: Bos & Meinardi, 2000 · Kim, 2025 review" k={inK} y={1560} />
    </Svg>
  );
};

// =============== H: the basics ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tMo = cue('moisturizer');
  const tSun = cue('sunscreen');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const base = 0.55 * ease(prog(s, t0 - 0.7, t0 - 0.1));
  const k = (t: number) => ease(prog(s, t - 0.35, t + 0.25));
  return (
    <Svg cam={camZoom(push, W / 2, 1250)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <Bokeh s={s} top={200} bottom={1100} seed={69} o={0.6} color={MINT} />
      <g transform="translate(0 300)">
        <RealPlane s={s} seed={5} />
      </g>
      {Array.from({length: 5}).map((_, i) => (
        <rect key={i} x={260 + i * 130} y={-200} width={70} height={1500} fill={C.goldHot} opacity={0.05 + 0.03 * Math.sin(s * 1.2 + i)} transform={`rotate(${-12 + i * 3} 540 1100)`} filter="url(#blur30)" />
      ))}
      <ellipse cx={W / 2} cy={1150} rx={480} ry={260} fill="url(#mintGlow)" opacity={0.35} />
      <Label x={W / 2} y={800} text="THE BASICS" size={34} color={C.goldHot} k={ease(prog(s, t0 - 0.6, t0 + 0.2))} />
      <Tile x={310} y={1130} k={k(tMo)} base={base} label="MOISTURIZER" sc={1.35}>
        <g transform="scale(1.3)">
          <rect x={-42} y={-10} width={84} height={56} rx={14} fill={C.blush} />
          <rect x={-46} y={-34} width={92} height={28} rx={10} fill={MINT} />
          <path d="M-20 14 q 20 14 40 0" stroke={C.plum} strokeWidth={4} fill="none" />
        </g>
      </Tile>
      <Tile x={770} y={1130} k={k(tSun)} base={base} label="DAILY SPF" sc={1.35}>
        <g transform="scale(1.5)">
          <circle cx={-26} cy={-22} r={20} fill={C.goldHot} />
          <rect x={-8} y={-34} width={44} height={80} rx={12} fill="#FBF3EA" />
          <rect x={-8} y={-44} width={44} height={14} rx={5} fill="#E8C27A" />
          <text x={14} y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={17} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
    </Svg>
  );
};

// =============== I: loop + scan + Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tBig = cue('bigger');
  const tGlowi = cue('Glowi');
  const push = 1 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = 1 - ease(prog(s, tGlowi - 0.25, tGlowi + 0.2));
  const big = ease(prog(s, tBig - 0.4, tBig + 0.4));
  const scan = prog(s, tBig + 0.2, tGlowi - 0.1);
  return (
    <>
      <Svg cam={camZoom(push, W / 2, 1100)}>
        <g opacity={fade}>
          <HelixOverSkin s={s} big={big} scan={scan} />
          <Bottle x={W / 2} y={1200} sc={0.7} label="DNA" />
          <ScanMesh k={ease(prog(s, tBig, tBig + 0.6)) * (1 - cardK)} scan={scan} top={1180} />
          <Pill x={W / 2} y={1600} k={big * (1 - cardK)} text="BIG PROMISE, BIGGER MOLECULE" color={MINT} size={28} />
        </g>
      </Svg>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), S(8), end];
