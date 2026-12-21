import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {cue, S} from './timeline';
import {SkinSection, surfY} from './realskin';
import {camZoom, Pill, Label, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Arrow, Hand, GelPump, CreamTube, Faucet, Bubbles, Nodes, mix} from './kit';

// topic accent: mint (sanitizer gel); gold = the skin's own oils
const MINT = '#9FE3D0';
const SvgM: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={MINT} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));

// =============== A: hook — gel lands on a cracked hand ===============
const HX = 500;
const HY = 1230;
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tCr = cue('cracking');
  const push = 1.02 + 0.09 * ease(prog(s, 0, S(1)));
  const crack = 0.35 + 0.65 * at(s, tCr, 0.6, 0.5);
  const drop = (s * 0.9) % 1;
  const px = 832;
  const py = 800;
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <Bg s={s} seed={3} glow={0.35} bokeh={MINT} />
      <Hand id="hA" x={HX} y={HY} sc={1.12} rot={-6} crack={crack} red={0.35 + 0.65 * at(s, tCr, 0.4, 0.5)} glowRim={MINT} />
      <GelPump x={px} y={py} s={s} accent={MINT} sc={1.02} press={Math.sin(clamp(drop * 2) * Math.PI)} />
      {/* gel stream dripping onto the knuckles */}
      <path d={`M${px - 122} ${py - 214} C ${px - 124} ${py - 100}, 650 900, 610 ${1020}`} stroke={MINT} strokeWidth={20} fill="none" opacity={0.85} strokeLinecap="round" />
      <path d={`M${px - 126} ${py - 210} C ${px - 128} ${py - 100}, 646 900, 606 ${1010}`} stroke="#F4FFFB" strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" strokeDasharray="60 40" strokeDashoffset={-s * 260} />
      <ellipse cx={590} cy={1050} rx={100 + 34 * Math.sin(s * 3) + 30 * prog(s, 0, 2)} ry={48} fill={MINT} opacity={0.62} />
      <ellipse cx={566} cy={1036} rx={46} ry={13} fill="#fff" opacity={0.75} />
      <Pill x={W / 2} y={1610} k={at(s, tCr, 0.2, 0.3)} text="SANITIZER TO BLAME?" color={C.plum} fill={MINT} size={36} />
    </SvgM>
  );
};

// =============== B: the suspect (gel) vs the bigger culprit (the sink) ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tSt = cue('stings');
  const tBut = cue('But', 1);
  const tSink = cue('sink', 1);
  const sw = ease(prog(s, tBut - 0.1, tBut + 0.9));
  const lit = at(s, tBut + 0.8, 0.3, 0.3);
  const lx = mix(300, 740, sw);
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(2)));
  const sting = at(s, tSt, 0.3, 0.2) * (1 - sw);
  return (
    <SvgM cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={11} glow={0.12} />
      {/* bathroom shelf + tiles */}
      <g opacity={0.35} stroke="rgba(238,221,226,0.28)" strokeWidth={3}>
        {Array.from({length: 7}).map((_, i) => <line key={i} x1={-60} x2={1140} y1={560 + i * 130} y2={560 + i * 130} />)}
        {Array.from({length: 9}).map((_, i) => <line key={'v' + i} y1={430} y2={1340} x1={20 + i * 130} x2={20 + i * 130} />)}
      </g>
      {/* moving spotlight */}
      <path d={`M${mix(540, lx, 0.8) - 46} 440 L ${mix(540, lx, 0.8) + 46} 440 L ${lx + 290} 1420 L ${lx - 290} 1420 Z`} fill={C.goldHot} opacity={0.22} filter="url(#blur12)" />
      <ellipse cx={lx} cy={1420} rx={330} ry={64} fill={C.goldHot} opacity={0.34} filter="url(#blur12)" />
      <rect x={-200} y={1400} width={1500} height={700} fill="#6A3A4A" />
      <rect x={-200} y={1400} width={1500} height={12} fill="#F3D6D6" opacity={0.6} />
      {/* basin */}
      <path d="M500 1330 L 1010 1330 C 1000 1500 930 1560 755 1560 C 580 1560 510 1500 500 1330 Z" fill="#F4E6EA" stroke="#A98592" strokeWidth={5} />
      <ellipse cx={755} cy={1332} rx={255} ry={44} fill="#DCC3CB" stroke="#FFF8FA" strokeWidth={8} />
      <ellipse cx={755} cy={1342} rx={205} ry={28} fill="#A9DBEE" opacity={0.85} />
      <Faucet x={690} y={880} s={s} sc={0.98} len={462} flow={0.85} />
      <Bubbles s={s} x={560} y={1270} w={380} h={80} n={24} k={0.4 + 0.6 * lit} seed={4} />
      <rect x={-200} y={-200} width={1500} height={2400} fill={C.plumInk} opacity={0} />
      <g opacity={1 - 0.45 * sw}>
        <GelPump x={280} y={1200} s={s} accent={MINT} sc={1.12} />
      </g>
      {/* sting sparks */}
      {sting > 0.01 && Array.from({length: 9}).map((_, i) => {
        const a = (i / 9) * Math.PI * 2 + 0.2;
        const r = 215 + 26 * Math.sin(s * 14 + i * 2);
        return <path key={i} d={`M${280 + Math.cos(a) * r} ${1190 + Math.sin(a) * r * 1.2} l ${Math.cos(a) * 40} ${Math.sin(a) * 40}`} stroke={C.uvb} strokeWidth={12} strokeLinecap="round" opacity={sting} />;
      })}
      <Chip x={280} y={860} k={at(s, tSt, 0.2, 0.3) * (1 - 0.6 * sw)} text="USUAL SUSPECT" color={MINT} size={28} />
      <Chip x={700} y={520} k={lit} text="BIGGER CULPRIT" color={C.uvb} size={34} />
      <CiteB text="Boyce et al., Infect Control Hosp Epidemiol, 2000" k={at(s, tBut)} y={1700} />
    </SvgM>
  );
};

// ---------------- skin wall: cells + golden oil seal ----------------
const WT = 960; // wall top
const BW = 206;
const BH = 78;
const ROWS = 5;
const gaps = (r: number, c: number) => rand(r * 13 + c * 7 + 3);
const Wall: React.FC<{s: number; build: number; oil: number; loss: number; shine?: number}> = ({s, build, oil, loss, shine = 0}) => {
  const hh = ROWS * (BH + 16);
  return (
    <g>
      <rect x={-200} y={WT + hh - 6} width={W + 400} height={1200} fill="url(#derm)" />
      {Array.from({length: 26}).map((_, i) => (
        <ellipse key={i} cx={rand(i * 3) * W} cy={WT + hh + 60 + rand(i * 7) * 460 + Math.sin(s + i) * 6} rx={34} ry={9} fill="#F6D2C8" opacity={0.22} transform={`rotate(${rand(i) * 30 - 15} ${rand(i * 3) * W} ${WT + hh + 200})`} />
      ))}
      {/* oil seal behind the cells */}
      <rect x={-60} y={WT - 14} width={W + 120} height={hh + 12} fill="#3E1822" />
      <rect x={-60} y={WT - 14} width={W + 120} height={hh + 12} fill="url(#padG)" opacity={oil * (1 - 0.25 * loss)} />
      {shine > 0 && <rect x={-60 + ((s * 400) % 1700) - 300} y={WT - 14} width={150} height={hh + 12} fill="#fff" opacity={0.4 * shine} filter="url(#blur12)" />}
      {/* eroded seal: dark gaps from the top down */}
      {Array.from({length: ROWS}).map((_, r) =>
        Array.from({length: 7}).map((__, c) => {
          const x = -70 + c * (BW + 16) + (r % 2) * ((BW + 16) / 2);
          const y = WT + r * (BH + 16);
          const k = clamp(loss * 1.9 - r * 0.32) * (gaps(r, c) > 0.25 ? 1 : 0.35);
          return (
            <g key={`${r}-${c}`} opacity={k}>
              <rect x={x - 14} y={y - 4} width={13} height={BH + 10} fill="#3E1822" />
              <rect x={x - 6} y={y - 15} width={BW + 10} height={13} fill="#3E1822" />
            </g>
          );
        }),
      )}
      {Array.from({length: ROWS}).map((_, r) =>
        Array.from({length: 7}).map((__, c) => {
          const k = ease(clamp(build * 2.4 - (ROWS - r) * 0.22 - c * 0.04));
          const lift = loss * (r === 0 ? 1 : r === 1 ? 0.5 : 0.1) * (gaps(r, c) - 0.4);
          const x = -70 + c * (BW + 16) + (r % 2) * ((BW + 16) / 2);
          const y = WT + r * (BH + 16) - (1 - k) * 90 - lift * 22;
          return (
            <g key={`${r}${c}`} opacity={k} transform={`rotate(${lift * 9} ${x + BW / 2} ${y + BH / 2})`}>
              <rect x={x} y={y} width={BW} height={BH} rx={34} fill="url(#cellG)" stroke="#C98892" strokeWidth={3} />
              <rect x={x + 26} y={y + 10} width={BW - 70} height={9} rx={4.5} fill="#fff" opacity={0.55} />
              <ellipse cx={x + BW / 2} cy={y + BH / 2 + 4} rx={26} ry={13} fill="#B9737F" opacity={0.45} />
            </g>
          );
        }),
      )}
    </g>
  );
};
const OilDrop: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r} fill="url(#globule)" stroke="#D9A04E" strokeWidth={2} />
    <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.24} fill="#FFFBEA" opacity={0.9} />
  </g>
);

// =============== C: wall sealed with oil → soap grabs it → water rinses it away ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tSeal = cue('sealed');
  const tSoap = cue('Soap');
  const tLift = cue('lifts');
  const tRin = cue('rinses');
  const build = prog(s, t0 - 0.6, cue('wall', 2) + 0.6);
  const oil = at(s, tSeal, 0.4, 0.5);
  const soap = at(s, tSoap, 0.5, 0.4);
  const lift = ease(prog(s, tLift - 0.35, tLift + 0.85));
  const rin = ease(prog(s, cue('water', 2) - 0.2, tRin + 0.75));
  const push = 1.08 - 0.08 * ease(prog(s, t0 - 0.3, t0 + 2)) + 0.04 * ease(prog(s, tSoap, S(3)));
  return (
    <SvgM cam={camZoom(push, 540, 1100)}>
      <rect x={-200} y={-200} width={W + 400} height={1300} fill="url(#sky)" />
      <Bg s={s} seed={21} glow={0.12} cy={820} bokeh={C.goldHot} />
      <Wall s={s} build={build} oil={oil} loss={lift} shine={oil * (1 - soap)} />
      {/* a few dirt specks on the surface */}
      {Array.from({length: 12}).map((_, i) => {
        const x0 = 60 + i * 88;
        const g = ease(clamp(lift * 1.3 - rand(i) * 0.3));
        return <ellipse key={i} cx={x0 + rin * 1300 * (0.6 + rand(i))} cy={WT - 14 - g * (110 + rand(i * 3) * 100)} rx={13} ry={9} fill="#5B4038" opacity={build * (1 - rin * 0.6)} />;
      })}
      {/* soap: micelles that surround oil and carry it up, then off with the water */}
      {soap > 0.01 && Array.from({length: 9}).map((_, i) => {
        const x0 = 90 + i * 112;
        const g = ease(clamp(lift * 1.4 - rand(i * 3) * 0.4));
        const y = mix(WT - 190 - (i % 3) * 46 - (1 - soap) * 300, WT - 40, ease(clamp(soap * 1.2)) * (1 - g)) - g * (10 + rand(i * 5) * 40);
        const x = x0 + Math.sin(s * 1.6 + i) * 8 + rin * 1300 * (0.7 + 0.5 * rand(i));
        return (
          <g key={i} opacity={soap}>
            {Array.from({length: 12}).map((__, j) => {
              const a = (j / 12) * Math.PI * 2 + s * 0.6;
              return (
                <g key={j}>
                  <line x1={x + Math.cos(a) * 24} y1={y + Math.sin(a) * 24} x2={x + Math.cos(a) * 46} y2={y + Math.sin(a) * 46} stroke="#F7F3F5" strokeWidth={4} opacity={0.85} />
                  <circle cx={x + Math.cos(a) * 50} cy={y + Math.sin(a) * 50} r={9} fill={MINT} stroke="#fff" strokeWidth={2} />
                </g>
              );
            })}
            <OilDrop x={x} y={y} r={24 * clamp(g * 3)} />
          </g>
        );
      })}
      <Bubbles s={s} x={-20} y={WT - 200} w={1120} h={160} n={30} k={soap * 0.7 * (1 - rin)} seed={9} />
      {/* rinse wave sweeping left → right */}
      {rin > 0.01 && (
        <g opacity={clamp(rin * 4)}>
          <path d={`M-300 ${WT - 18} L -300 ${WT - 300} C ${-200 + rin * 1300} ${WT - 330} ${-60 + rin * 1300} ${WT - 300} ${60 + rin * 1300} ${WT - 190} C ${120 + rin * 1300} ${WT - 120} ${90 + rin * 1300} ${WT - 40} ${180 + rin * 1300} ${WT - 18} Z`} fill="#7FC3E2" />
          <path d={`M-300 ${WT - 18} L -300 ${WT - 300} C ${-200 + rin * 1300} ${WT - 330} ${-60 + rin * 1300} ${WT - 300} ${60 + rin * 1300} ${WT - 190} C ${120 + rin * 1300} ${WT - 120} ${90 + rin * 1300} ${WT - 40} ${180 + rin * 1300} ${WT - 18} Z`} fill="#A8DDF2" opacity={0.55} stroke="#F1FBFF" strokeWidth={7} />
          {Array.from({length: 12}).map((_, i) => <path key={i} d={`M${((s * 500 + i * 190) % 1500) - 300} ${WT - 60 - (i % 5) * 44} q 50 -14 100 0`} stroke="#fff" strokeWidth={6} fill="none" opacity={(((s * 500 + i * 190) % 1500) - 200) < rin * 1300 ? 0.7 : 0} strokeLinecap="round" />)}
        </g>
      )}
      <Chip x={540} y={560} k={at(s, cue('wall', 2)) * (1 - soap)} text={oil > 0.4 ? 'SEALED WITH NATURAL OILS' : 'YOUR SKIN: A WALL OF CELLS'} color={oil > 0.4 ? C.goldHot : C.blush} />
      <Chip x={540} y={530} k={soap * clamp(1 - rin * 4)} text="SOAP GRABS OIL" color={MINT} />
      <Chip x={540} y={560} k={clamp(rin * 3 - 0.9)} text="WATER CARRIES IT AWAY" color="#A8DDF2" />
      <CiteB text="WHO hand hygiene guidelines, 2009 · Harvard Health, 2020" k={at(s, tSoap)} y={1690} />
    </SvgM>
  );
};

// =============== D: alcohol — dissolves too, but no scrub, no rinse, moisturizer built in ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tDis = cue('dissolve');
  const tScr = cue('scrubbing');
  const tRin = cue('rinse', 3);
  const tMoi = cue('moisturizer');
  const gel = ease(prog(s, t0 - 0.5, t0 + 0.7));
  const dis = at(s, tDis, 0.2, 0.7);
  const moi = ease(prog(s, cue('gels', 3) - 0.2, tMoi + 0.4));
  const push = 1.02 + 0.05 * ease(prog(s, t0, S(4)));
  const gone = clamp(1 - moi * 4);
  const no = (x: number, k: number, label: string, child: React.ReactNode) => (
    <g transform={`translate(${x} 590) scale(${0.85 + 0.15 * k})`} opacity={k}>
      <circle r={112} fill="rgba(23,10,16,0.72)" stroke={C.blush} strokeWidth={4} />
      {child}
      <path d="M-76 76 L 76 -76" stroke={C.uvb} strokeWidth={14} strokeLinecap="round" />
      <Label x={0} y={158} text={label} size={28} color={C.white} />
    </g>
  );
  const surf = (x: number) => WT - 30 - 105 * gel * (0.75 + 0.25 * Math.sin(x / 170 + s * 0.8));
  const xs = Array.from({length: 29}).map((_, i) => -60 + i * 43);
  return (
    <SvgM cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={31} glow={0.25} cy={820} bokeh={MINT} />
      <Wall s={s} build={1} oil={1} loss={0.22 * dis * (1 - moi)} shine={moi} />
      {/* oils loosen into the gel and stay put */}
      <path d={`M -60 ${WT - 14} L ${xs.map((x) => `${x} ${surf(x).toFixed(1)}`).join(' L ')} L ${W + 100} ${WT - 14} Z`} fill={MINT} opacity={0.5} />
      <path d={`M ${xs.map((x) => `${x} ${surf(x).toFixed(1)}`).join(' L ')}`} stroke="#F4FFFB" strokeWidth={8} fill="none" opacity={0.9} />
      {Array.from({length: 16}).map((_, i) => {
        const x = 40 + i * 66;
        const h = dis * (16 + rand(i * 3) * 56) * (1 - 0.8 * moi);
        return <OilDrop key={i} x={x + Math.sin(s * 1.3 + i) * 10} y={WT - 8 - h} r={12 + rand(i) * 9} o={dis} />;
      })}
      {/* emollient beads sinking into the seams */}
      {moi > 0.01 && Array.from({length: 14}).map((_, i) => {
        const ph = clamp(moi * 1.5 - rand(i * 3) * 0.5);
        const x = 36 + i * 78;
        return (
          <g key={i} opacity={moi}>
            <circle cx={x} cy={mix(WT - 90, WT + 20 + (i % 3) * 94, ph)} r={18} fill="#FFFDFB" stroke={MINT} strokeWidth={5} />
          </g>
        );
      })}
      {no(330, at(s, tScr, 0.2, 0.3) * gone, 'NO SCRUB', (
        <g><rect x={-54} y={-20} width={108} height={36} rx={14} fill={C.rose} />{Array.from({length: 7}).map((_, i) => <line key={i} x1={-42 + i * 14} x2={-42 + i * 14} y1={16} y2={50} stroke={C.blush} strokeWidth={7} strokeLinecap="round" />)}</g>
      ))}
      {no(750, at(s, tRin, 0.35, 0.2) * gone, 'NO RINSE', (
        <g><path d="M-44 -34 L 14 -34 Q 40 -34 40 -8 L 40 4" stroke={C.blush} strokeWidth={18} fill="none" strokeLinecap="round" /><path d="M40 26 C 62 54 56 72 40 72 C 24 72 18 54 40 26 Z" fill="#A8DDF2" /></g>
      ))}
      <Chip x={540} y={560} k={at(s, t0 + 0.2) * (1 - at(s, tScr, 0.5, 0))} text="ALCOHOL DISSOLVES SOME OIL" color={MINT} />
      <Chip x={540} y={560} k={clamp(moi * 2 - 0.7)} text="MANY GELS ADD MOISTURIZER" color={C.white} />
      <CiteB text="WHO guidelines, 2009 · Kampf & Ennen, BMC Dermatol, 2006" k={at(s, t0 + 0.3)} y={1690} />
    </SvgM>
  );
};

// =============== E: the trial — 32 nurses, 2 weeks each, real scores ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t32 = cue('32');
  const tW = cue('weeks');
  const tSoap = cue('soap', 4);
  const tD = cue('doubled');
  const tG = cue('gel', 4);
  const tR = cue('rise');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(5)));
  const nurses = at(s, t0, 0.75, 0.1);
  const cards = at(s, tW, 0.9, 0.1);
  const so = ease(prog(s, tSoap, tD + 0.4));
  const ge = ease(prog(s, tG - 0.35, tG + 0.55));
  const card = (x: number, name: string, col: string, k: number, a: number, b: number, crack: number, red: number) => {
    const v = mix(a, b, k);
    return (
      <g opacity={cards} transform={`translate(${x} ${(1 - cards) * 80})`}>
        <rect x={-232} y={700} width={464} height={850} rx={46} fill="rgba(238,221,226,0.08)" stroke={k > 0.4 ? col : 'rgba(238,221,226,0.35)'} strokeWidth={k > 0.4 ? 5 : 2.5} />
        <clipPath id={`cd${x}`}><rect x={-226} y={706} width={452} height={440} rx={40} /></clipPath>
        <g clipPath={`url(#cd${x})`}>
          <ellipse cx={0} cy={950} rx={230} ry={230} fill="url(#accG)" opacity={0.35} />
          <Hand id={`hE${x}`} x={8} y={1010} sc={0.56} crack={crack} red={red} film={name === 'GEL' ? 0.6 * ge : 0} />
        </g>
        <Label x={0} y={1204} text={name} size={36} color={col} />
        <Label x={0} y={1252} text="IRRITATION + DRYNESS" size={24} color={C.blush} />
        {/* gauge 0-7 from real data */}
        <rect x={-180} y={1280} width={360} height={44} rx={22} fill="rgba(255,255,255,0.12)" />
        <rect x={-180} y={1280} width={360 * (v / 6)} height={44} rx={22} fill={col} />
        <line x1={-180 + 360 * (a / 6)} x2={-180 + 360 * (a / 6)} y1={1268} y2={1336} stroke="#fff" strokeWidth={5} />
        <text x={0} y={1432} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={84} fill={C.white}>
          {v.toFixed(1)}
        </text>
        <Label x={0} y={1492} text={`START ${a.toFixed(1)}`} size={24} color={C.blush} />
      </g>
    );
  };
  return (
    <SvgM cam={camZoom(push, 540, 1050)}>
      <Bg s={s} seed={41} glow={0.2} />
      {/* 32 nurses gather, then shrink into a row at the top */}
      {Array.from({length: 32}).map((_, i) => {
        const k = ease(clamp(nurses * 2 - i * 0.03));
        const gx = 170 + (i % 8) * 106;
        const gy = 890 + Math.floor(i / 8) * 180;
        const tx = 122 + (i % 16) * 56;
        const ty = 580 + Math.floor(i / 16) * 54;
        const x = mix(gx, tx, cards);
        const y = mix(gy, ty, cards);
        const sc = mix(1.35, 0.52, cards);
        return (
          <g key={i} opacity={k} transform={`translate(${x} ${y}) scale(${sc})`}>
            <path d="M-34 52 C -34 10 34 10 34 52 Z" fill={MINT} />
            <circle cy={-10} r={22} fill="#F2C8BC" />
            <path d="M-24 -14 C -24 -42 24 -42 24 -14 C 12 -22 -12 -22 -24 -14 Z" fill="#fff" />
            <path d="M-6 -30 h12 M0 -36 v12" stroke={C.uvb} strokeWidth={4} />
            <path d="M-8 34 h16 M0 26 v16" stroke="#fff" strokeWidth={5} />
          </g>
        );
      })}
      <Chip x={540} y={cards > 0.5 ? 500 : 1590} k={at(s, t32, 0.5, 0.1) * Math.abs(2 * cards - 1)} text={cards > 0.5 ? '32 NURSES · 2 WEEKS EACH' : `${Math.round(32 * easeOut(prog(s, t32 - 0.5, t32 + 0.3)))} NURSES`} color={C.white} size={34} />
      {/* head to head: soap bar vs gel pump */}
      <g opacity={nurses * (1 - cards)}>
        <g transform={`translate(${250 + 40 * ease(prog(s, t0, t32))} 640)`}>
          <rect x={-120} y={-62} width={240} height={124} rx={52} fill="#F9DDE2" stroke="#C98892" strokeWidth={5} />
          <rect x={-78} y={-34} width={156} height={68} rx={30} fill="none" stroke="#C98892" strokeWidth={4} />
          <Label x={2} y={11} text="SOAP" size={30} color={C.roseDeep} />
          <Bubbles s={s} x={-130} y={-100} w={250} h={50} n={9} k={0.9} seed={3} />
        </g>
        <text x={540} y={664} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={62} fill={C.goldHot}>VS</text>
        <GelPump x={830 - 40 * ease(prog(s, t0, t32))} y={650} s={s} accent={MINT} sc={0.52} />
      </g>
      {card(292, 'SOAP', C.uvb, so, 2.0, 4.8, 0.95 * so, 0.2 + 0.8 * so)}
      {card(788, 'GEL', MINT, ge, 2.7, 2.0, 0, 0.1)}
      <CiteB text="Boyce et al., Infect Control Hosp Epidemiol, 2000 · self-rated" k={nurses} y={1690} />
    </SvgM>
  );
};

// =============== F: why it sting — gel finds an existing crack; warning light ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tFind = cue('finds');
  const tCr = cue('cracks', 5);
  const tBurn = cue('burn');
  const tWarn = cue('warning');
  const push = 1.0 + 0.1 * ease(prog(s, t0, S(6)));
  const top = 960;
  const cx = 540;
  const y0 = surfY(cx, top);
  const flow = ease(prog(s, tFind - 0.5, tCr + 0.5));
  const zap = at(s, tCr, 0.0, 0.5);
  const warn = at(s, tWarn, 0.6, 0.1);
  const pulse = 0.5 + 0.5 * Math.sin(s * 7);
  const crackP = `M${cx - 78} ${y0 - 8} L ${cx - 34} ${y0 + 90} L ${cx - 46} ${y0 + 150} L ${cx - 6} ${y0 + 290} L ${cx + 26} ${y0 + 150} L ${cx + 20} ${y0 + 80} L ${cx + 80} ${y0 - 8} Z`;
  return (
    <SvgM cam={camZoom(push, 540, 1130)}>
      <Bg s={s} seed={51} glow={0.4} cy={700} bokeh={MINT} />
      {Array.from({length: 14}).map((_, i) => { const ph = (s * 0.12 + rand(i * 3)) % 1; return <circle key={i} cx={90 + rand(i * 7) * 900} cy={900 - ph * 420} r={8 + rand(i) * 20} fill="rgba(159,227,208,0.18)" stroke={MINT} strokeWidth={2.5} opacity={0.75 * Math.sin(ph * Math.PI) * (1 - warn)} />; })}
      <SkinSection s={s} top={top} epi={230} seed={14} flush={0.4 + 0.5 * zap} />
      <circle cx={cx} cy={y0 + 200} r={260} fill="url(#redG)" opacity={0.35 + 0.3 * zap * pulse} />
      <path d={crackP} fill="#2E0C16" stroke="#8E1F33" strokeWidth={8} strokeLinejoin="round" />
      {/* nerve with branches */}
      <g stroke="#FFE9B0" fill="none" strokeLinecap="round" opacity={0.95}>
        <path d={`M${cx - 6} ${y0 + 318} C ${cx + 40} ${y0 + 420} ${cx - 70} ${y0 + 500} ${cx + 10} ${y0 + 760}`} strokeWidth={16} />
        <path d={`M${cx - 6} ${y0 + 330} L ${cx - 60} ${y0 + 260} M${cx - 6} ${y0 + 330} L ${cx + 60} ${y0 + 250} M${cx} ${y0 + 360} L ${cx - 120} ${y0 + 330} M${cx + 10} ${y0 + 380} L ${cx + 130} ${y0 + 330}`} strokeWidth={9} />
      </g>
      {zap > 0.01 && [0, 1, 2].map((i) => {
        const ph = (s * 1.4 + i / 3) % 1;
        return <circle key={i} cx={cx + Math.sin(ph * 5) * 26} cy={y0 + 330 + ph * 420} r={24} fill={C.goldHot} opacity={zap * (1 - ph)} filter="url(#blur4)" />;
      })}
      {/* gel puddle flowing in */}
      <clipPath id="ckF"><path d={crackP} /></clipPath>
      <g clipPath="url(#ckF)"><rect x={cx - 120} y={y0 - 20} width={240} height={330 * flow} fill={MINT} opacity={0.85} /></g>
      <path d={`M${cx - 420} ${y0 - 6} C ${cx - 380} ${y0 - 90} ${cx - 120} ${y0 - 110} ${cx} ${y0 - 100} C ${cx + 140} ${y0 - 110} ${cx + 380} ${y0 - 90} ${cx + 420} ${y0 - 2} Z`} fill={MINT} opacity={0.62} />
      <ellipse cx={cx - 150} cy={y0 - 72} rx={110} ry={13} fill="#fff" opacity={0.65} />
      {zap > 0.01 && Array.from({length: 8}).map((_, i) => {
        const a = -Math.PI * (0.02 + 0.96 * (i / 7)) + Math.PI;
        const r = 150 + 24 * Math.sin(s * 16 + i * 2);
        return <path key={i} d={`M${cx + Math.cos(a) * r} ${y0 + 290 + Math.sin(a) * r * 0.8} l ${Math.cos(a) * 34} ${Math.sin(a) * 28}`} stroke={C.uvb} strokeWidth={11} strokeLinecap="round" opacity={zap} />;
      })}
      <Chip x={250} y={y0 + 170} k={at(s, tCr, 0.2, 0.3)} text="OLD CRACK" color={C.white} size={27} />
      <Chip x={830} y={y0 + 420} k={at(s, tCr, -0.2, 0.7)} text="NERVE" color={C.goldHot} size={27} />
      {/* warning lamp */}
      {warn > 0.01 && (
        <g transform={`translate(540 640) scale(${0.8 + 0.2 * warn})`} opacity={warn}>
          <circle r={230} fill={C.uvb} opacity={0.18 + 0.22 * pulse} filter="url(#blur30)" />
          <path d="M0 -112 L 122 96 Q 128 112 108 112 L -108 112 Q -128 112 -122 96 Z" fill={C.uvb} stroke="#FFE4DE" strokeWidth={8} strokeLinejoin="round" />
          <rect x={-12} y={-44} width={24} height={88} rx={12} fill="#fff" />
          <circle cy={74} r={15} fill="#fff" />
        </g>
      )}
      <Chip x={540} y={600} k={at(s, t0 + 0.2) * (1 - at(s, tBurn, 0.5, 0))} text="WHY THE STING?" color={MINT} size={34} />
      <CiteB text="Löffler & Kampf, J Hosp Infect, 2008" k={at(s, tFind)} y={1690} />
    </SvgM>
  );
};

// =============== G: lukewarm → pat until damp → thick cream ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tL = cue('lukewarm');
  const tP = cue('Pat');
  const tD = cue('damp');
  const tT = cue('Then', 6);
  const tC = cue('cream', 6);
  const wash = 1 - at(s, tP, 0.25, 0.1);
  const pat = at(s, tP, 0.05, 0.35) * (1 - at(s, tT, 0.4, 0));
  const cream = at(s, tT, 0.2, 0.4);
  const film = ease(prog(s, tC - 0.5, S(7) - 0.2));
  const push = 1.06 - 0.06 * ease(prog(s, t0, S(7)));
  const step = (i: number, label: string, k: number) => (
    <g transform={`translate(${210 + i * 330} 1610)`} opacity={0.35 + 0.65 * k}>
      <circle cy={-6} r={34} fill={k > 0.5 ? MINT : 'rgba(23,10,16,0.7)'} stroke={MINT} strokeWidth={3} />
      <text y={8} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={36} fill={k > 0.5 ? C.plum : MINT}>{i + 1}</text>
      <Label x={0} y={72} text={label} size={26} color={C.white} />
    </g>
  );
  return (
    <SvgM cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={61} glow={0.32} bokeh={MINT} />
      <g opacity={wash}><Faucet x={500} y={735} s={s} sc={0.7} flow={0} col={2000} /></g>
      <Hand id="hG" x={520} y={1235} sc={1.0} rot={-4} crack={0.8 * (1 - 0.58 * film)} red={0.6 * (1 - 0.7 * film)} film={film} glowRim={cream > 0.4 ? C.goldHot : MINT} />
      {/* wash */}
      <g opacity={wash}>
        <Faucet x={500} y={735} s={s} sc={0.7} len={430} pipe={false} />
        {Array.from({length: 10}).map((_, i) => {
          const ph = (s * 0.8 + i / 10) % 1;
          return <path key={i} d={`M${430 + i * 22} ${1020 + ph * 400} q 10 20 0 40`} stroke="#D8F2FC" strokeWidth={9} fill="none" opacity={0.75 * Math.sin(ph * Math.PI)} strokeLinecap="round" />;
        })}
        {/* thermometer */}
        <g transform="translate(205 860)" opacity={at(s, tL, 0.9, -0.3)}>
          <rect x={-26} y={-170} width={52} height={250} rx={26} fill="rgba(23,10,16,0.75)" stroke={C.blush} strokeWidth={5} />
          <circle cy={100} r={46} fill={C.gold} stroke={C.blush} strokeWidth={5} />
          <rect x={-12} y={-30} width={24} height={120} rx={12} fill={C.gold} />
          <Label x={0} y={196} text="LUKEWARM" size={25} color={C.goldHot} />
        </g>
      </g>
      {/* drops left on damp skin */}
      {Array.from({length: 13}).map((_, i) => {
        const x = 390 + rand(i * 3) * 270;
        const y = 1065 + rand(i * 7) * 340;
        return <g key={i} opacity={at(s, t0 + 0.4) * (1 - film)}><ellipse cx={x} cy={y} rx={12} ry={14} fill="#CFEFFA" opacity={0.85} /><circle cx={x - 4} cy={y - 5} r={4} fill="#fff" /></g>;
      })}
      {/* towel pats */}
      {pat > 0.01 && (
        <g opacity={pat} transform={`translate(${620 + 26 * Math.sin(s * 7)} ${1035 + 34 * Math.abs(Math.sin(s * 7))}) rotate(12)`}>
          <path d="M-190 -170 C -120 -200 120 -190 210 -160 C 230 -40 220 120 190 210 C 90 240 -100 230 -180 200 C -210 80 -210 -60 -190 -170 Z" fill="#FBF1F3" stroke="#D3B3BD" strokeWidth={4} />
          {Array.from({length: 40}).map((_, i) => <circle key={i} cx={-160 + rand(i * 3) * 340} cy={-150 + rand(i * 5) * 340} r={6} fill="#E6CDD5" opacity={0.7} />)}
          <path d="M-196 130 C -60 160 90 164 204 140 M-196 160 C -60 190 90 194 200 168" stroke={MINT} strokeWidth={14} fill="none" />
        </g>
      )}
      {/* cream */}
      {cream > 0.01 && (
        <g opacity={cream}>
          <CreamTube x={820} y={755 - 60 * (1 - cream)} rot={32} sc={1.05} squeeze={film} />
          <path d={`M722 917 C 690 965 650 985 ${610 - 30 * film} ${mix(985, 1065, film)}`} stroke="#FFFDFB" strokeWidth={30} fill="none" strokeLinecap="round" opacity={1 - prog(film, 0.7, 1)} />
          <path d="M470 1105 q 40 -46 80 0 t 80 0 t 60 -10" stroke="#FFFDFB" strokeWidth={34} fill="none" strokeLinecap="round" opacity={clamp(film * 4) * (1 - 0.8 * prog(film, 0.5, 1))} />
        </g>
      )}
      <rect x={-200} y={1520} width={W + 400} height={600} fill={C.plumInk} opacity={0.55} filter="url(#blur30)" />
      <rect x={50} y={1545} width={980} height={170} rx={60} fill="rgba(23,10,16,0.82)" />
      {step(0, 'LUKEWARM', at(s, tL, 0.4, 0.1))}
      {step(1, 'JUST DAMP', at(s, tP, 0.2, 0.3))}
      {step(2, 'THICK CREAM', at(s, tT, 0.1, 0.4))}
      <CiteB text="American Academy of Dermatology, dry-hands advice (read 2026)" k={at(s, tL)} y={1750} />
    </SvgM>
  );
};

// =============== H: loop — same hand, cream by the sink, scan + Glowi ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tCream = cue('cream', 7);
  const tGlowi = cue('Glowi');
  const push = 1.02 + 0.08 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const cr = at(s, tCream, 0.6, 0.2);
  const heal = ease(prog(s, tCream - 0.6, tCream + 0.6));
  const scan = prog(s, tCream + 0.3, tGlowi - 0.05);
  const pts: [number, number][] = [[380, 1060], [470, 1030], [570, 1030], [650, 1070], [350, 890], [450, 850], [560, 870], [440, 1210], [540, 1240], [620, 1190]];
  return (
    <>
      <SvgM cam={camZoom(push, 540, 1100)}>
        <Bg s={s} seed={3} glow={0.35} bokeh={MINT} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
        <g opacity={1 - cr}><Faucet x={790} y={730} s={s} sc={0.62} flow={0} col={2200} /></g>
        <Hand id="hH" x={HX} y={HY} sc={1.12} rot={-6} crack={0.8 * (1 - 0.58 * heal)} red={0.7 * (1 - 0.75 * heal)} film={heal * 0.9} scan={scan} glowRim={heal > 0.5 ? C.goldHot : MINT} />
        <g opacity={1 - cr}>
          <Faucet x={790} y={730} s={s} sc={0.62} len={330} pipe={false} />
          <Bubbles s={s} x={700} y={890} w={180} h={90} n={12} k={0.9} seed={12} />
        </g>
        <g opacity={cr}><CreamTube x={830} y={790} sc={1.1} rot={10} /></g>
        <Nodes pts={pts} k={ease(prog(s, tCream + 0.5, tCream + 1.0)) * (1 - cardK)} />
        <Pill x={W / 2} y={1610} k={at(s, t0 + 0.3) * (1 - cr)} text="KEEP WASHING" color={C.plum} fill={MINT} size={36} />
        <Pill x={W / 2} y={1610} k={cr * (1 - cardK)} text="CREAM AT THE SINK" color={C.plum} fill={C.goldHot} size={36} />
        </g>
      </SvgM>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), end];
