import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Face, Vessel, mix} from './kit';
import {Fiber, coilPath} from './parts';

// topic accent: ember orange; smoke = cool grey
const EMB = '#FF8A5B';
const SMK = '#C9C2D3';
const SvgS: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={EMB} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// drifting smoke wisps
const Smoke: React.FC<{s: number; k: number; x: number; y: number; spread?: number; n?: number; rise?: number; seed?: number}> = ({s, k, x, y, spread = 260, n = 9, rise = 900, seed = 1}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {Array.from({length: n}).map((_, i) => {
        const ph = (s * 0.16 + rand(i * 3 + seed)) % 1;
        const yy = y - ph * rise;
        const xx = x + Math.sin(ph * 5 + i) * spread * ph + (rand(i * 7 + seed) - 0.5) * 60;
        const r = 40 + ph * 160;
        return (
          <path
            key={i}
            d={`M${xx - r} ${yy} C ${xx - r * 0.6} ${yy - r * 0.9} ${xx + r * 0.2} ${yy + r * 0.5} ${xx + r * 0.5} ${yy - r * 0.6} S ${xx + r * 1.2} ${yy - r * 0.2} ${xx + r} ${yy - r}`}
            stroke={SMK}
            strokeWidth={14 + 26 * ph}
            fill="none"
            strokeLinecap="round"
            opacity={0.34 * Math.sin(ph * Math.PI) * clamp((yy - 620) / 260)}
            filter="url(#blur12)"
          />
        );
      })}
    </g>
  ) : null;

// a cigarette with a glowing ember (no brand, no glamour: plain white stick)
const Cig: React.FC<{x: number; y: number; rot?: number; sc?: number; s: number; burn?: number}> = ({x, y, rot = -18, sc = 1, s, burn = 0.3}) => {
  const len = 300 * (1 - 0.4 * burn);
  const glow = 0.7 + 0.3 * Math.sin(s * 7);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`}>
      <rect x={-len} y={-16} width={len - 90} height={32} rx={6} fill="#F7F2EF" />
      <rect x={-90} y={-16} width={90} height={32} rx={6} fill="#D9A46A" />
      <rect x={-len - 14} y={-16} width={18} height={32} rx={8} fill="#5A4A4A" />
      <circle cx={-len - 10} cy={0} r={46} fill={EMB} opacity={0.35 * glow} filter="url(#blur12)" />
      <rect x={-len - 18} y={-14} width={12} height={28} rx={6} fill={EMB} opacity={glow} />
    </g>
  );
};

// =============== A: hook — a face, smoke drifting across ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tFa = cue('face?');
  const push = 1.0 + 0.09 * ease(prog(s, 0, 2.4));
  const age = ease(prog(s, tFa - 0.5, tFa + 0.6));
  return (
    <SvgS cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={3} cy={1050} glow={0.35} bokeh={EMB} />
      <Face id="fA" s={s} x={540} y={1120} sc={1.32} lines={0.25 + 0.55 * age} hollow={0.3 * age} pale={0.25 * age} smile={0.5} accent="#C9C2D3" knit="#8E8798" />
      <Smoke s={s} k={1} x={300} y={1620} spread={320} n={11} rise={1300} seed={2} />
      <Smoke s={s + 3} k={0.8} x={820} y={1700} spread={260} n={7} rise={1200} seed={9} />
      <Cig x={360} y={1700} rot={-24} sc={1.1} s={s} />
    </SvgS>
  );
};

// =============== B: not just the smell — it works from the inside ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSm = cue('smell.');
  const tIn = cue('inside.');
  const push = 1.05 - 0.05 * ease(prog(s, t0 - 0.3, S(2)));
  const smK = at(s, tSm, 0.5, 0.2);
  const cigIn = ease(prog(s, t0 - 0.2, t0 + 0.6));
  const inK = ease(prog(s, tIn - 0.8, tIn + 0.3));
  const TOP = 1080;
  return (
    <SvgS cam={camZoom(push, 540, 1150)}>
      <Bg s={s} seed={12} cy={900} glow={0.3} bokeh={SMK} />
      <SkinSection s={s} top={TOP} epi={190} seed={6} />
      {/* toxins in the blood: grey specks carried along the deep vessel */}
      {inK > 0.01 &&
        Array.from({length: 26}).map((_, i) => {
          const x = ((rand(i * 3) * 1300 + s * 160) % 1300) - 110;
          const y = TOP + 190 + 330 + (rand(i * 7) - 0.5) * 40;
          return <circle key={i} cx={x} cy={y} r={7} fill="#4A4552" stroke={SMK} strokeWidth={2} opacity={inK} />;
        })}
      {inK > 0.01 &&
        Array.from({length: 14}).map((_, i) => {
          const ph = (s * 0.4 + rand(i * 5)) % 1;
          const x = 80 + rand(i * 11) * 920;
          const y = TOP + 520 - ph * 380;
          return <circle key={i} cx={x} cy={y} r={6} fill="#4A4552" opacity={inK * (1 - ph) * 0.9} />;
        })}
      {/* smell icon, struck out */}
      <g opacity={smK} transform="translate(250 780) scale(1.5)">
        {[-50, 0, 50].map((x, i) => (
          <path key={i} d={`M${x} 60 q 30 -30 0 -60 q -30 -30 0 -60`} stroke={SMK} strokeWidth={10} fill="none" strokeLinecap="round" />
        ))}
        <line x1={-110} y1={80} x2={-110 + 220 * at(s, tSm + 0.2, 0.1, 0.3)} y2={80 - 220 * at(s, tSm + 0.2, 0.1, 0.3)} stroke={C.uvb} strokeWidth={12} strokeLinecap="round" />
      </g>
      {/* cigarette above the skin, smoke sinking in */}
      <g opacity={cigIn}>
        <Cig x={860} y={760} rot={-10} sc={0.9} s={s} />
        <Smoke s={s} k={0.9} x={560} y={820} spread={160} n={7} rise={300} seed={4} />
        <path d={`M580 840 C 590 920 560 980 560 ${TOP + 160 + 160 * inK}`} stroke={SMK} strokeWidth={10} fill="none" strokeDasharray="18 16" strokeDashoffset={-s * 60} strokeLinecap="round" opacity={0.75} />
        <path d={`M538 ${TOP + 130 + 160 * inK} l 22 34 l 22 -34`} stroke={SMK} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={0.75 * inK} />
      </g>
      <Chip x={540} y={600} k={smK * (1 - inK)} text="NOT JUST THE SMELL" color={C.white} size={32} />
      <Chip x={540} y={600} k={inK} text="IT WORKS FROM THE INSIDE" color={EMB} size={32} />
    </SvgS>
  );
};

// =============== C: the supply line shrinks — narrower vessels, less oxygen ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tSu = cue('supply');
  const tNa = cue('narrows');
  const tOx = cue('oxygen');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, t0 + 1.3)) + 0.04 * ease(prog(s, tOx, S(3)));
  const narrow = ease(prog(s, tNa - 0.3, tNa + 0.8));
  const oxK = ease(prog(s, tOx - 0.4, tOx + 0.4));
  const supK = at(s, tSu, 0.3, 0.3);
  const VY = 1320;
  // oxygen bubbles rising from the vessel to the skin cells above; fewer as it narrows
  const nO2 = Math.round(16 - 11 * narrow);
  return (
    <SvgS cam={camZoom(push, 540, 1150)}>
      <Bg s={s} seed={22} cy={1100} glow={0.3} bokeh={EMB} />
      {/* skin cells (top) */}
      {Array.from({length: 7}).map((_, i) => {
        const x = 100 + i * 147;
        const fed = 1 - 0.55 * oxK;
        return (
          <g key={i} transform={`translate(${x} 840)`}>
            <ellipse rx={62} ry={48} fill="url(#epi)" stroke="#C98892" strokeWidth={3} opacity={0.5 + 0.5 * fed} />
            <circle r={16} fill="#B9737F" opacity={0.5 + 0.4 * fed} />
            <ellipse rx={80} ry={62} fill={C.goldHot} opacity={0.18 * fed} filter="url(#blur12)" />
          </g>
        );
      })}
      <text x={56} y={760} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={3}>
        SKIN CELLS
      </text>
      {Array.from({length: 16}).map((_, i) => {
        if (i >= nO2) return null;
        const ph = (s * 0.35 + rand(i * 3)) % 1;
        const x = 100 + rand(i * 7) * 880;
        const y = VY - 120 - ph * 340;
        return (
          <g key={i} opacity={Math.sin(ph * Math.PI)}>
            <circle cx={x} cy={y} r={26} fill="none" stroke="#9FD8FF" strokeWidth={4} />
            <text x={x} y={y + 9} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill="#CFEFFF">
              O₂
            </text>
          </g>
        );
      })}
      <Vessel s={s} id="vC" y={VY} r={90} narrow={narrow} speed={180} />
      {/* nicotine specks squeezing the wall */}
      {narrow > 0.02 &&
        [300, 540, 780].map((x, i) => (
          <g key={i} opacity={narrow}>
            <path d={`M${x} ${VY - 230} l 0 ${60 * narrow}`} stroke={EMB} strokeWidth={10} strokeLinecap="round" />
            <path d={`M${x - 20} ${VY - 190 + 60 * narrow} l 20 26 l 20 -26`} stroke={EMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d={`M${x} ${VY + 230} l 0 ${-60 * narrow}`} stroke={EMB} strokeWidth={10} strokeLinecap="round" />
            <path d={`M${x - 20} ${VY + 190 - 60 * narrow} l 20 -26 l 20 26`} stroke={EMB} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
      <text x={56} y={VY + 200} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.blush} letterSpacing={3}>
        BLOOD VESSEL
      </text>
      <Chip x={540} y={600} k={supK * (1 - narrow)} text="THE SUPPLY LINE" color={C.white} size={32} />
      <Chip x={540} y={600} k={narrow * (1 - oxK)} text="NICOTINE NARROWS VESSELS" color={EMB} size={30} />
      <Chip x={540} y={600} k={oxK} text="LESS OXYGEN TO YOUR SKIN" color="#9FD8FF" size={30} />
      <CiteB text="DermNet NZ (Oakley), 2016" k={ease(prog(s, t0, t0 + 0.6))} y={1700} />
    </SvgS>
  );
};

// collagen spring that can be cut at a point (cut 0..1)
const Spring: React.FC<{x0: number; x1: number; y: number; s: number; cutX?: number; cut?: number; w?: number}> = ({x0, x1, y, s, cutX = 540, cut = 0, w = 26}) => {
  if (cut < 0.02) return <Fiber x0={x0} x1={x1} y={y} amp={26} wl={130} phase={s * 1.4 + y} w={w} />;
  const gap = 40 * cut;
  const sag = 40 * cut;
  return (
    <g>
      <g transform={`translate(${-gap} ${sag * 0.5}) rotate(${4 * cut} ${x0} ${y})`}>
        <Fiber x0={x0} x1={cutX - 10} y={y} amp={26 * (1 - 0.4 * cut)} wl={130} phase={s * 1.4 + y} w={w} />
      </g>
      <g transform={`translate(${gap} ${sag * 0.5}) rotate(${-4 * cut} ${x1} ${y})`}>
        <Fiber x0={cutX + 10} x1={x1} y={y} amp={26 * (1 - 0.4 * cut)} wl={130} phase={s * 1.4 + y} w={w} />
      </g>
    </g>
  );
};

// MMP-1 enzyme: a little cutter (pac-man jaws)
const Enzyme: React.FC<{x: number; y: number; s: number; k: number}> = ({x, y, s, k}) => {
  const jaw = 18 + 16 * Math.abs(Math.sin(s * 8));
  return k > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * k})`} opacity={k}>
      <circle r={66} fill={EMB} opacity={0.3} filter="url(#blur12)" />
      <path d={`M0 0 L ${50 * Math.cos((jaw * Math.PI) / 180)} ${-50 * Math.sin((jaw * Math.PI) / 180)} A 50 50 0 1 0 ${50 * Math.cos((jaw * Math.PI) / 180)} ${50 * Math.sin((jaw * Math.PI) / 180)} Z`} fill={EMB} stroke="#FFD2BD" strokeWidth={4} />
      <circle cx={-8} cy={-24} r={6} fill="#2A1620" />
    </g>
  ) : null;
};

// =============== D: the frame breaks down — MMP-1 cuts collagen springs ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tFr = cue('frame');
  const tEn = cue('enzyme');
  const tCu = cue('cuts');
  const tSp = cue('springs', 3);
  const push = 1.04 + 0.06 * ease(prog(s, t0, S(4)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const enK = ease(prog(s, tEn - 0.4, tEn + 0.3));
  const rows = [780, 930, 1080, 1230, 1380, 1530];
  return (
    <SvgS cam={camZoom(push, 540, 1150)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#derm)" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.35} />
      <text x={56} y={700} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.white} letterSpacing={4} opacity={0.85 * inK}>
        COLLAGEN · DERMIS
      </text>
      {rows.map((y, i) => {
        const cx = 200 + ((i * 263) % 700);
        const tc = tCu + i * 0.35 - 0.3;
        const cut = ease(prog(s, tc, tc + 0.5));
        const pos = prog(s, tEn - 0.2 + i * 0.1, tc);
        const ex = mix(-120, cx, easeOut(pos));
        return (
          <g key={i} opacity={inK}>
            <Spring x0={-60} x1={W + 60} y={y} s={s} cutX={cx} cut={cut} />
            <Enzyme x={ex} y={y - 6} s={s + i} k={enK * (1 - 0.6 * cut)} />
            {cut > 0.05 && <circle cx={cx} cy={y} r={40} fill={EMB} opacity={0.4 * (1 - cut) + 0.15} filter="url(#blur12)" />}
          </g>
        );
      })}
      <Chip x={540} y={600} k={at(s, tFr, 0.3, 0.3) * (1 - enK)} text="THE FRAME: COLLAGEN" color={C.white} size={32} />
      <Chip x={540} y={600} k={enK * (1 - at(s, tSp, 0.3, 0.3))} text="MMP-1 CUTS COLLAGEN" color={EMB} size={32} />
      <Chip x={540} y={600} k={at(s, tSp, 0.3, 0.3)} text="FEWER SPRINGS = LESS FIRM" color={C.blush} size={30} />
      <CiteB text="Morita, J Dermatol Sci, 2007 · DermNet NZ, 2016" k={inK} y={1700} />
    </SvgS>
  );
};

// =============== E: fewer new springs — the collagen factories slow down ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tSl = cue('slows');
  const push = 1.0 + 0.06 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const slow = ease(prog(s, tSl - 0.3, tSl + 0.7));
  const rate = mix(1.0, 0.3, slow);
  const smokeK = ease(prog(s, tSl - 0.6, tSl + 0.2));
  const rowsY = [820, 1080, 1340];
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#derm)" />
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.45 + 0.15 * slow} />
      <text x={56} y={720} fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.white} letterSpacing={4} opacity={0.85 * inK}>
        COLLAGEN FACTORIES · DERMIS
      </text>
      {rowsY.map((cy, r) => {
        const cx = 170;
        const spawns: number[] = [];
        let t = t0 - 3 - r * 0.2;
        while (t < s) {
          spawns.push(t);
          t += 0.6 / (t > tSl ? rate : 1);
        }
        return (
          <g key={r} opacity={inK}>
            {spawns.map((t1, i) => {
              const age = s - t1;
              const x = cx + 130 + age * 240;
              if (x > W + 120) return null;
              const y = cy + Math.sin(i * 1.7 + r) * 22;
              return <path key={i} d={coilPath(x - 50, x + 50, y, 16, 36, s * 2 + i)} stroke="#F6E2C8" strokeWidth={13} fill="none" strokeLinecap="round" opacity={clamp(age * 3)} />;
            })}
            <g transform={`translate(${cx} ${cy}) scale(${0.62 + 0.03 * Math.sin(s * 3 + r)})`}>
              <ellipse rx={190} ry={120} fill="#C9787F" opacity={0.35} filter="url(#blur30)" />
              <path d="M-170 0 C -170 -110 -60 -130 0 -100 C 80 -140 190 -90 180 0 C 190 90 80 130 0 100 C -70 140 -170 100 -170 0 Z" fill="#E7A9AE" stroke="#FCE1E3" strokeWidth={5} />
              <ellipse cx={-20} cy={0} rx={60} ry={46} fill="#A8566A" />
              <circle cx={-34} cy={-12} r={14} fill="#F3C7CC" opacity={0.6} />
            </g>
          </g>
        );
      })}
      <text x={170} y={1460} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3} opacity={inK}>
        FIBROBLASTS
      </text>
      <Smoke s={s} k={smokeK * 0.9} x={520} y={1500} spread={260} n={9} rise={800} seed={5} />
      <g transform="translate(540 1580)" opacity={inK}>
        <rect x={-300} y={-26} width={600} height={52} rx={26} fill="rgba(23,10,16,0.75)" stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        <rect x={-292} y={-18} width={584 * rate} height={36} rx={18} fill={slow > 0.5 ? EMB : '#F6E2C8'} />
        <text y={86} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3}>
          NEW COLLAGEN (ILLUSTRATIVE)
        </text>
      </g>
      <Chip x={540} y={600} k={inK * (1 - slow)} text="NEW SPRINGS" color={C.white} size={32} />
      <Chip x={540} y={600} k={slow} text="SMOKE SLOWS NEW COLLAGEN" color={EMB} size={30} />
    </SvgS>
  );
};

// =============== F: identical twins — even 5 more years shows ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const t79 = cue('79');
  const tTw = cue('twins');
  const tLo = cue('longer.');
  const t5 = cue('5');
  const tVi = cue('visible');
  const tEy = cue('eyes,');
  const tMo = cue('mouth');
  const tJa = cue('jaw.');
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.4));
  const twK = at(s, tTw, 0.5, 0.3);
  const smokeK = at(s, tLo, 0.6, 0.3);
  const yrs = Math.round(5 * easeOut(prog(s, t5 - 0.1, t5 + 0.7)));
  const yK = at(s, t5, 0.2, 0.2);
  const vis = ease(prog(s, tVi - 0.3, tVi + 0.8));
  const ring = (x: number, y: number, t: number, rx: number, ry: number) => {
    const k = at(s, t, 0.25, 0.3);
    return k > 0.01 ? <ellipse cx={x} cy={y} rx={rx} ry={ry} fill="none" stroke={EMB} strokeWidth={6} opacity={k} strokeDasharray={`${k * 900} 900`} /> : null;
  };
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} cy={1080} glow={0.35} bokeh={EMB} />
      <Chip x={540} y={600} k={at(s, t79, 0.3, 0.3)} text="79 PAIRS OF IDENTICAL TWINS" color={C.white} size={30} />
      <g opacity={inK}>
        <rect x={60} y={720} width={450} height={800} rx={36} fill="rgba(23,10,16,0.45)" stroke="rgba(238,221,226,0.35)" strokeWidth={3} />
        <rect x={570} y={720} width={450} height={800} rx={36} fill="rgba(23,10,16,0.45)" stroke={smokeK > 0.5 ? EMB : 'rgba(238,221,226,0.35)'} strokeWidth={smokeK > 0.5 ? 5 : 3} />
        <g transform={`translate(0 ${(1 - twK) * 40})`} opacity={0.4 + 0.6 * twK}>
          <Face id="fT1" s={s} x={285} y={1110} sc={0.62} lines={0.15} smile={0.8} />
          <Face id="fT2" s={s + 0.4} x={795} y={1110} sc={0.62} lines={0.15 + 0.8 * vis} hollow={0.7 * vis} pale={0.3 * vis} smile={0.8 - 0.5 * vis} />
        </g>
        <Smoke s={s} k={smokeK * 0.85} x={760} y={1450} spread={120} n={6} rise={560} seed={7} />
        {ring(795 - 66, 1105, tEy, 70, 46)}
        {ring(795 + 66, 1105, tEy, 70, 46)}
        {ring(795, 1250, tMo, 90, 50)}
        {ring(795, 1330, tJa, 170, 70)}
        <text x={285} y={1480} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.blush} letterSpacing={1}>
          LESS SMOKING
        </text>
        <text x={795} y={1480} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={smokeK > 0.5 ? EMB : C.blush} letterSpacing={1}>
          MORE SMOKING
        </text>
      </g>
      {yK > 0.01 && (
        <g transform={`translate(540 1620) scale(${0.8 + 0.2 * yK})`} opacity={yK}>
          <rect x={-250} y={-58} width={500} height={110} rx={55} fill={C.blush} />
          <text y={18} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={50} fill={C.plum}>
            +{yrs} years smoking
          </text>
        </g>
      )}
      <CiteB text="Okada et al., Plast Reconstr Surg, 2013" k={inK} y={1730} />
    </SvgS>
  );
};

// =============== G: every smoke-free year counts; help; sunscreen ===============
const Tile: React.FC<{x: number; y: number; k: number; hi: number; label: string; children: React.ReactNode}> = ({x, y, k, hi, label, children}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 50}) scale(${0.9 + 0.1 * k + 0.08 * Math.sin(Math.PI * clamp(hi))})`} opacity={k}>
      <circle r={170} fill={EMB} opacity={0.06 + 0.2 * hi} filter="url(#blur30)" />
      <circle r={110} fill="rgba(23,10,16,0.72)" stroke={hi > 0.5 ? EMB : 'rgba(238,221,226,0.6)'} strokeWidth={hi > 0.5 ? 5 : 3} />
      {children}
      <rect x={-210} y={130} width={420} height={58} rx={29} fill="rgba(23,10,16,0.75)" />
      <text y={170} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={hi > 0.5 ? EMB : C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  ) : null;
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tSf = cue('smoke-free');
  const tQu = cue('quit,');
  const tDo = cue('doctor');
  const tLi = cue('line', 6);
  const tSu = cue('sunscreen.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(7)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const years = 8;
  const lit = easeOut(prog(s, tSf - 0.3, tQu));
  const h = (a: number, b: number) => at(s, a, 0.4, 0.1) * (1 - at(s, b, 0.4, 0.1));
  const k = (t: number) => Math.max(inK * 0.45, ease(prog(s, t - 0.6, t)));
  return (
    <SvgS cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={61} cy={1050} glow={0.4} bokeh={C.goldHot} />
      {/* row of years lighting up, smoke-free */}
      <g opacity={inK}>
        {Array.from({length: years}).map((_, i) => {
          const on = lit * years > i + 0.5;
          const x = 120 + i * 120;
          return (
            <g key={i} transform={`translate(${x} 760)`}>
              <rect x={-48} y={-58} width={96} height={116} rx={18} fill={on ? C.goldHot : 'rgba(238,221,226,0.12)'} stroke="rgba(238,221,226,0.5)" strokeWidth={2} />
              <text y={14} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={on ? C.plum : C.blush}>
                {`’${27 + i}`}
              </text>
              {on && <circle r={70} fill={C.goldHot} opacity={0.18} filter="url(#blur12)" />}
            </g>
          );
        })}
        <text x={540} y={880} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={28} fill={C.goldHot} letterSpacing={4} opacity={lit}>
          EVERY SMOKE-FREE YEAR COUNTS
        </text>
      </g>
      <Tile x={300} y={1180} k={k(tDo)} hi={h(tDo, tLi)} label="TALK TO A DOCTOR">
        <g>
          <path d="M-40 -56 L -40 0 Q -40 40 0 40 Q 40 40 40 0 L 40 -56" stroke={C.blush} strokeWidth={11} fill="none" strokeLinecap="round" />
          <path d="M0 40 L 0 60 Q 0 80 30 80 L 46 80" stroke={C.blush} strokeWidth={11} fill="none" strokeLinecap="round" />
          <circle cx={58} cy={68} r={22} fill={EMB} stroke={C.blush} strokeWidth={6} />
        </g>
      </Tile>
      <Tile x={780} y={1180} k={k(tLi)} hi={h(tLi, tSu)} label="FREE QUIT LINE">
        <g>
          <rect x={-38} y={-66} width={76} height={132} rx={16} fill={C.blush} />
          <rect x={-30} y={-52} width={60} height={96} rx={6} fill={C.plum} />
          <path d="M-14 -10 q 0 -18 14 -18 q 14 0 14 18 q 0 14 -14 26 q -14 -12 -14 -26 Z" fill={EMB} />
        </g>
      </Tile>
      <Tile x={540} y={1440} k={k(tSu)} hi={ease(prog(s, tSu - 0.6, tSu - 0.1))} label="DAILY SUNSCREEN">
        <g transform="rotate(-12)">
          <path d="M-34 -64 L 34 -64 L 28 50 L -28 50 Z" fill={C.blush} />
          <rect x={-18} y={50} width={36} height={22} rx={6} fill={C.plum} />
          <text y={2} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.plum}>
            SPF
          </text>
        </g>
      </Tile>
      <Chip x={540} y={600} k={at(s, tQu, 0.4, 0.3)} text="READY TO QUIT? GET SUPPORT" color={EMB} size={30} />
    </SvgS>
  );
};

// =============== H: loop — the same face, smoke cleared; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRe = cue('record');
  const tGo = cue('good');
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.09 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const clear = ease(prog(s, tGo - 0.4, tGo + 0.6));
  const scan = prog(s, tGo + 0.1, tGlowi + 0.6);
  return (
    <>
      <SvgS cam={camZoom(push, 540, 1050)}>
        <Bg s={s} seed={3} cy={1050} glow={0.35 + 0.15 * clear} bokeh={clear > 0.5 ? C.goldHot : EMB} />
        <Face id="fH" s={s} x={540} y={1120} sc={1.32} lines={0.8 - 0.4 * clear} hollow={0.3 * (1 - clear)} pale={0.25 * (1 - clear)} smile={0.5 + 0.6 * clear} film={clear * 0.7} scan={scan} accent="#C9C2D3" knit="#8E8798" />
        <Smoke s={s} k={1 - clear} x={300} y={1620} spread={320} n={11} rise={1300} seed={2} />
        <Chip x={540} y={1690} k={at(s, tRe, 0.3, 0.3) * (1 - at(s, tGo, 0.3, 0.3)) * (1 - cardK)} text="YOUR FACE KEEPS A RECORD" color={C.white} size={30} />
        <Chip x={540} y={1690} k={at(s, tGo, 0.3, 0.3) * (1 - cardK)} text="GIVE IT MORE GOOD YEARS" color={C.goldHot} size={30} />
      </SvgS>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
