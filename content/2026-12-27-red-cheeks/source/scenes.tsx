import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, SkinMacro, surfY} from './realskin';
import {camZoom, Pill, Label, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Arrow, Face, Vessel, Snow, Wind, CreamTube, Nodes, mix} from './kit';

// topic accent: frost blue (cold air); warm blood = coral red; gold = brand light
const ICE = '#BFD9FF';
const SvgI: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={ICE} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// snowy evening backdrop: hills + snow
const Winter: React.FC<{s: number; seed?: number; wind?: number; snow?: number}> = ({s, seed = 1, wind = 60, snow = 1}) => (
  <g>
    <Bg s={s} seed={seed} glow={0.4} bokeh={ICE} />
    <path d="M-100 1330 C 120 1210 300 1300 480 1240 C 700 1170 880 1290 1200 1200 L 1200 2100 L -100 2100 Z" fill="#6B5670" opacity={0.7} />
    <path d="M-100 1500 C 180 1400 420 1490 640 1430 C 860 1380 1000 1460 1200 1400 L 1200 2100 L -100 2100 Z" fill="#8F7C96" opacity={0.6} />
    {[[90, 1300, 0.9], [190, 1330, 0.6], [930, 1270, 0.8], [1020, 1300, 1.0]].map(([x, y, k], i) => (
      <g key={i} transform={`translate(${x} ${y}) scale(${k})`} opacity={0.75}>
        <path d="M0 -210 L 62 -90 L 34 -96 L 84 10 L -84 10 L -34 -96 L -62 -90 Z" fill="#3A2A3C" />
        <path d="M0 -210 L 40 -132 L 0 -146 L -40 -132 Z M-62 -10 L 0 -46 L 62 -10 L 84 10 L -84 10 Z" fill="#E9EFFB" opacity={0.6} />
      </g>
    ))}
    <Snow s={s} n={70} wind={wind} seed={seed} k={snow} />
  </g>
);

const Breath: React.FC<{s: number; x: number; y: number; k?: number}> = ({s, x, y, k = 1}) => {
  const ph = (s * 0.42) % 1;
  return (
    <g opacity={k * Math.sin(ph * Math.PI) * 0.55}>
      {[0, 1, 2].map((i) => <ellipse key={i} cx={x + ph * (120 + i * 60)} cy={y + 10 * i - ph * 30} rx={36 + ph * 70 - i * 6} ry={22 + ph * 40} fill="#F4F8FF" filter="url(#blur12)" />)}
    </g>
  );
};

const FY = 1165;
// =============== A: hook — cheeks flush in the snow ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tR = cue('red');
  const push = 1.02 + 0.1 * ease(prog(s, 0, S(1)));
  const fl = 0.35 + 0.65 * ease(prog(s, tR - 0.7, tR + 0.35));
  return (
    <SvgI cam={camZoom(push, 540, FY)}>
      <Winter s={s} seed={1} wind={150} />
      <Face id="fA" s={s} x={540} y={FY} cheeks={fl} nose={0.35 * fl} hat={1} sc={1.06} rot={Math.sin(s * 0.9) * 1.2} />
      <Breath s={s + 0.8} x={600} y={FY + 250} />
      <Snow s={s} n={22} wind={190} seed={33} k={0.9} />
      <Pill x={W / 2} y={1660} k={at(s, tR, 0.2, 0.4)} text="WHY SO RED?" color={C.plum} fill={ICE} size={38} />
    </SvgI>
  );
};

// =============== B: glow? → lens zooms into the cheek: vessels react to the air ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tG = cue('glow');
  const tBut = cue('But', 1);
  const tV = cue('vessels', 1);
  const tAir = cue('air', 1);
  const push = 1.04 + 0.05 * ease(prog(s, t0, S(2)));
  const zoom = ease(prog(s, tBut - 0.35, tV + 0.1));
  const lit = at(s, tV, 0.4, 0.4);
  const air = at(s, tAir, 0.5, 0.2);
  const sp = at(s, tG, 0.3, 0.2) * (1 - zoom);
  const R = 60 + 350 * zoom;
  const lx = mix(690, 540, zoom);
  const ly = mix(FY + 100, 1080, zoom);
  const pulse = 0.5 + 0.5 * Math.sin(s * 5);
  const branches = [
    'M-430 120 C -260 60 -160 150 -20 60 C 120 -20 240 60 430 -40',
    'M-160 110 C -140 20 -200 -80 -150 -210 C -130 -270 -170 -330 -150 -420',
    'M-20 60 C 20 160 -10 230 50 430',
    'M120 5 C 130 -90 70 -170 110 -300 C 120 -350 90 -380 100 -430',
    'M240 30 C 270 130 230 200 300 330',
    'M-250 80 C -280 170 -230 230 -290 330',
    'M-150 -210 C -220 -240 -270 -210 -330 -260',
    'M110 -180 C 180 -210 230 -180 310 -250',
  ];
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Winter s={s} seed={1} wind={150} snow={1 - 0.5 * zoom} />
      <g opacity={1 - 0.55 * zoom}>
        <Face id="fB" s={s} x={540} y={FY} cheeks={1} nose={0.35} hat={1} sc={1.06} />
      </g>
      {sp > 0.01 && [[250, 1080], [830, 1080], [300, 1240], [790, 1250], [860, 900], [220, 900]].map(([x, y], i) => {
        const k = sp * (0.6 + 0.4 * Math.sin(s * 6 + i));
        return <path key={i} d={`M${x} ${y - 40 * k} Q ${x + 5} ${y - 5} ${x + 40 * k} ${y} Q ${x + 5} ${y + 5} ${x} ${y + 40 * k} Q ${x - 5} ${y + 5} ${x - 40 * k} ${y} Q ${x - 5} ${y - 5} ${x} ${y - 40 * k} Z`} fill={C.goldHot} opacity={sp} />;
      })}
      {zoom > 0.01 && (
        <g opacity={clamp(zoom * 3)}>
          <circle cx={lx} cy={ly} r={R + 40} fill={ICE} opacity={0.25} filter="url(#blur30)" />
          <SkinMacro cx={lx} cy={ly} r={R} seed={5} redness={0.35 + 0.45 * lit} rim="rgba(230,240,255,0.95)" />
          <clipPath id="lnB"><circle cx={lx} cy={ly} r={R} /></clipPath>
          <g clipPath="url(#lnB)" transform="translate(0 0)">
            <g transform={`translate(${lx} ${ly}) scale(${R / 410})`} fill="none" strokeLinecap="round">
              {branches.map((d, i) => {
                const g = ease(clamp(lit * 1.7 - i * 0.09));
                const w = (i === 0 ? 34 : 20) * (0.75 + 0.25 * lit + 0.1 * pulse * lit);
                return (
                  <g key={i}>
                    <path d={d} stroke="#F0455E" strokeWidth={w * 2.2} opacity={0.3 * g} filter="url(#blur12)" />
                    <path d={d} stroke="#A81F37" strokeWidth={w} opacity={0.25 + 0.7 * g} />
                    <path d={d} stroke="#FF8C99" strokeWidth={w * 0.3} opacity={0.85 * g} strokeDasharray="30 26" strokeDashoffset={-s * 130} />
                  </g>
                );
              })}
            </g>
          </g>
          <circle cx={lx} cy={ly} r={R} fill="none" stroke="#F4F8FF" strokeWidth={12} />
        </g>
      )}
      <Wind s={s} k={air} y0={700} y1={1450} />
      <Chip x={540} y={1650} k={at(s, tG, 0.4, 0.2) * clamp(1 - zoom * 3)} text="HEALTHY GLOW?" color={C.goldHot} size={36} />
      <Pill x={W / 2} y={1620} k={lit} text="BLOOD VESSELS REACTING" color={C.plum} fill={ICE} size={36} />
      <CiteB text="Healthline, medically reviewed 2023" k={lit} y={1730} />
    </SvgI>
  );
};

// little ear + nose icons (cold tips)
const NoseIcon: React.FC<{cold: number}> = ({cold}) => (
  <g>
    <path d="M10 -120 C 6 -40 -34 20 -62 62 C -84 96 -50 118 -14 104 C 10 124 52 112 54 84" stroke="#F6DAD2" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 -120 C 6 -40 -34 20 -62 62 C -84 96 -50 118 -14 104 C 10 124 52 112 54 84" stroke={ICE} strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" opacity={cold} />
  </g>
);
const EarIcon: React.FC<{cold: number}> = ({cold}) => (
  <g stroke="#F6DAD2" fill="none" strokeLinecap="round">
    <path d="M-40 110 C -10 130 14 96 14 66 C 24 26 70 10 66 -44 C 60 -110 -20 -130 -56 -84 C -76 -58 -74 -20 -62 0" strokeWidth={24} />
    <path d="M-24 -50 C -4 -76 30 -56 24 -26 C 18 0 -10 0 -10 28" strokeWidth={16} />
    <g stroke={ICE} opacity={cold}>
      <path d="M-40 110 C -10 130 14 96 14 66 C 24 26 70 10 66 -44 C 60 -110 -20 -130 -56 -84 C -76 -58 -74 -20 -62 0" strokeWidth={24} />
      <path d="M-24 -50 C -4 -76 30 -56 24 -26 C 18 0 -10 0 -10 28" strokeWidth={16} />
    </g>
  </g>
);
const Disc: React.FC<{x: number; y: number; k: number; label: string; children: React.ReactNode; col?: string}> = ({x, y, k, label, children, col = ICE}) => (
  <g transform={`translate(${x} ${y}) scale(${0.8 + 0.2 * k})`} opacity={k}>
    <circle r={190} fill={col} opacity={0.22} filter="url(#blur30)" />
    <circle r={150} fill="rgba(23,10,16,0.72)" stroke={col} strokeWidth={5} />
    {children}
    <Label x={0} y={206} text={label} size={30} color={C.white} />
  </g>
);

// =============== C: cold → vessels squeeze; nose and ears hardest ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tSq = cue('squeeze', 2);
  const tHeat = cue('heat');
  const tN = cue('nose');
  const tE = cue('ears');
  const nar = ease(prog(s, tSq - 0.4, tSq + 0.7));
  const cold = ease(prog(s, t0 - 0.4, t0 + 0.5));
  const push = 1.02 + 0.05 * ease(prog(s, t0, S(3)));
  const press = 60 * nar;
  const heat = at(s, tHeat, 0.4, 0.3);
  const up = ease(prog(s, tN - 0.75, tN - 0.1));
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={21} glow={0.45} bokeh={ICE} />
      <Snow s={s} n={46} wind={70} seed={8} k={0.7} />
      <g transform={`translate(0 ${mix(-60, 95, up)})`}>
        <Vessel s={s} id="vC" y={1130} r={170} narrow={nar} frost={cold} />
        {[330, 540, 750].map((x, i) => (
          <g key={i}>
            <Arrow x0={x} y0={800} x1={x} y1={880 + press + (i === 1 ? 20 : 0)} k={nar} color={ICE} w={16} />
            <Arrow x0={x} y0={1460} x1={x} y1={1380 - press - (i === 1 ? 20 : 0)} k={nar} color={ICE} w={16} />
          </g>
        ))}
        {heat > 0.01 && <ellipse cx={540} cy={1130} rx={520} ry={70} fill="url(#goldG)" opacity={0.55 * heat} />}
      </g>
      <Disc x={300} y={665} k={at(s, tN, 0.15, 0.4)} label="NOSE"><g transform="scale(0.8)"><NoseIcon cold={at(s, tN, 0, 0.6)} /></g></Disc>
      <Disc x={780} y={665} k={at(s, tE, 0.4, 0.2)} label="EARS"><g transform="scale(0.8)"><EarIcon cold={at(s, tE, 0, 0.6)} /></g></Disc>
      <Chip x={540} y={580} k={cold * (1 - at(s, tSq, 0.4, 0))} text="COLD AIR HITS YOUR SKIN" color={ICE} size={32} />
      <Chip x={540} y={580} k={at(s, tSq, 0.1, 0.4) * clamp(1 - up * 4)} text={heat > 0.4 ? 'SAVES BODY HEAT' : 'VESSELS SQUEEZE'} color={heat > 0.4 ? C.goldHot : ICE} size={34} />
      <Pill x={W / 2} y={1660} k={at(s, cue('nerves', 2), 0.3, 0.3)} text="NERVES DRIVE THE SQUEEZE" color={C.plum} fill={ICE} size={34} />
      <CiteB text="Blair, Glover & Roddie, J Appl Physiol, 1961" k={at(s, tN)} y={1760} />
    </SvgI>
  );
};

// =============== D: cheeks break the rule — two vessels side by side ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tRule = cue('rule');
  const tTests = cue('tests');
  const tNo = cue('no', 3);
  const push = 1.04 - 0.04 * ease(prog(s, t0, S(4)));
  const inK = at(s, t0, 0.6, 0.2);
  const test = at(s, tTests, 0.6, 0.2);
  const no = at(s, tNo, 0.2, 0.4);
  const zapX = ((s * 700) % 1500) - 200;
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={27} glow={0.35} bokeh={ICE} />
      <Snow s={s} n={40} wind={60} seed={12} k={0.55} />
      <g opacity={inK}>
        <g opacity={0.8}>
          <Vessel s={s} id="vD1" y={820} r={118} narrow={0.95} frost={1} />
        </g>
        <Chip x={250} y={630} k={1} text="NOSE + EARS" color={ICE} size={30} />
        <Chip x={830} y={630} k={1} text="SQUEEZED" color={ICE} size={30} />
      </g>
      <ellipse cx={540} cy={1290} rx={620} ry={250} fill="url(#redG)" opacity={0.35 * at(s, tRule, 0.6, 0.4)} />
      <g opacity={inK}>
        <Vessel s={s} id="vD2" y={1290} r={128} narrow={0} speed={300} />
        <Chip x={250} y={1080} k={1} text="CHEEKS" color="#FF9AA5" size={30} />
        <Chip x={830} y={1080} k={at(s, tRule, 0.4, 0.2)} text="DIFFERENT RULE" color="#FF9AA5" size={30} />
      </g>
      {/* nerve wire with test pulses */}
      <g opacity={test}>
        <path d="M-60 1500 C 200 1450 360 1550 540 1500 C 720 1450 880 1550 1140 1500" stroke="#FFE9B0" strokeWidth={16} fill="none" />
        {[300, 540, 780].map((x) => <path key={x} d={`M${x} 1500 L ${x} 1452`} stroke="#FFE9B0" strokeWidth={10} strokeLinecap="round" />)}
        {[0, 1].map((i) => <circle key={i} cx={((zapX + i * 700 + 200) % 1500) - 200} cy={1500} r={30} fill={C.goldHot} opacity={0.9} filter="url(#blur4)" />)}
      </g>
      <Pill x={W / 2} y={1630} k={no} text="NO SIGN OF THE SAME SQUEEZE" color={C.plum} fill={ICE} size={32} />
      <CiteB text="Blair, Glover & Roddie, J Appl Physiol, 1961" k={inK} y={1740} />
    </SvgI>
  );
};

// =============== E: freezing wind → vessels reopen → warm blood in waves ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const tRe = cue('wider');
  const tWa = cue('debate');
  const top = 880;
  const op = ease(prog(s, tRe - 0.2, tRe + 0.4));
  const wave = Math.max(0, Math.sin((s - tRe) * 3.6 + 0.6));
  const fl = op * (0.55 + 0.45 * wave);
  const push = 1.0 + 0.08 * ease(prog(s, t0, S(5)));
  return (
    <SvgI cam={camZoom(push, 540, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={1200} fill="url(#sky)" />
      <Bg s={s} seed={31} glow={0.4} cy={700} bokeh={ICE} />
      <Snow s={s} n={50} wind={520} seed={5} />
      <SkinSection s={s} top={top} epi={220} seed={16} flush={fl} />
      <rect x={-200} y={top - 20} width={W + 400} height={1300} fill={ICE} opacity={0.22 * (1 - op)} />
      {/* frost crust on the surface */}
      {Array.from({length: 16}).map((_, i) => {
        const x = 30 + i * 70;
        return <path key={i} d={`M${x} ${surfY(x, top) - 4} l -9 -26 l 9 8 l 7 -${28 + rand(i) * 22} l 8 30 l 11 -10 l -6 26 Z`} fill="#F1F6FF" opacity={0.85 * (1 - 0.6 * op)} />;
      })}
      {/* reopening vessel overlay */}
      <Vessel s={s} id="vE" y={1450} r={96 + 26 * op + 14 * wave * op} narrow={0.5 * (1 - op)} speed={120 + 0 * op} frost={0} />
      {/* rising warm waves */}
      {op > 0.01 && [0, 1, 2, 3].map((i) => {
        const ph = ((s - tRe) * 0.62 + i / 4) % 1;
        if (s < tRe - 0.1) return null;
        const y = mix(1340, top + 20, ph);
        return <path key={i} d={`M-60 ${y} q 100 -46 200 0 t 200 0 t 200 0 t 200 0 t 200 0 t 200 0`} stroke="#FF5C70" strokeWidth={34} fill="none" opacity={0.6 * Math.sin(ph * Math.PI) * op} strokeLinecap="round" filter="url(#blur4)" />;
      })}
      <ellipse cx={540} cy={top + 10} rx={560} ry={130} fill="url(#redG)" opacity={0.75 * fl} />
      <Wind s={s} k={1 - 0.35 * op} y0={540} y1={820} n={6} speed={900} />
      <Chip x={540} y={560} k={at(s, t0) * (1 - op)} text="FREEZING WIND" color={ICE} size={36} />
      <Chip x={540} y={560} k={op} text={s > tWa - 0.4 ? 'WHY? STILL DEBATED' : 'VESSELS OPEN WIDER'} color="#FF9AA5" size={36} />
      <CiteB text="Brajkovic & Ducharme, 2006 · Cheung, Temperature, 2015" k={at(s, tRe)} y={1700} />
    </SvgI>
  );
};

// =============== F: lab — -10 °C: rebound; +10 °C dry: never ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tM = cue('-10');
  const tP = cue('+10');
  const tNev = cue('never');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(6)));
  const inK = at(s, t0, 0.6, 0.2);
  const m = at(s, tM, 0.6, 0.3);
  const p = at(s, tP, 0.5, 0.2);
  const nv = at(s, tNev, 0.3, 0.3);
  const wave = 0.85 + 0.15 * Math.sin(s * 3.4);
  const room = (x: number, cold: boolean, k: number) => (
    <g transform={`translate(${x} 0)`}>
      <clipPath id={`rm${cold}`}><rect x={-240} y={620} width={480} height={850} rx={48} /></clipPath>
      <g clipPath={`url(#rm${cold})`}>
        <rect x={-240} y={620} width={480} height={850} fill={cold ? '#3B4668' : '#5A3D47'} />
        <ellipse cx={0} cy={1000} rx={300} ry={320} fill={cold ? 'url(#accG)' : 'url(#goldG)'} opacity={0.35} />
        {/* fan */}
        <g transform="translate(0 730)">
          <circle r={76} fill="rgba(23,10,16,0.6)" stroke="#D9E4F7" strokeWidth={5} />
          <g transform={`rotate(${s * 500})`}>{[0, 120, 240].map((a) => <path key={a} d="M0 0 C 24 -20 34 -52 8 -64 C -18 -60 -16 -26 0 0 Z" fill="#D9E4F7" transform={`rotate(${a})`} />)}</g>
        </g>
        <Face id={cold ? 'fF1' : 'fF2'} s={s + (cold ? 0 : 0.7)} x={0} y={1130} sc={0.56} cheeks={cold ? m * wave : 0} nose={cold ? 0.25 * m * wave : 0} />
        {cold && <g transform="translate(-540 0)"><Snow s={s} n={40} wind={200} seed={44} k={0.9} /></g>}
        {Array.from({length: 4}).map((_, i) => {
          const ph = (s * 1.6 + i * 0.37) % 1;
          return <path key={i} d={`M${-150 + i * 100} ${800 + ph * 190} l 0 70`} stroke="#E6EFFF" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.6 * Math.sin(ph * Math.PI)} />;
        })}
      </g>
      <rect x={-240} y={620} width={480} height={850} rx={48} fill="none" stroke={cold ? (m > 0.5 ? '#FF8C99' : ICE) : p > 0.5 ? C.goldHot : 'rgba(238,221,226,0.4)'} strokeWidth={k > 0.5 ? 7 : 3} />
      <g transform="translate(0 1480)">
        <rect x={-150} y={-58} width={300} height={104} rx={52} fill={cold ? ICE : C.gold} />
        <text y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={cold ? 60 : 44} fill={C.plum}>{cold ? '−10 °C' : '+10 °C DRY'}</text>
      </g>
    </g>
  );
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={41} glow={0.3} bokeh={ICE} />
      <g opacity={inK}>
        <g transform="translate(540 1050) scale(0.93) translate(-540 -1050)">
          {room(290, true, m)}
          <g opacity={0.45 + 0.55 * p}>{room(790, false, p)}</g>
        </g>
      </g>
      <Chip x={290} y={560} k={m} text="VESSELS OPENED" color="#FF9AA5" size={28} />
      <Chip x={790} y={560} k={nv} text="NO RESPONSE" color={C.goldHot} size={28} />
      <Label x={540} y={1610} text="12 PEOPLE IN COLD WIND · ILLUSTRATION" size={26} color={C.white} k={inK} />
      <CiteB text="Brajkovic & Ducharme, Eur J Appl Physiol, 2006" k={inK} y={1700} />
    </SvgI>
  );
};

// =============== G1: wind dries the barrier (macro surface with flakes lifting) ===============
export const SceneG1: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tB = cue('barrier');
  const push = 1.0 + 0.08 * ease(prog(s, t0, cue('In', 6)));
  const dry = ease(prog(s, cue('dries') - 0.4, tB + 0.4));
  const top = 1010;
  const inK = at(s, t0, 0.6, 0.1);
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={47} glow={0.35} cy={760} bokeh={ICE} />
      <SkinSection s={s} top={top} epi={240} seed={18} flush={0.3 + 0.5 * dry} />
      <ellipse cx={540} cy={top + 80} rx={620} ry={200} fill="url(#redG)" opacity={0.45 * dry} />
      {/* top flakes: a dry, curling layer carried off by the wind */}
      {Array.from({length: 22}).map((_, i) => {
        const x0 = -20 + i * 52;
        const g = ease(clamp(dry * 1.5 - rand(i * 3) * 0.5));
        const fly = i % 3 === 0 ? ease(prog(s, tB - 0.6 + rand(i) * 0.5, tB + 1.4 + rand(i))) : 0;
        const x = x0 + fly * 520;
        const y = surfY(x0, top) - 6 - g * 8 - fly * (150 + rand(i) * 190);
        return <path key={i} d={`M${-28} 0 Q 0 ${-6 - 20 * g} 28 ${-14 * g} Q 4 ${6 - 6 * g} -28 0 Z`} transform={`translate(${x} ${y}) rotate(${-14 * g * (rand(i) - 0.3) + fly * 160})`} fill="#FFF3EC" stroke="#C98A8E" strokeWidth={2.5} opacity={1 - 0.5 * fly} />;
      })}
      {/* water leaving */}
      {Array.from({length: 14}).map((_, i) => {
        const ph = (s * 0.7 + rand(i * 5)) % 1;
        const x = 60 + i * 72 + ph * ph * 200;
        const y = top + 120 - ph * 420;
        return <path key={i} d={`M${x} ${y - 24} C ${x + 14} ${y - 4} ${x + 15} ${y + 10} ${x} ${y + 14} C ${x - 15} ${y + 10} ${x - 14} ${y - 4} ${x} ${y - 24} Z`} fill={C.water} opacity={dry * Math.sin(ph * Math.PI) * 0.95} />;
      })}
      <Wind s={s} k={inK} y0={560} y1={960} n={9} speed={1000} />
      <Chip x={540} y={560} k={inK * (1 - at(s, cue('dries'), 0.5, -0.1))} text="SECOND HIT: WIND" color={ICE} size={36} />
      <Chip x={540} y={560} k={at(s, cue('dries'), 0.0, 0.4)} text="BARRIER DRIES OUT" color="#FF9AA5" size={36} />
      <CiteB text="Dermatologist J. Zeichner on windburn · The List, read 2026" k={inK} y={1700} />
    </SvgI>
  );
};

// =============== G2: survey — 683 people, 79% wind ===============
export const SceneG2: React.FC<{s: number}> = ({s}) => {
  const t0 = cue('In', 6);
  const t6 = cue('683');
  const t79 = cue('79%');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(7)));
  const inK = at(s, t0, 0.7, 0.0);
  const cnt = Math.round(683 * easeOut(prog(s, t6 - 0.6, t6 + 0.4)));
  const g = ease(prog(s, t79 - 0.7, t79 + 0.25));
  const n = 79 * g;
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={53} glow={0.3} bokeh={ICE} />
      <g opacity={inK}>
        <rect x={110} y={620} width={860} height={860} rx={60} fill="rgba(191,217,255,0.08)" stroke="rgba(191,217,255,0.45)" strokeWidth={3} />
        {Array.from({length: 100}).map((_, i) => {
          const c = i % 10;
          const r = Math.floor(i / 10);
          const on = clamp(n - i);
          const k = ease(clamp(prog(s, t0 - 0.7, t0 + 0.3) * 2 - (r + c) * 0.05));
          const x = 180 + c * 80 + on * Math.sin(s * 5 + i) * 3;
          const y = 690 + r * 80;
          return (
            <g key={i} opacity={k} transform={`translate(${x} ${y})`}>
              <circle r={29} fill="#F2C8BC" />
              <path d="M-30 -4 C -32 -40 32 -40 30 -4 C 22 -18 -22 -18 -30 -4 Z" fill="#4A2A2E" /><path d="M-7 17 Q 0 21 7 17" stroke="#A35F69" strokeWidth={3} fill="none" strokeLinecap="round" />
              <circle cx={-17} cy={9} r={8} fill="#F0455E" opacity={0.15 + 0.85 * on} />
              <circle cx={17} cy={9} r={8} fill="#F0455E" opacity={0.15 + 0.85 * on} />
              <circle cx={-9} cy={0} r={3} fill="#2A1519" />
              <circle cx={9} cy={0} r={3} fill="#2A1519" />
              {on > 0.5 && <circle r={35} fill="none" stroke="#FF8C99" strokeWidth={4} opacity={0.8} />}
            </g>
          );
        })}
      </g>
      <Wind s={s} k={0.7 * g} y0={640} y1={1450} n={8} speed={900} />
      <Chip x={540} y={550} k={at(s, t6, 0.6, 0.1)} text={`${cnt} PEOPLE WITH ROSACEA`} color={C.white} size={34} />
      <g opacity={at(s, t79, 0.5, 0.1)} transform="translate(540 1580)">
        <rect x={-330} y={-66} width={660} height={122} rx={61} fill={ICE} />
        <text x={-190} y={20} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={76} fill={C.plum}>{Math.round(n)}%</text>
        <text x={110} y={10} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={32} fill={C.plum} letterSpacing={2}>WIND = TRIGGER</text>
      </g>
      <CiteB text="National Rosacea Society survey, 2000 · 683 people" k={inK} y={1710} />
    </SvgI>
  );
};

// =============== H: coat for your cheeks — scarf, moisturizer, sunscreen ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tSc = cue('scarf');
  const tMo = cue('moisturizer');
  const tSu = cue('sunscreen');
  const push = 1.06 - 0.05 * ease(prog(s, t0, S(8)));
  const scarf = at(s, tSc, 0.75, 0.05);
  const mo = at(s, tMo, 0.15, 0.45);
  const su = at(s, tSu, 0.75, -0.1);
  // scarf up first, lowered a little so cheeks show the cream, back up at the end
  const sk = scarf * (1 - 0.62 * mo) + 0.0;
  const step = (i: number, label: string, k: number) => (
    <g transform={`translate(${210 + i * 330} 1610)`} opacity={0.35 + 0.65 * k}>
      <circle cy={-6} r={34} fill={k > 0.5 ? ICE : 'rgba(23,10,16,0.7)'} stroke={ICE} strokeWidth={3} />
      <text y={8} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={k > 0.5 ? C.plum : ICE}>{i + 1}</text>
      <Label x={0} y={72} text={label} size={26} color={C.white} />
    </g>
  );
  return (
    <SvgI cam={camZoom(push, 540, 1080)}>
      <Winter s={s} seed={4} wind={170} />
      {su > 0.01 && (
        <g opacity={su}>
          <circle cx={880} cy={650} r={300} fill="url(#sunGlow)" opacity={0.8} />
          <circle cx={880} cy={650} r={78} fill={C.goldHot} />
        </g>
      )}
      <Face id="fH" s={s} x={540} y={1050} cheeks={0.85 * (1 - 0.7 * mo)} nose={0.3 * (1 - 0.6 * mo)} hat={1} scarf={sk} film={mo} sc={0.92} />
      <Wind s={s} k={0.8 * (1 - 0.8 * scarf)} y0={800} y1={1400} n={7} speed={900} />
      {/* wind bouncing off the scarf */}
      {scarf > 0.3 && mo < 0.5 && [0, 1, 2].map((i) => {
        const ph = (s * 1.1 + i / 3) % 1;
        return <path key={i} d={`M${60 + ph * 150} ${1230 + i * 70} q 50 -20 90 0 q 30 24 -20 50`} stroke="#E6EFFF" strokeWidth={9} fill="none" strokeLinecap="round" opacity={Math.sin(ph * Math.PI) * scarf} />;
      })}
      {mo > 0.01 && <g opacity={mo}><CreamTube x={175} y={960 + 40 * (1 - mo)} rot={-14} sc={0.86} label="CREAM" /></g>}
      {su > 0.01 && (
        <g opacity={su}>
          <CreamTube x={915} y={1010 + 40 * (1 - su)} rot={12} sc={0.86} label="SPF 30+" />
          {[0, 1, 2].map((i) => {
            const ph = (s * 0.8 + i / 3) % 1;
            return <path key={i} d={`M${830 - ph * 130} ${740 + i * 40 + ph * 210}  l -34 54`} stroke={C.goldHot} strokeWidth={10} strokeLinecap="round" opacity={Math.sin(ph * Math.PI)} />;
          })}
        </g>
      )}
      <rect x={-200} y={1510} width={W + 400} height={600} fill={C.plumInk} opacity={0.6} filter="url(#blur30)" />
      <rect x={50} y={1545} width={980} height={170} rx={60} fill="rgba(23,10,16,0.82)" />
      {step(0, 'SCARF', at(s, tSc, 0.3, 0.2))}
      {step(1, 'MOISTURIZER', at(s, tMo, 0.3, 0.2))}
      {step(2, 'SUNSCREEN', at(s, tSu, 0.7, -0.1))}
      <CiteB text="National Rosacea Society, winter care, 2017" k={at(s, tSc)} y={1750} />
    </SvgI>
  );
};

// =============== I: loop — flush fades / stays → have it checked → scan → Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tF = cue('fades');
  const tSt = cue('stays');
  const tCk = cue('checked');
  const tGlowi = cue('Glowi');
  const push = 1.02 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const fade = ease(prog(s, tF - 0.4, tF + 0.6));
  const back = at(s, tSt, 0.4, 0.3);
  const scan = prog(s, tSt + 0.1, tGlowi - 0.05);
  const pts: [number, number][] = [[390, 1265], [470, 1305], [350, 1195], [700, 1265], [610, 1305], [730, 1195], [540, 1185], [540, 1290], [430, 1435], [650, 1435], [540, 1080]];
  return (
    <>
      <SvgI cam={camZoom(push, 540, FY)}>
        <Winter s={s} seed={1} wind={90} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <Face id="fI" s={s} x={540} y={FY} cheeks={Math.max(1 - 0.95 * fade, 0.7 * back)} nose={0.35 * (1 - fade)} hat={1} sc={1.06} scan={scan} rot={Math.sin(s * 0.9) * 1.2} />
          <Breath s={s} x={600} y={FY + 250} k={1 - back} />
          <Nodes pts={pts} k={at(s, tCk, 0.4, 0.3)} />
          <Pill x={W / 2} y={1640} k={at(s, tF, 0.2, 0.3) * (1 - back)} text="FADES = NORMAL" color={C.plum} fill={ICE} size={36} />
          <Pill x={W / 2} y={1640} k={back * (1 - cardK)} text="STAYS = SEE A DERMATOLOGIST" color={C.plum} fill="#FFB3BC" size={32} />
        </g>
      </SvgI>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG1, SceneG2, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), cue('In', 6), S(7), S(8), end];
