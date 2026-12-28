import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection} from './realskin';
import {camZoom, Pill, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Hand, mix} from './kit';
import {Bokeh} from './parts';

// topic accent: moonlight lavender; heat = warm red-orange; water = blue
const LAV = '#B9A8FF';
const HEAT = '#F7A27A';
const SvgN: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={LAV} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// ---------- night sky backdrop with moon ----------
const NightSky: React.FC<{s: number; moonX?: number; moonY?: number; k?: number; seed?: number}> = ({s, moonX = 780, moonY = 640, k = 1, seed = 2}) => (
  <g>
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.night} />
    <rect x={-200} y={-200} width={W + 400} height={H + 400} fill={C.plumDeep} opacity={0.55} />
    <circle cx={W / 2} cy={1100} r={820} fill={C.plum} opacity={0.55} filter="url(#blur30)" />
    {Array.from({length: 60}).map((_, i) => (
      <circle key={i} cx={rand(i * 3 + seed) * W} cy={440 + rand(i * 7 + seed) * 1300} r={1.5 + rand(i) * 2.5} fill="#fff" opacity={(0.25 + 0.5 * (0.5 + 0.5 * Math.sin(s * 2 + i))) * k} />
    ))}
    <g opacity={k}>
      <circle cx={moonX} cy={moonY} r={260} fill={LAV} opacity={0.18} filter="url(#blur30)" />
      <circle cx={moonX} cy={moonY} r={86} fill={C.moon} />
      <circle cx={moonX + 34} cy={moonY - 22} r={78} fill={C.night} opacity={0.92} />
    </g>
    <Bokeh s={s} seed={seed + 5} color={LAV} o={0.45} />
  </g>
);

// itch marks: small zigzag sparks that flicker
const Itch: React.FC<{s: number; pts: [number, number][]; k: number; color?: string; size?: number}> = ({s, pts, k, color = LAV, size = 1}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {pts.map(([x, y], i) => {
        const f = 0.5 + 0.5 * Math.sin(s * 8 + i * 1.7);
        const sc = size * (0.8 + 0.4 * f);
        return (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc}) rotate(${(rand(i) - 0.5) * 40})`} opacity={0.5 + 0.5 * f}>
            <path d="M-26 10 L -12 -12 L 0 10 L 12 -12 L 26 10" stroke={color} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M-26 10 L -12 -12 L 0 10 L 12 -12 L 26 10" stroke={color} strokeWidth={22} fill="none" opacity={0.25} filter="url(#blur4)" />
          </g>
        );
      })}
    </g>
  ) : null;

// scratch streaks across the back of the hand
const Scratches: React.FC<{k: number; s: number}> = ({k, s}) =>
  k > 0.01 ? (
    <g opacity={k}>
      {[
        [470, 1120, 640, 1000],
        [500, 1180, 690, 1060],
        [520, 1250, 700, 1130],
      ].map(([x0, y0, x1, y1], i) => {
        const d = clamp(k * 1.5 - i * 0.2);
        return (
          <g key={i}>
            <line x1={x0} y1={y0} x2={mix(x0, x1, d)} y2={mix(y0, y1, d)} stroke="#E0465C" strokeWidth={9} strokeLinecap="round" opacity={0.55} />
            <line x1={x0} y1={y0 - 4} x2={mix(x0, x1, d)} y2={mix(y0, y1, d) - 4} stroke="#FFE3E6" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          </g>
        );
      })}
    </g>
  ) : null;

// bedside digital clock
const BedClock: React.FC<{x: number; y: number; time: string; glow: number}> = ({x, y, time, glow}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-150} y={-62} width={300} height={124} rx={26} fill="#1A0F1A" stroke="rgba(185,168,255,0.5)" strokeWidth={3} />
    <circle r={160} fill={LAV} opacity={0.12 * glow} filter="url(#blur30)" />
    <text y={24} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={70} fill={LAV} letterSpacing={4} opacity={0.75 + 0.25 * glow}>
      {time}
    </text>
  </g>
);

const ITCH_PTS: [number, number][] = [[430, 1020], [700, 930], [610, 1260], [760, 1160], [470, 1360]];

// =============== A: hook — awake at 23:47, itching ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tN = cue('night?');
  const push = 1.0 + 0.1 * ease(prog(s, 0, 2.3));
  const itch = ease(prog(s, -0.3, 0.6));
  const scr = clamp(((s + 0.4) % 1.1) / 0.6);
  const blink = Math.floor(s * 2) % 2 === 0;
  return (
    <SvgN cam={`${camZoom(push, 580, 1150)} rotate(${mix(-2, 0, ease(prog(s, 0, 2.2)))} 540 1100)`}>
      <NightSky s={s} k={1} moonY={620} />
      <circle cx={600} cy={1180} r={520} fill="url(#redG)" opacity={0.18 + 0.1 * Math.sin(s * 5)} />
      <Hand id="hA" x={600} y={1300} sc={0.82} rot={18} red={0.55 + 0.2 * at(s, tN, 0.4, 0.4)} crack={0.25} glowRim={LAV} />
      <Scratches k={scr * itch} s={s} />
      <Itch s={s} pts={ITCH_PTS} k={itch} />
      <BedClock x={250} y={1650} time={blink ? '23:47' : '23 47'} glow={at(s, tN, 0.4, 0.4)} />
    </SvgN>
  );
};

// =============== B: your skin runs on a body clock — the night shift ===============
const StrikeChip: React.FC<{x: number; y: number; text: string; k: number; strike: number; color?: string}> = ({x, y, text, k, strike, color = C.white}) => {
  if (k < 0.01) return null;
  const w = text.length * 32 * 0.7 + 52;
  return (
    <g>
      <Chip x={x} y={y} text={text} k={k} color={color} size={32} />
      <line x1={x - w / 2 + 10} y1={y - 7} x2={x - w / 2 + 10 + (w - 20) * strike} y2={y - 7} stroke={C.uvb} strokeWidth={7} strokeLinecap="round" opacity={clamp(k * 2 - 1)} />
    </g>
  );
};
const Dial24: React.FC<{cx: number; cy: number; r: number; hour: number; s: number; nightK: number}> = ({cx, cy, r, hour, s, nightK}) => {
  const a = (h: number) => ((h / 24) * 360 - 90) * (Math.PI / 180); // 0h at top? use midnight at top
  const p = (h: number, rr: number) => [cx + Math.cos(a(h)) * rr, cy + Math.sin(a(h)) * rr];
  const arc = (h0: number, h1: number, rr: number) => {
    const [x0, y0] = p(h0, rr);
    const [x1, y1] = p(h1, rr);
    return `M${x0} ${y0} A ${rr} ${rr} 0 ${h1 - h0 > 12 ? 1 : 0} 1 ${x1} ${y1}`;
  };
  const [hx, hy] = p(hour, r - 70);
  const [sx, sy] = p(12, r - 120);
  const [mx, my] = p(0, r - 120);
  return (
    <g>
      <circle cx={cx} cy={cy} r={r + 60} fill={LAV} opacity={0.12 + 0.12 * nightK} filter="url(#blur30)" />
      <circle cx={cx} cy={cy} r={r} fill="rgba(23,10,16,0.72)" stroke="rgba(238,221,226,0.35)" strokeWidth={4} />
      <path d={arc(6, 18, r - 22)} stroke={C.goldHot} strokeWidth={28} fill="none" opacity={0.75 - 0.35 * nightK} />
      <path d={arc(18, 30, r - 22)} stroke={LAV} strokeWidth={28} fill="none" opacity={0.45 + 0.5 * nightK} />
      {Array.from({length: 24}).map((_, i) => {
        const [x0, y0] = p(i, r - 50);
        const [x1, y1] = p(i, r - (i % 6 === 0 ? 76 : 62));
        return <line key={i} x1={x0} y1={y0} x2={x1} y2={y1} stroke={C.blush} strokeWidth={i % 6 === 0 ? 5 : 2.5} opacity={0.7} />;
      })}
      {[0, 6, 12, 18].map((h) => {
        const [x, y] = p(h, r - 110);
        return (
          <text key={h} x={x} y={y + 12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={34} fill={C.blush} opacity={0.8}>
            {h === 0 ? '24' : h}
          </text>
        );
      })}
      <g transform={`translate(${sx} ${sy + 70})`} opacity={1 - 0.5 * nightK}>
        <circle r={30} fill={C.goldHot} />
      </g>
      <g transform={`translate(${mx} ${my - 70})`} opacity={0.5 + 0.5 * nightK}>
        <circle r={30} fill={C.moon} />
        <circle cx={12} cy={-8} r={27} fill="#1A0F1A" />
      </g>
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke={C.white} strokeWidth={12} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={20} fill={nightK > 0.5 ? LAV : C.goldHot} />
    </g>
  );
};
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tNo = cue('notice');
  const tCl = cue('clock,');
  const tSh = cue('shifts.');
  const push = 1.06 - 0.06 * ease(prog(s, t0 - 0.3, S(2)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const noK = at(s, tNo, 0.6, 0.3);
  const clK = at(s, tCl, 0.4, 0.4);
  const hour = mix(15, 24, ease(prog(s, t0 - 0.3, tSh + 0.2)));
  const nightK = ease(prog(s, tSh - 0.8, tSh + 0.3));
  return (
    <SvgN cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={13} glow={0.35 + 0.25 * nightK} bokeh={LAV} />
      <g opacity={inK} transform={`translate(540 1090) scale(${0.92 + 0.08 * inK}) translate(-540 -1090)`}>
        <Dial24 cx={540} cy={1090} r={360} hour={hour} s={s} nightK={nightK} />
      </g>
      <StrikeChip x={540} y={560} text="JUST NOTICING IT?" k={noK * (1 - clK)} strike={ease(prog(s, tNo + 0.3, tNo + 0.8))} />
      <Chip x={540} y={560} k={clK * (1 - nightK)} text="BODY CLOCK" color={C.goldHot} size={34} />
      <Pill x={540} y={1610} k={nightK} text="NIGHT SHIFT" color={C.plum} fill={LAV} size={42} />
    </SvgN>
  );
};

// =============== C: the heat turns up — blood moves out to the skin ===============
const Thermo: React.FC<{x: number; y: number; v: number}> = ({x, y, v}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-22} y={-200} width={44} height={250} rx={22} fill="rgba(255,255,255,0.15)" stroke="#fff" strokeWidth={4} />
    <circle cy={70} r={42} fill={mix(0, 1, v) > 0.5 ? HEAT : '#E58A7A'} stroke="#fff" strokeWidth={4} />
    <rect x={-12} y={50 - 230 * (0.3 + 0.6 * v)} width={24} height={230 * (0.3 + 0.6 * v) + 10} rx={12} fill={HEAT} />
    {Array.from({length: 6}).map((_, i) => (
      <line key={i} x1={26} y1={-170 + i * 38} x2={44} y2={-170 + i * 38} stroke="#fff" strokeWidth={3} opacity={0.6} />
    ))}
  </g>
);
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tHe = cue('heat');
  const tBl = cue('blood');
  const tCo = cue('core,');
  const tWa = cue('warmer');
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(3)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const heat = ease(prog(s, tHe - 0.3, tWa + 0.5));
  const flow = ease(prog(s, tBl - 0.3, tCo + 0.3));
  const wK = at(s, tWa, 0.3, 0.4);
  const itch = ease(prog(s, tWa + 0.3, tWa + 1.0));
  const TOPY = 900;
  return (
    <SvgN cam={camZoom(push, 540, 1150)}>
      <NightSky s={s} moonX={850} moonY={720} k={0.8} seed={9} />
      <SkinSection s={s} top={TOPY} epi={200} seed={3} flush={0.15 + 0.85 * flow} />
      {/* blood rising from the core */}
      {flow > 0.02 &&
        Array.from({length: 18}).map((_, i) => {
          const ph = (s * 0.5 + rand(i * 3)) % 1;
          const x = 120 + (i % 6) * 168 + Math.sin(ph * 6 + i) * 14;
          const y = 1880 - ph * 640;
          return <ellipse key={i} cx={x} cy={y} rx={16} ry={11} fill="#E0384E" stroke="#FF9AA6" strokeWidth={2} opacity={flow * (1 - ph * 0.6)} />;
        })}
      {[230, 540, 850].map((x, i) => (
        <g key={i} opacity={flow * 0.85}>
          <path d={`M${x} 1700 L ${x} ${1260 - 40 * flow}`} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
          <path d={`M${x - 24} ${1290 - 40 * flow} L ${x} ${1258 - 40 * flow} L ${x + 24} ${1290 - 40 * flow}`} stroke={C.white} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      {/* heat shimmer above the surface */}
      <g opacity={heat}>
        <rect x={-100} y={TOPY - 80} width={W + 200} height={160} fill={HEAT} opacity={0.22} filter="url(#blur30)" />
        {Array.from({length: 7}).map((_, i) => {
          const x = 90 + i * 150;
          const y = TOPY - 40 - ((s * 60 + i * 37) % 140);
          return <path key={i} d={`M${x} ${y} q 14 -22 0 -44 q -14 -22 0 -44`} stroke={HEAT} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.75} />;
        })}
      </g>
      <Itch s={s} pts={[[260, 860], [520, 840], [800, 870]]} k={itch} color={LAV} />
      <g opacity={inK}>
        <Thermo x={240} y={680} v={heat} />
      </g>
      <Chip x={560} y={560} k={at(s, tHe, 0.3, 0.3) * (1 - flow)} text="HEAT ON" color={HEAT} size={34} />
      <Chip x={560} y={560} k={flow * (1 - wK)} text="BLOOD MOVES TO THE SKIN" color={C.white} size={30} />
      <Chip x={560} y={560} k={wK} text="WARMER SKIN CAN ITCH MORE" color={HEAT} size={30} />
      <Chip x={540} y={1760} k={at(s, tCo, 0.3, 0.3)} text="COOLS YOUR CORE" color={C.blush} size={28} />
    </SvgN>
  );
};

// =============== D: the wall leaks — more water loss at night ===============
const ROWS = 4;
const BW = 200;
const BH = 64;
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tL = cue('leaks.');
  const tWa = cue('water');
  const tEv = cue('evening', 3);
  const tTi = cue('tighter.');
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, t0 + 1.2)) + 0.05 * ease(prog(s, tTi - 0.5, S(4)));
  const top = 760;
  const build = (r: number, c: number) => ease(prog(s, t0 - 0.3 + (ROWS - r) * 0.1 + c * 0.03, t0 + 0.3 + (ROWS - r) * 0.1 + c * 0.03));
  const gap = ease(prog(s, tL - 0.3, tL + 0.5));
  const leak = ease(prog(s, tWa - 0.4, tWa + 0.6));
  const nightK = ease(prog(s, tEv - 0.3, tEv + 0.8));
  const tight = ease(prog(s, tTi - 0.4, tTi + 0.5));
  const cols = [1, 3, 4];
  return (
    <SvgN cam={camZoom(push, 540, 1050)}>
      <rect x={-200} y={-200} width={W + 400} height={H + 400} fill="url(#sky)" />
      <rect x={-200} y={-200} width={W + 400} height={top + 200} fill={C.night} opacity={0.3 + 0.5 * nightK} />
      <g opacity={0.35 + 0.65 * nightK}>
        <circle cx={900} cy={660} r={220} fill={LAV} opacity={0.18} filter="url(#blur30)" />
        <circle cx={900} cy={660} r={60} fill={C.moon} />
        <circle cx={924} cy={645} r={55} fill={C.night} opacity={0.92} />
      </g>
      <Bokeh s={s} seed={23} color={LAV} o={0.5} top={420} bottom={top - 40} />
      <rect x={-200} y={top + ROWS * (BH + 14)} width={W + 400} height={H} fill="url(#derm)" />
      <rect x={-200} y={top + ROWS * (BH + 14)} width={W + 400} height={H} fill={C.plumDeep} opacity={0.25} />
      {Array.from({length: 20}).map((_, i) => {
        const x = (rand(i * 3) * W + s * 12 * (rand(i) - 0.5)) % W;
        const y = top + ROWS * (BH + 14) + 90 + rand(i * 5) * 560 + Math.sin(s * 1.5 + i) * 8;
        const r = 12 + rand(i * 7) * 10;
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={r * 2.2} fill={C.water} opacity={0.18} filter="url(#blur4)" />
            <circle cx={x} cy={y} r={r * (1 - 0.35 * leak)} fill={C.water} opacity={0.9} />
            <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#fff" opacity={0.8} />
          </g>
        );
      })}
      <text x={56} y={top - 30} fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.white} letterSpacing={5} opacity={0.75 * build(0, 0)}>
        SKIN BARRIER
      </text>
      <rect x={-40} y={top - 8} width={W + 80} height={ROWS * (BH + 14) + 8} fill={C.gold} opacity={0.85 * (1 - 0.5 * gap)} />
      {Array.from({length: ROWS}).map((_, r) =>
        Array.from({length: 7}).map((__, c) => {
          const k = build(r, c);
          const x = -60 + c * (BW + 14) + (r % 2) * ((BW + 14) / 2);
          const y = top + r * (BH + 14);
          const jig = tight * Math.sin(r * 3 + c * 2) * 6;
          return (
            <g key={`${r}-${c}`} opacity={k} transform={`translate(${jig} ${(1 - k) * -60}) rotate(${tight * (rand(r * 7 + c) - 0.5) * 6} ${x + BW / 2} ${y + BH / 2})`}>
              <rect x={x} y={y} width={BW} height={BH} rx={14} fill="url(#epi)" stroke="#C98892" strokeWidth={2} />
              <rect x={x + 12} y={y + 8} width={BW - 24} height={8} rx={4} fill="#fff" opacity={0.35} />
            </g>
          );
        }),
      )}
      {cols.map((c, i) => {
        const x = -60 + c * (BW + 14) - 7;
        return (
          <g key={i} opacity={gap}>
            <rect x={x - 3} y={top - 8} width={6 + 4 * gap} height={ROWS * (BH + 14) + 8} fill={LAV} opacity={0.35} filter="url(#blur12)" />
            <rect x={x - 1} y={top - 8} width={3 + 2 * gap} height={ROWS * (BH + 14) + 8} fill="#fff" opacity={0.85} />
          </g>
        );
      })}
      {leak > 0.05 &&
        cols.map((c, i) =>
          Array.from({length: 6}).map((_, j) => {
            const ph = (s * (0.45 + 0.35 * nightK) + rand(i * 10 + j)) % 1;
            const x0 = -60 + c * (BW + 14) + 50;
            const y = top + ROWS * (BH + 14) - ph * 760;
            const r = 14 * (1 - 0.6 * ph);
            const cx2 = -60 + c * (BW + 14) - 7 + Math.sin(ph * 8 + j) * 10 + ph * 40;
            return (
              <g key={`${i}-${j}`} opacity={(1 - ph) * leak}>
                <circle cx={cx2} cy={y} r={r * 2.4} fill={C.water} opacity={0.3} filter="url(#blur4)" />
                <circle cx={cx2} cy={y} r={r} fill={C.water} />
              </g>
            );
          }),
        )}
      <Chip x={540} y={560} k={at(s, tL, 0.3, 0.3) * (1 - leak)} text="TINY GAPS" color={C.white} size={32} />
      <Chip x={540} y={560} k={leak * (1 - tight)} text="MORE WATER ESCAPES AT NIGHT" color={C.water} size={30} />
      <Chip x={540} y={560} k={tight} text="DRY PATCHES FEEL TIGHT" color={LAV} size={30} />
    </SvgN>
  );
};

// =============== E: the guard clocks off — cortisol lowest in the evening ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tG = cue('guard');
  const tCo = cue('Cortisol,');
  const tLo = cue('lowest');
  const push = 1 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const draw = ease(prog(s, t0 - 0.6, tLo + 0.6));
  const loK = at(s, tLo, 0.3, 0.4);
  const dim = ease(prog(s, tLo - 0.3, tLo + 0.9));
  const gx0 = 120;
  const gx1 = 960;
  const gy0 = 1420;
  const gh = 380;
  // illustrative daily cortisol shape: peak soon after waking, falling to a low in the evening and night
  const f = (u: number) => {
    const h = u * 24; // 0 = 06:00 .. 24 = 06:00 next day
    const peak = Math.exp(-Math.pow((h - 2) / 2.2, 2));
    const decline = Math.max(0, 1 - h / 13) * 0.5;
    const rise = Math.exp(-Math.pow((h - 24) / 1.8, 2)) * 0.45;
    return 0.8 * (0.1 + 0.75 * peak + decline + rise);
  };
  let d = '';
  let ghost = '';
  const n = 120;
  for (let i = 0; i <= n; i++) ghost += (i ? 'L' : 'M') + (gx0 + ((gx1 - gx0) * i) / n).toFixed(1) + ' ' + (gy0 - f(i / n) * gh).toFixed(1);
  for (let i = 0; i <= Math.round(n * draw); i++) {
    const u = i / n;
    d += (i ? 'L' : 'M') + (gx0 + (gx1 - gx0) * u).toFixed(1) + ' ' + (gy0 - f(u) * gh).toFixed(1);
  }
  const lowU = 18 / 24;
  const lx = gx0 + (gx1 - gx0) * lowU;
  const ly = gy0 - f(lowU) * gh;
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={31} glow={0.4 - 0.2 * dim} bokeh={LAV} />
      {/* the guard: a shield with a lantern that dims */}
      <g transform="translate(540 690)" opacity={inK}>
        <circle r={190} fill={C.goldHot} opacity={0.3 * (1 - dim)} filter="url(#blur30)" />
        <path d="M0 -120 L 100 -80 L 100 10 Q 100 90 0 130 Q -100 90 -100 10 L -100 -80 Z" fill="rgba(23,10,16,0.75)" stroke={dim > 0.5 ? 'rgba(238,221,226,0.4)' : C.goldHot} strokeWidth={6} />
        <circle cy={0} r={36} fill={C.goldHot} opacity={1 - 0.75 * dim} />
        <circle cy={0} r={60} fill={C.goldHot} opacity={0.35 * (1 - dim)} filter="url(#blur12)" />
        <g opacity={at(s, tG + 0.6, 0.2, 0.4)} transform="translate(130 -96) rotate(10)">
          <rect x={-80} y={-26} width={160} height={52} rx={12} fill={LAV} />
          <text y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={24} fill={C.plum} letterSpacing={2}>
            OFF DUTY
          </text>
        </g>
      </g>
      <g opacity={inK}>
        <rect x={gx0 + (gx1 - gx0) * (12 / 24)} y={gy0 - gh - 20} width={(gx1 - gx0) * (12 / 24)} height={gh + 20} fill={LAV} opacity={0.12} rx={14} />
        <line x1={gx0} y1={gy0} x2={gx1} y2={gy0} stroke="rgba(238,221,226,0.5)" strokeWidth={3} />
        {[['MORNING', 0.08], ['NOON', 0.25], ['EVENING', 0.5], ['NIGHT', 0.75]].map(([l, u], i) => (
          <text key={i} x={gx0 + (gx1 - gx0) * (u as number)} y={gy0 + 50} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.blush} letterSpacing={3} opacity={0.85}>
            {l}
          </text>
        ))}
        <text x={gx0} y={gy0 - gh - 40} fontFamily="Poppins" fontWeight={700} fontSize={26} fill={C.goldHot} letterSpacing={4}>
          CORTISOL · DAILY RHYTHM
        </text>
      </g>
      <path d={ghost} stroke={C.goldHot} strokeWidth={6} fill="none" opacity={0.22 * inK} strokeDasharray="10 12" />
      <path d={d} stroke={C.goldHot} strokeWidth={30} fill="none" opacity={0.2} filter="url(#blur12)" />
      <path d={d} stroke={C.goldHot} strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {loK > 0.01 && (
        <g opacity={loK}>
          <circle cx={lx} cy={ly} r={22 + 6 * Math.sin(s * 5)} fill={LAV} />
          <circle cx={lx} cy={ly} r={50} fill={LAV} opacity={0.3} filter="url(#blur12)" />
        </g>
      )}
      <Chip x={lx} y={ly - 90} k={loK} text="LOWEST" color={LAV} size={30} />
      <Chip x={540} y={1610} k={at(s, tCo, 0.3, 0.4)} text="NATURAL ANTI-INFLAMMATORY" color={C.goldHot} size={30} />
      <text x={540} y={1700} textAnchor="middle" fontFamily="Poppins" fontWeight={600} fontSize={24} fill={C.blush} opacity={0.75 * inK}>
        illustrative curve · Lavery et al., 2016
      </text>
    </SvgN>
  );
};

// =============== F: the study — 75% itched between 8 pm and midnight ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tN = cue('241');
  const t75 = cue('75%');
  const tMi = cue('midnight,');
  const tMo = cue('more', 5);
  const push = 1 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const nK = at(s, tN, 0.3, 0.3);
  const wedge = ease(prog(s, t75 - 0.2, tMi + 0.3));
  const numK = ease(prog(s, t75 - 0.1, t75 + 0.15));
  const v75 = Math.round(75 * easeOut(prog(s, t75 - 0.05, t75 + 0.6)));
  const moK = at(s, tMo, 0.3, 0.4);
  const cx = 540;
  const cy = 1080;
  const R = 300;
  const a = (h: number) => ((h / 24) * 360 - 90) * (Math.PI / 180);
  const p = (h: number, rr: number) => [cx + Math.cos(a(h)) * rr, cy + Math.sin(a(h)) * rr];
  const sector = (h0: number, h1: number, r0: number, r1: number) => {
    const [a0x, a0y] = p(h0, r1);
    const [a1x, a1y] = p(h1, r1);
    const [b1x, b1y] = p(h1, r0);
    const [b0x, b0y] = p(h0, r0);
    return `M${a0x} ${a0y} A ${r1} ${r1} 0 0 1 ${a1x} ${a1y} L ${b1x} ${b1y} A ${r0} ${r0} 0 0 0 ${b0x} ${b0y} Z`;
  };
  const sweep = 20 + 4 * wedge;
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={51} glow={0.4 + 0.2 * wedge} bokeh={LAV} />
      <Chip x={540} y={560} k={nK} text="241 ADULTS WITH ECZEMA" color={LAV} size={32} />
      <g opacity={inK}>
        <circle cx={cx} cy={cy} r={R + 70} fill={LAV} opacity={0.12 + 0.12 * wedge} filter="url(#blur30)" />
        {Array.from({length: 6}).map((_, i) => (
          <path key={i} d={sector(i * 4 + 0.15, i * 4 + 3.85, R - 90, R)} fill="rgba(238,221,226,0.1)" stroke="rgba(238,221,226,0.25)" strokeWidth={2} />
        ))}
        {wedge > 0.01 && <path d={sector(20.15, Math.max(20.2, sweep - 0.15), R - 90, R + 26 * wedge)} fill={LAV} />}
        {[0, 6, 12, 18].map((h) => {
          const [x, y] = p(h, R + 52);
          return (
            <text key={h} x={x} y={y + 12} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={C.blush} opacity={0.75}>
              {h === 0 ? '24:00' : `${h}:00`}
            </text>
          );
        })}
        <circle cx={cx} cy={cy} r={R - 110} fill="rgba(23,10,16,0.7)" />
        <text x={cx} y={cy + 40} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={120} fill={C.white} opacity={numK}>
          {v75}%
        </text>
        <text x={cx} y={cy + 100} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={26} fill={LAV} letterSpacing={3} opacity={numK}>
          OF PEOPLE ITCHED
        </text>
        <g opacity={1 - numK}>
          <circle cx={cx} cy={cy} r={34} fill={C.moon} />
          <circle cx={cx + 14} cy={cy - 10} r={30} fill="#1A0F1A" />
        </g>
      </g>
      {(() => {
        return <Chip x={250} y={770} k={ease(prog(s, tMi - 0.6, tMi))} text="8 PM–MIDNIGHT" color={LAV} size={28} />;
      })()}
      {Array.from({length: 4}).map((_, i) => {
        const k = ease(prog(s, t75 + i * 0.12, t75 + 0.4 + i * 0.12));
        const on = i < 3;
        return (
          <g key={i} transform={`translate(${390 + i * 100} 1515)`} opacity={k}>
            <circle cy={-22} r={20} fill={on ? LAV : 'rgba(238,221,226,0.3)'} />
            <path d="M-30 30 Q -30 2 0 2 Q 30 2 30 30 Z" fill={on ? LAV : 'rgba(238,221,226,0.3)'} />
          </g>
        );
      })}
      <Chip x={540} y={1600} k={moK} text="MORE THAN ANY OTHER TIME OF DAY" color={C.blush} size={28} />
      <CiteB text="Sang et al., Acta Derm Venereol, 2024" k={inK} y={1690} />
    </SvgN>
  );
};

// =============== G: help the night shift + when to see a doctor ===============
const Tile2: React.FC<{x: number; y: number; k: number; hi: number; label: string; children: React.ReactNode}> = ({x, y, k, hi, label, children}) =>
  k > 0.01 ? (
    <g transform={`translate(${x} ${y + (1 - k) * 50}) scale(${0.9 + 0.1 * k + 0.08 * Math.sin(Math.PI * clamp(hi))})`} opacity={k}>
      <circle r={180} fill={LAV} opacity={0.08 + 0.22 * hi} filter="url(#blur30)" />
      <circle r={118} fill="rgba(23,10,16,0.72)" stroke={hi > 0.5 ? LAV : 'rgba(238,221,226,0.6)'} strokeWidth={hi > 0.5 ? 5 : 3} />
      {children}
      <rect x={-215} y={138} width={430} height={58} rx={29} fill="rgba(23,10,16,0.75)" />
      <text y={178} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={30} fill={hi > 0.5 ? LAV : C.blush} letterSpacing={2}>
        {label}
      </text>
    </g>
  ) : null;
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tM = cue('Moisturize');
  const tC = cue('cotton,');
  const tS = cue('short,');
  const tH = cue('humidifier.');
  const tW = cue('help', 7);
  const tD = cue('doctor.');
  const push = 1.05 - 0.05 * ease(prog(s, t0, S(8)));
  const inK = ease(prog(s, t0 - 0.4, t0 + 0.3));
  const hM = at(s, tM, 0.45, 0.1) * (1 - at(s, tC, 0.45, 0.1));
  const hC = at(s, tC, 0.45, 0.1) * (1 - at(s, tS, 0.45, 0.1));
  const hS = at(s, tS, 0.45, 0.1) * (1 - at(s, tH, 0.45, 0.1));
  const hH = at(s, tH, 0.45, 0.1) * (1 - at(s, S(7), 0.3, 0.2));
  const k = (t: number) => Math.max(inK * 0.55, ease(prog(s, t - 0.45, t + 0.15)));
  const docK = ease(prog(s, S(7) - 0.3, tW + 0.2));
  const tiles = 1 - docK;
  const timer = prog(s, tS - 0.2, tS + 1.2);
  return (
    <SvgN cam={camZoom(push, 540, 1100)}>
      <NightSky s={s} moonX={920} moonY={600} k={0.9} seed={17} />
      <Chip x={540} y={540} k={inK * (1 - docK)} text="HELP THE NIGHT SHIFT" color={LAV} size={32} />
      <g opacity={tiles} transform={`translate(540 1100) scale(${1 - 0.12 * docK}) translate(-540 -1100)`}>
        <Tile2 x={300} y={800} k={k(tM)} hi={hM} label="MOISTURIZE AT BEDTIME">
          <g>
            <rect x={-56} y={-12} width={112} height={62} rx={16} fill={C.blush} />
            <rect x={-60} y={-38} width={120} height={30} rx={10} fill={C.plum} stroke={LAV} strokeWidth={2} />
            <circle cx={40} cy={-66} r={18} fill={C.moon} />
            <circle cx={48} cy={-72} r={16} fill="#1A0F1A" />
          </g>
        </Tile2>
        <Tile2 x={780} y={800} k={k(tC)} hi={hC} label="SOFT COTTON">
          <path d="M-60 -50 L -26 -66 Q 0 -46 26 -66 L 60 -50 L 80 -10 L 50 4 L 46 -14 L 46 64 L -46 64 L -46 -14 L -50 4 L -80 -10 Z" fill="#F6EDEF" stroke="#C9AEB6" strokeWidth={3} />
        </Tile2>
        <Tile2 x={300} y={1240} k={k(tS)} hi={hS} label="SHORT SHOWERS">
          <g>
            <path d="M-50 -40 Q -50 -70 -20 -70 L 30 -70" stroke={C.blush} strokeWidth={9} fill="none" strokeLinecap="round" />
            <path d="M-74 -40 L -26 -40 L -36 -20 L -64 -20 Z" fill={C.blush} />
            {Array.from({length: 4}).map((_, i) => (
              <line key={i} x1={-58 + i * 8} y1={-6} x2={-64 + i * 8} y2={30} stroke={C.water} strokeWidth={5} strokeLinecap="round" />
            ))}
            <circle cx={36} cy={30} r={34} fill="none" stroke={LAV} strokeWidth={7} />
            <circle cx={36} cy={30} r={34} fill="none" stroke={C.goldHot} strokeWidth={7} strokeDasharray={`${214 * (1 - 0.7 * timer)} 214`} transform="rotate(-90 36 30)" />
          </g>
        </Tile2>
        <Tile2 x={780} y={1240} k={k(tH)} hi={hH} label="HUMIDIFIER">
          <g>
            <rect x={-42} y={-20} width={84} height={84} rx={24} fill="#F6EDEF" />
            <rect x={-12} y={-34} width={24} height={16} rx={6} fill="#C9AEB6" />
            {Array.from({length: 4}).map((_, i) => {
              const ph = (s * 0.6 + i / 4) % 1;
              return <circle key={i} cx={Math.sin(ph * 6 + i) * 14} cy={-44 - ph * 50} r={10 + ph * 10} fill="#fff" opacity={0.5 * (1 - ph)} />;
            })}
          </g>
        </Tile2>
      </g>
      {docK > 0.01 && (
        <g opacity={docK} transform={`translate(540 ${mix(1180, 1060, docK)}) scale(1.35)`}>
          <circle r={260} fill={LAV} opacity={0.18} filter="url(#blur30)" />
          <circle r={150} fill="rgba(23,10,16,0.82)" stroke={LAV} strokeWidth={5} />
          <path d="M-50 -64 L -50 0 Q -50 50 0 50 Q 50 50 50 0 L 50 -64" stroke={C.blush} strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M0 50 L 0 76 Q 0 100 38 100 L 58 100" stroke={C.blush} strokeWidth={13} fill="none" strokeLinecap="round" />
          <circle cx={72} cy={84} r={28} fill={LAV} stroke={C.blush} strokeWidth={7} />
        </g>
      )}
      <Pill x={540} y={1520} k={at(s, tD, 0.5, 0.3)} text="STILL ITCHY? TALK TO A DOCTOR" color={C.plum} fill={LAV} size={30} />
      <CiteB text="Harvard Health Publishing, 2022" k={inK} y={1700} />
    </SvgN>
  );
};

// =============== H: loop — back to the bedroom; on the clock; scan; Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tHe = cue('head.');
  const tCl = cue('clock.', 8);
  const tGlowi = cue('Glowi');
  const push = 1.0 + 0.1 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const calm = ease(prog(s, tCl - 0.2, tGlowi));
  const clK = at(s, tCl, 0.3, 0.4);
  const scan = prog(s, tCl + 0.2, tGlowi + 0.6);
  return (
    <>
      <SvgN cam={camZoom(push, 580, 1200)}>
        <NightSky s={s} k={1} moonY={620} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <circle cx={600} cy={1180} r={520} fill="url(#redG)" opacity={0.15 * (1 - calm)} />
          <Hand id="hH" x={600} y={1300} sc={0.82} rot={18} red={0.55 * (1 - 0.6 * calm)} crack={0.25 * (1 - calm)} film={calm} scan={scan} glowRim={LAV} />
          <Itch s={s} pts={ITCH_PTS} k={1 - calm} />
          <BedClock x={250} y={1650} time="23:47" glow={clK} />
          <Chip x={420} y={560} k={at(s, tHe, 0.4, 0.3) * (1 - clK)} text="NOT IN YOUR HEAD" color={C.white} size={32} />
          <Chip x={420} y={560} k={clK} text="ON THE CLOCK" color={LAV} size={32} />
        </g>
      </SvgN>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(8), end];
