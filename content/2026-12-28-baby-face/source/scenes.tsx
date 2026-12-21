import React from 'react';
import {C, W, H, clamp, ease, easeOut, prog, rand} from './theme';
import {Beam, Fiber, wavePath} from './parts';
import {cue, S} from './timeline';
import {SkinSection, surfY, dejY} from './realskin';
import {camZoom, Pill, Label, EndCard} from './common';
import {Svg, Bg, CiteB, Chip, Arrow, Face, Cushion, CreamTube, Nodes, mix} from './kit';

// topic accent: soft peach; fat cushions = gold; bone = ivory
const PEACH = '#FFB9A3';
const IVORY = '#FFF3DC';
const SvgP: React.FC<{children: React.ReactNode; cam?: string}> = (p) => <Svg accent={PEACH} {...p} />;
const at = (s: number, t: number, a = 0.3, b = 0.35) => ease(prog(s, t - a, t + b));
const FY = 1090;

// instant photo with a face inside
const Photo: React.FC<{id: string; s: number; x: number; y: number; rot: number; sc: number; a: number; label: string; k?: number; hollow?: number}> = ({id, s, x, y, rot, sc, a, label, k = 1, hollow = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${sc})`} opacity={k}>
    <rect x={-300} y={-370} width={600} height={760} rx={16} fill="#000" opacity={0.35} filter="url(#blur12)" transform="translate(10 18)" />
    <rect x={-300} y={-370} width={600} height={760} rx={16} fill="#FBF4F1" />
    <clipPath id={`${id}ph`}><rect x={-264} y={-334} width={528} height={560} rx={6} /></clipPath>
    <g clipPath={`url(#${id}ph)`}>
      <rect x={-264} y={-334} width={528} height={560} fill={a < 0.5 ? '#C98C93' : '#7A4A5A'} />
      <circle cx={-90} cy={-150} r={260} fill="#FFE3A8" opacity={0.3} filter="url(#blur30)" />
      <Face id={id} s={s} x={0} y={-24} a={a} sc={0.66} hollow={hollow} lines={0.4 * hollow} hair={a < 0.5 ? '#6A4238' : '#4A2A2E'} />
    </g>
    <text y={318} textAnchor="middle" fontFamily="Lora" fontWeight={600} fontSize={62} fill={C.plum}>{label}</text>
  </g>
);

// =============== A: hook — photo of then, face of now ===============
export const SceneA: React.FC<{s: number}> = ({s}) => {
  const tB = cue('baby');
  const tGo = cue('go');
  const push = 1.02 + 0.09 * ease(prog(s, 0, S(1)));
  const slide = ease(prog(s, tB - 0.1, tGo + 0.25));
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={3} glow={0.5} bokeh={C.goldHot} />
      {slide > 0.01 && <Photo id="pA2" s={s + 1} x={mix(560, 712, slide)} y={mix(1060, 1210, slide)} rot={mix(-2, 8, slide)} sc={mix(1.0, 0.88, slide)} a={1} label="now" hollow={0.5} />}
      <Photo id="pA1" s={s} x={mix(540, 372, slide)} y={mix(1070, 910, slide) + Math.sin(s * 1.6) * 5} rot={mix(-3, -8, slide) + Math.sin(s * 1.1)} sc={mix(1.3, 0.9, slide)} a={0} label="then" />
    </SvgP>
  );
};

// =============== B: gravity? loose skin? → a lot happens underneath (window into the cheek) ===============
export const SceneB: React.FC<{s: number}> = ({s}) => {
  const t0 = S(1);
  const tG = cue('gravity');
  const tL = cue('loose');
  const tU = cue('underneath');
  const push = 1.02 + 0.07 * ease(prog(s, t0, S(2)));
  const gr = at(s, tG, 0.5, 0.2);
  const ls = at(s, tL, 0.3, 0.3);
  const un = ease(prog(s, tU - 0.7, tU + 0.2));
  const off = 1 - un;
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={9} glow={0.45} bokeh={C.goldHot} />
      <Face id="fB" s={s} x={540} y={FY} a={1} hollow={0.5} lines={0.5} sc={1.12} />
      {[220, 540, 860].map((x, i) => (
        <g key={i} opacity={off}><Arrow x0={x} y0={i === 1 ? 525 : 590} x1={x} y1={(i === 1 ? 620 : 780) + 14 * Math.sin(s * 4)} k={gr} color={PEACH} w={20} /></g>
      ))}
      {/* skin pinch lines */}
      <g opacity={ls * off} stroke={C.goldHot} strokeWidth={9} fill="none" strokeLinecap="round">
        <path d={`M330 ${1250} q -36 60 6 122 M296 ${1236} q -46 74 8 156`} />
        <path d={`M750 ${1250} q 36 60 -6 122 M784 ${1236} q 46 74 -8 156`} />
      </g>
      {/* window: pads glow through both cheeks */}
      {un > 0.01 && [-1, 1].map((m) => {
        const cx = 540 + m * 158;
        const cy = 1248;
        const r = 136 * un;
        return (
          <g key={m} opacity={un}>
            <circle cx={cx} cy={cy} r={r + 26} fill={C.goldHot} opacity={0.35} filter="url(#blur30)" />
            <clipPath id={`wb${m}`}><circle cx={cx} cy={cy} r={r} /></clipPath>
            <g clipPath={`url(#wb${m})`}>
              <rect x={cx - 170} y={cy - 170} width={340} height={340} fill="#8E4257" />
              <Cushion x={cx} y={cy - 52} w={256} h={98} vol={0.95} seed={m + 5} />
              <Cushion x={cx} y={cy + 52} w={250} h={102} vol={0.95} seed={m + 9} />
            </g>
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#fff" strokeWidth={9} />
          </g>
        );
      })}
      <Chip x={300} y={1590} k={gr * off} text="GRAVITY?" color={PEACH} size={36} />
      <Chip x={780} y={1590} k={ls * off} text="LOOSE SKIN?" color={C.goldHot} size={36} />
      <Pill x={W / 2} y={1610} k={un} text="LOOK UNDERNEATH" color={C.plum} fill={PEACH} size={38} />
    </SvgP>
  );
};

// ---------- the cheek in layers: skin on top, two cushion layers, deep tissue ----------
const TOP = 760;
const Layers: React.FC<{s: number; v1: number; v2: number; lift?: number; ghost?: number; seed?: number; appear1?: number; appear2?: number}> = ({s, v1, v2, lift = 0, ghost = 0, appear1 = 1, appear2 = 1}) => {
  const h1 = 210;
  const h2 = 230;
  const drop = (1 - v1) * h1 * 0.9 + (1 - v2) * h2 * 0.9;
  const skinY = TOP + drop - lift;
  const y1 = TOP + 268 + 118 + (1 - v2) * h2 * 0.9 + (1 - v1) * h1 * 0.45 - lift * 0.6;
  const y2 = TOP + 268 + h1 + 158 + (1 - v2) * h2 * 0.45;
  return (
    <g>
      <rect x={-200} y={skinY + 180} width={W + 400} height={1600} fill="#8E4257" />
      <rect x={-200} y={skinY + 180} width={W + 400} height={1600} fill="url(#fatG)" opacity={0.75} />
      {/* muscle floor */}
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M-60 ${1420 + i * 46} C 260 ${1390 + i * 46} 700 ${1460 + i * 46} 1140 ${1410 + i * 46}`} stroke="#B54A5C" strokeWidth={34} fill="none" opacity={0.75 - i * 0.05} />
      ))}
      {Array.from({length: 9}).map((_, i) => (
        <path key={i} d={`M-60 ${1412 + i * 46} C 260 ${1382 + i * 46} 700 ${1452 + i * 46} 1140 ${1402 + i * 46}`} stroke="#F09AA3" strokeWidth={4} fill="none" opacity={0.4} />
      ))}
      <g opacity={appear2} transform={`translate(0 ${(1 - appear2) * 70})`}>
        <Cushion x={200} y={y2} w={440} h={h2} vol={v2} ghost={ghost} s={s} seed={21} />
        <Cushion x={660} y={y2} w={450} h={h2} vol={v2} ghost={ghost} s={s} seed={22} />
        <Cushion x={1090} y={y2} w={390} h={h2} vol={v2} ghost={ghost} s={s} seed={23} />
      </g>
      <g opacity={appear1} transform={`translate(0 ${(1 - appear1) * 70})`}>
        <Cushion x={20} y={y1} w={360} h={h1} vol={v1} ghost={ghost} s={s} seed={24} />
        <Cushion x={410} y={y1} w={400} h={h1} vol={v1} ghost={ghost} s={s} seed={25} />
        <Cushion x={820} y={y1} w={400} h={h1} vol={v1} ghost={ghost} s={s} seed={26} />
      </g>
      {/* skin sheet on top */}
      <clipPath id="skinSheet"><rect x={-200} y={-400} width={W + 400} height={skinY + 400 + 236} /></clipPath>
      <g clipPath="url(#skinSheet)"><SkinSection s={s} top={skinY} epi={130} seed={27} /></g>
      <path d={`M-60 ${skinY + 236} C 260 ${skinY + 222} 700 ${skinY + 250} 1140 ${skinY + 234}`} stroke="#5E2232" strokeWidth={7} fill="none" opacity={0.6} />
    </g>
  );
};

// =============== C: two layers of soft pads hold the cheek up ===============
export const SceneC: React.FC<{s: number}> = ({s}) => {
  const t0 = S(2);
  const tFat = cue('fat');
  const tTwo = cue('two');
  const tHold = cue('hold');
  const push = 1.06 - 0.05 * ease(prog(s, t0 - 0.2, S(3)));
  const a1 = at(s, t0 + 0.3, 0.6, 0.5);
  const a2 = at(s, tFat, 0.5, 0.5);
  const hold = ease(prog(s, tHold - 0.3, tHold + 0.5));
  const lift = 46 * hold + 6 * Math.sin(s * 2.4) * hold;
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={15} glow={0.45} cy={560} bokeh={C.goldHot} />
      <Layers s={s} v1={1} v2={1} lift={lift} appear1={a1} appear2={a2} />
      {[240, 540, 840].map((x) => <Arrow key={x} x0={x} y0={1110} x1={x} y1={985} k={hold} color={C.white} w={18} />)}
      <Chip x={540} y={560} k={at(s, t0) * (1 - at(s, tTwo, 0.3, 0))} text="INSIDE YOUR CHEEK" color={PEACH} size={34} />
      <Chip x={540} y={560} k={at(s, tTwo, 0, 0.4) * (1 - hold)} text="2 LAYERS OF FAT PADS" color={C.goldHot} size={34} />
      <Chip x={540} y={560} k={hold} text="THEY HOLD YOUR CHEEK UP" color={C.white} size={34} />
      <Chip x={190} y={1158} k={at(s, tTwo, 0.1, 0.3)} text="TOP LAYER" color={C.goldHot} size={26} />
      <Chip x={196} y={1405} k={at(s, tTwo, -0.1, 0.5)} text="DEEP LAYER" color={C.goldHot} size={26} />
      <CiteB text="Boehm et al., Plast Reconstr Surg, 2021" k={at(s, tFat)} y={1700} />
    </SvgP>
  );
};

// =============== D: scans of 19 adults, ~11 years apart; cushions deflate ===============
export const SceneD: React.FC<{s: number}> = ({s}) => {
  const t0 = S(3);
  const tDef = cue('deflate');
  const t19 = cue('19');
  const tYr = cue('years');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(4)));
  const def = ease(prog(s, cue('time', 3) - 0.3, tDef + 0.8));
  const scanK = at(s, cue('Researchers'), 0.4, 0.4);
  const yr = 11 * ease(prog(s, t19 + 0.2, tYr + 0.3));
  const bar = (s * 0.55) % 1;
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={19} glow={0.35} cy={560} bokeh={C.goldHot} />
      <g opacity={1 - scanK}>
        <Layers s={s} v1={1 - 0.11 * def} v2={1 - 0.18 * def} ghost={def * 0.9} />
      </g>
      {/* two scan frames: first scan / ~11 years later */}
      {scanK > 0.01 && (
        <g opacity={scanK}>
          {[0, 1].map((i) => {
            const x = i ? 790 : 290;
            const v = i ? yr / 11 : 0;
            return (
              <g key={i} transform={`translate(${x} ${(1 - scanK) * 60})`} opacity={i ? 0.35 + 0.65 * clamp(yr / 3) : 1}>
                <rect x={-236} y={640} width={472} height={680} rx={40} fill="#12202B" stroke={i && yr > 8 ? PEACH : 'rgba(238,221,226,0.5)'} strokeWidth={i && yr > 8 ? 6 : 3} />
                <clipPath id={`sc${i}`}><rect x={-230} y={646} width={460} height={668} rx={36} /></clipPath>
                <g clipPath={`url(#sc${i})`}>
                  {Array.from({length: 9}).map((_, g) => <line key={g} x1={-236} x2={236} y1={680 + g * 76} y2={680 + g * 76} stroke="#6FA7BF" strokeWidth={1.5} opacity={0.25} />)}
                  {Array.from({length: 6}).map((_, g) => <line key={g} y1={640} y2={1330} x1={-190 + g * 76} x2={-190 + g * 76} stroke="#6FA7BF" strokeWidth={1.5} opacity={0.25} />)}
                  {/* face scan with the fat pads glowing through */}
                  <g opacity={0.9}><Face id={`sf${i}`} s={0} x={0} y={960} a={1} sc={0.62} hollow={0.9 * v} lines={0.5 * v} /></g>
                  <rect x={-236} y={640} width={472} height={680} fill="#3E8FB0" opacity={0.85} style={{mixBlendMode: 'color'}} />
                  <rect x={-236} y={640} width={472} height={680} fill="#0E1C26" opacity={0.3} />
                  {[-1, 1].map((m) => (
                    <g key={m}>
                      <circle cx={m * 88} cy={1050} r={100} fill="url(#goldG)" opacity={0.5} />
                      <g transform={`translate(${m * 90} 1012) scale(0.36)`}><Cushion x={0} y={0} w={330} h={170} vol={1 - 0.11 * v} ghost={v} seed={60 + i * 4 + m} /></g>
                      <g transform={`translate(${m * 84} 1086) scale(0.36)`}><Cushion x={0} y={0} w={310} h={180} vol={1 - 0.18 * v} ghost={v} seed={70 + i * 4 + m} /></g>
                    </g>
                  ))}
                  <rect x={-236} y={646 + 668 * bar - 40} width={472} height={80} fill={C.blush} opacity={0.25} filter="url(#blur12)" />
                  <rect x={-236} y={646 + 668 * bar} width={472} height={5} fill={C.blush} opacity={0.9} />
                </g>
                <Label x={0} y={1385} text={i ? `+${Math.round(yr)} YEARS` : 'FIRST SCAN'} size={34} color={i ? PEACH : C.white} />
              </g>
            );
          })}
          <Arrow x0={505} y0={1370} x1={600} y1={1370} k={clamp(yr / 4)} color={C.white} w={12} />
          {Array.from({length: 19}).map((_, i) => {
            const k = ease(clamp(prog(s, t19 - 0.6, t19 + 0.4) * 2 - i * 0.05));
            return (
              <g key={i} transform={`translate(${108 + i * 48} 1500)`} opacity={k}>
                <circle cy={-14} r={12} fill={PEACH} />
                <path d="M-18 24 Q 0 -10 18 24 Z" fill={PEACH} />
              </g>
            );
          })}
          <Label x={540} y={1590} text="19 ADULTS · ILLUSTRATION OF THE SCANS" size={24} color={C.white} k={at(s, t19)} />
        </g>
      )}
      <Chip x={540} y={560} k={at(s, tDef, 0.8, 0) * (1 - scanK)} text="CUSHIONS DEFLATE" color={C.goldHot} size={36} />
      <Chip x={540} y={560} k={scanK} text="SAME FACES, SCANNED TWICE" color={C.white} size={32} />
      <CiteB text="Boehm et al., Plast Reconstr Surg, 2021 · CT scans" k={scanK} y={1700} />
    </SvgP>
  );
};

// =============== E: -11% top, -18% deep ===============
export const SceneE: React.FC<{s: number}> = ({s}) => {
  const t0 = S(4);
  const t11 = cue('11%');
  const t18 = cue('18%');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(5)));
  const inK = at(s, t0, 0.7, 0.0);
  const a = ease(prog(s, t11 - 0.6, t11 + 0.4));
  const b = ease(prog(s, t18 - 0.6, t18 + 0.4));
  const row = (y: number, h: number, label: string, k: number, pct: number, seed: number, on: number) => (
    <g opacity={inK}>
      <ellipse cx={400} cy={y} rx={420} ry={250} fill="url(#goldG)" opacity={0.18 + 0.25 * on} />
      <Cushion x={400} y={y} w={620} h={h} vol={1 - (pct / 100) * k} ghost={on} s={s} seed={seed} />
      <Chip x={250} y={y - h / 2 - 62} k={1} text={label} color={C.goldHot} size={30} />
      <g transform={`translate(880 ${y}) scale(${0.85 + 0.15 * on})`} opacity={on}>
        <circle r={142} fill={PEACH} opacity={0.35} filter="url(#blur30)" />
        <circle r={124} fill={PEACH} />
        <text y={24} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={74} fill={C.plum}>−{Math.round(pct * k)}%</text>
        <text y={62} textAnchor="middle" fontFamily="Poppins" fontWeight={700} fontSize={22} fill={C.plum} letterSpacing={2}>VOLUME</text>
      </g>
      {/* air leaving */}
      {on > 0.1 && k < 0.99 && Array.from({length: 6}).map((_, i) => {
        const ph = (s * 1.4 + i / 6) % 1;
        return <circle key={i} cx={720 + ph * 90} cy={y - 60 + i * 24 - ph * 20} r={10 * (1 - ph) + 3} fill="#FFF3DC" opacity={(1 - ph) * 0.9} />;
      })}
    </g>
  );
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={25} glow={0.35} bokeh={C.goldHot} />
      {row(800, 300, 'TOP LAYER', a, 11, 31, at(s, t11, 0.6, 0))}
      {row(1330, 330, 'DEEP LAYER', b, 18, 33, at(s, t18, 0.6, 0))}
      <CiteB text="Boehm et al., Plast Reconstr Surg, 2021 · 19 adults, ~11 years" k={inK} y={1660} />
    </SvgP>
  );
};

// =============== F: the frame moves — side view, upper jaw draws back; cushion loses support ===============
export const SceneF: React.FC<{s: number}> = ({s}) => {
  const t0 = S(5);
  const tJaw = cue('jaw');
  const tBack = cue('back', 5);
  const tSup = cue('support');
  const push = 1.0 + 0.08 * ease(prog(s, t0, S(6)));
  const inK = at(s, t0, 0.7, 0);
  const mv = ease(prog(s, tJaw + 0.1, tBack + 0.5));
  const sag = ease(prog(s, cue('cushions', 5) - 0.2, tSup + 0.3));
  const d = 44 * mv;
  const hl = at(s, tJaw, 0.6, 0.1);
  const maxilla = (dx: number) => `M560 960 C 610 950 ${700 - dx} 962 ${742 - dx} 1010 C ${756 - dx} 1040 ${716 - dx} 1066 ${724 - dx} 1100 C ${738 - dx} 1140 ${768 - dx} 1166 ${764 - dx} 1206 L ${740 - dx} 1230 L 560 1230 C 540 1140 540 1050 560 960 Z`;
  return (
    <SvgP cam={camZoom(push, 600, 1080)}>
      <Bg s={s} seed={35} glow={0.45} bokeh={IVORY} />
      <g opacity={inK}>
        {/* profile silhouette facing right */}
        <path d={`M250 1560 C 270 1440 240 1360 210 1250 C 130 1000 170 640 480 590 C 660 566 770 640 784 770 C 790 826 780 850 796 890 C 816 930 868 1000 ${880} 1030 C 884 1052 852 1062 838 1070 C 836 1090 ${846 - 10 * mv} 1104 ${852 - 14 * mv} 1124 C ${856 - 14 * mv} 1146 836 1154 832 1164 C 846 1176 ${856 - 10 * mv} 1192 846 1212 C 836 1230 822 1236 826 1262 C 846 1310 830 1370 770 1386 C 700 1400 640 1390 600 1420 C 580 1470 590 1520 610 1560 Z`} fill="#D9A09B" opacity={0.42} stroke="#F9D9D2" strokeWidth={6} />
        <defs>
          <radialGradient id="boneG" gradientUnits="userSpaceOnUse" cx={520} cy={720} r={680}>
            <stop offset="0" stopColor="#FFFAEE" />
            <stop offset="0.55" stopColor="#F7E3C6" />
            <stop offset="1" stopColor="#CFA784" />
          </radialGradient>
        </defs>
        {/* cranial base + midface block so the bones read as one skull */}
        <path d="M300 1000 C 330 1090 400 1110 450 1084 C 520 1060 600 1060 700 1000 L 726 890 L 560 860 L 330 940 Z" fill="url(#boneG)" stroke="#C9AE8E" strokeWidth={4} />
        <ellipse cx={420} cy={1010} rx={20} ry={16} fill="#5E3A3A" opacity={0.7} />
        {/* skull dome + brow + cheekbone */}
        <path d="M300 1010 C 200 800 300 640 490 636 C 640 634 726 710 738 800 C 742 842 720 860 716 880 C 660 850 580 860 566 920 C 556 960 520 980 470 990 C 400 1000 340 1000 300 1010 Z" fill="url(#boneG)" stroke="#C9AE8E" strokeWidth={5} />
        <path d="M566 920 C 590 990 690 990 716 884 C 690 846 590 850 566 920 Z" fill="#3E1822" stroke="#C9AE8E" strokeWidth={6} />
        <path d="M470 990 C 530 990 590 990 640 984 L 640 1024 C 560 1040 480 1030 440 1040 Z" fill="url(#boneG)" stroke="#C9AE8E" strokeWidth={4} />
        {/* lower jaw */}
        <path d="M430 1050 C 450 1040 480 1060 480 1100 C 486 1180 500 1240 560 1270 C 640 1290 700 1280 760 1262 C 800 1262 806 1320 780 1350 C 700 1380 560 1370 480 1320 C 420 1270 400 1120 430 1050 Z" fill="url(#boneG)" stroke="#C9AE8E" strokeWidth={5} />
        {Array.from({length: 5}).map((_, i) => <rect key={i} x={600 + i * 32} y={1240} width={26} height={34} rx={8} fill="#fff" stroke="#C9AE8E" strokeWidth={3} />)}
        {/* upper jaw: original outline + receding bone */}
        <path d={maxilla(d)} fill={hl > 0.3 ? '#FFD3BC' : 'url(#boneG)'} stroke={hl > 0.3 ? PEACH : '#C9AE8E'} strokeWidth={5 + 4 * hl} />
        {Array.from({length: 5}).map((_, i) => <rect key={i} x={600 + i * 32 - d * 0.55} y={1206} width={26} height={36} rx={8} fill="#fff" stroke="#C9AE8E" strokeWidth={3} />)}
        <path d={maxilla(0)} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="16 12" opacity={mv} />
        <Arrow x0={980} y0={1100} x1={800 - 40 * mv} y1={1100} k={hl} color={PEACH} w={18} />
        {/* cushion resting on the bone */}
        <g transform={`translate(${-10 * mv} ${34 * sag}) rotate(${8 * sag} 640 1070)`}>
          <Cushion x={640 - d * 0.5} y={1070} w={196} h={120} vol={1 - 0.14 * sag} seed={41} s={s} ghost={0} />
        </g>
      </g>
      <Chip x={540} y={530} k={inK * (1 - hl)} text="THE FRAME MOVES TOO" color={IVORY} size={34} />
      <Chip x={540} y={530} k={hl * clamp(1 - sag * 2.4)} text="UPPER JAW DRAWS BACK" color={PEACH} size={34} />
      <Chip x={540} y={530} k={clamp(sag * 2 - 1)} text="LESS SUPPORT" color={C.goldHot} size={36} />
      <Label x={540} y={1640} text="ILLUSTRATION · CHANGE EXAGGERATED" size={24} color={C.white} k={mv} />
      <CiteB text="Mendelson & Wong, Aesthetic Plast Surg, 2012" k={inK} y={1710} />
    </SvgP>
  );
};

// =============== G: less collagen → fabric drapes ===============
export const SceneG: React.FC<{s: number}> = ({s}) => {
  const t0 = S(6);
  const tC = cue('collagen');
  const tD = cue('drape');
  const tSp = cue('springing');
  const push = 1.04 - 0.03 * ease(prog(s, t0, S(7)));
  const less = ease(prog(s, tC - 0.5, tC + 0.9));
  const dr = ease(prog(s, tD - 0.4, tD + 0.7));
  const poke = Math.max(0, Math.sin(clamp(prog(s, tSp - 0.3, tSp + 0.9)) * Math.PI));
  const sagY = (x: number) => dr * 120 * Math.sin((clamp((x + 60) / 1200)) * Math.PI) + poke * 40 * Math.exp(-((x - 540) ** 2) / 40000);
  const xs = Array.from({length: 41}).map((_, i) => -60 + i * 30);
  const top = 760;
  const band = (o: number) => xs.map((x) => `${x} ${(top + o + sagY(x) + 5 * Math.sin(x / 90)).toFixed(1)}`).join(' L ');
  const bandR = (o: number) => [...xs].reverse().map((x) => `${x} ${(top + o + sagY(x) + 5 * Math.sin(x / 90)).toFixed(1)}`).join(' L ');
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={45} glow={0.45} cy={560} bokeh={C.goldHot} />
      {/* dermis with springs */}
      <path d={`M ${band(120)} L ${W + 100} 2100 L -60 2100 Z`} fill="url(#derm)" />
      {Array.from({length: 7}).map((_, i) => {
        const gone = i % 2 === 1 ? less : 0;
        const y = top + 230 + i * 104;
        const amp = mix(26, 13, less);
        const d = Array.from({length: 151}).map((_, q) => -60 + q * 8).map((x) => `${x} ${(y + sagY(x) * (1 - i * 0.1) + Math.sin(x / mix(22, 38, less) + i + s * 0.5) * amp).toFixed(1)}`).join(' L ');
        const w = mix(24, 13, less);
        return (
          <g key={i} opacity={1 - 0.8 * gone}>
            <path d={`M ${d}`} stroke="#5E2232" strokeWidth={w + 7} fill="none" strokeLinecap="round" opacity={0.35} strokeDasharray={gone > 0.5 ? '120 60' : undefined} />
            <path d={`M ${d}`} stroke="#F2D7BE" strokeWidth={w} fill="none" strokeLinecap="round" strokeDasharray={gone > 0.5 ? '120 60' : undefined} />
            <path d={`M ${d}`} stroke="#FFF8EE" strokeWidth={w * 0.3} fill="none" strokeLinecap="round" opacity={0.85} transform="translate(0 -5)" strokeDasharray={gone > 0.5 ? '120 60' : undefined} />
          </g>
        );
      })}
      {/* fibroblasts: the collagen makers slow down */}
      {[[200, 1070], [560, 1180], [880, 1050], [330, 1400], [760, 1430]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y + sagY(x) * 0.6}) rotate(${i * 9 - 16})`}>
          <ellipse rx={90} ry={34} fill={C.goldHot} opacity={0.35 * (1 - less)} filter="url(#blur12)" />
          <path d="M-82 0 C -40 -34 40 -34 82 0 C 40 32 -40 32 -82 0 Z" fill="#C2596A" stroke="#F9C9C9" strokeWidth={3} />
          <ellipse rx={20} ry={12} fill="#6E2438" />
        </g>
      ))}
      {/* skin fabric on top */}
      <path d={`M ${band(0)} L ${bandR(130)} Z`} fill="url(#cellG)" stroke="#C98892" strokeWidth={4} />
      {[34, 66, 98].map((o) => <path key={o} d={`M ${band(o)}`} stroke="#C98892" strokeWidth={3} strokeDasharray="70 14" fill="none" opacity={0.55} />)}
      <path d={`M ${band(4)}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.7} />
      <path d={`M-60 ${top} L ${W + 80} ${top}`} stroke="#fff" strokeWidth={5} strokeDasharray="16 14" opacity={0.8 * dr} />
      <Chip x={540} y={560} k={at(s, t0) * (1 - at(s, tD, 0.4, 0))} text={less > 0.4 ? 'LESS NEW COLLAGEN' : 'COLLAGEN = SPRINGS'} color={less > 0.4 ? PEACH : C.goldHot} size={34} />
      <Chip x={540} y={560} k={dr} text="TENDS TO DRAPE" color={PEACH} size={36} />
      <CiteB text="Varani et al., Am J Pathol, 2006" k={at(s, tC)} y={1745} />
    </SvgP>
  );
};

// =============== H: cream can't refill; sunscreen + not smoking protect the fabric ===============
export const SceneH: React.FC<{s: number}> = ({s}) => {
  const t0 = S(7);
  const tRef = cue('refill');
  const tBut = cue('But', 7);
  const tSun = cue('sunscreen');
  const tSmo = cue('smoking');
  const push = 1.0 + 0.05 * ease(prog(s, t0, S(8)));
  const cr = at(s, t0, 0.5, 0.6);
  const no = at(s, tRef, 0.2, 0.4) * (1 - at(s, tBut, 0.2, 0.2));
  const sun = at(s, tSun, 0.7, 0.1);
  const sm = at(s, tSmo, 0.5, 0.2);
  const skinTop = TOP + 0.11 * 210 * 0.9 + 0.18 * 230 * 0.9;
  return (
    <SvgP cam={camZoom(push, 540, 1080)}>
      <Bg s={s} seed={55} glow={0.4} cy={560} bokeh={C.goldHot} />
      <Layers s={s} v1={0.89} v2={0.82} />
      {/* cream sits on top */}
      <path d={`M${540 - 430 * cr} ${skinTop - 2} C ${540 - 360 * cr} ${skinTop - 50 * cr} ${540 - 120 * cr} ${skinTop - 56 * cr} 540 ${skinTop - 46 * cr} C ${540 + 130 * cr} ${skinTop - 60 * cr} ${540 + 370 * cr} ${skinTop - 48 * cr} ${540 + 430 * cr} ${skinTop + 2} Z`} fill="#FFFDFB" opacity={0.95 * (1 - sun)} />
      <g opacity={1 - sun}><CreamTube x={730} y={620} rot={38} sc={0.72} squeeze={cr} /></g>
      {/* blocked arrows */}
      {no > 0.01 && [260, 540, 820].map((x) => (
        <g key={x} opacity={no}>
          <Arrow x0={x} y0={skinTop + 20} x1={x} y1={skinTop + 150} k={no} color={C.white} w={14} />
          <path d={`M${x - 34} ${skinTop + 196} l 68 68 M${x + 34} ${skinTop + 196} l -68 68`} stroke={C.uvb} strokeWidth={18} strokeLinecap="round" />
        </g>
      ))}
      {/* sun + shield */}
      {sun > 0.01 && (
        <g opacity={sun}>
          <circle cx={230} cy={560} r={330} fill="url(#sunGlow)" opacity={0.85} />
          <circle cx={230} cy={560} r={70} fill={C.goldHot} />
          {[0, 1, 2].map((i) => {
            const x1 = 330 + i * 230;
            return (
              <g key={i}>
                <Beam d={wavePath(260 + i * 34, 600 - i * 14, x1, skinTop - 66, 12, 46, s * 9)} color={C.uva} w={8} />
                <Beam d={wavePath(x1, skinTop - 66, x1 + 90, skinTop - 210, 12, 46, s * 9, 0.8)} color={C.uva} w={6} o={0.6} />
                <circle cx={x1} cy={skinTop - 62} r={28} fill="#fff" opacity={0.6 + 0.3 * Math.sin(s * 8 + i)} filter="url(#blur4)" />
              </g>
            );
          })}
          <path d={`M-60 ${skinTop - 50} C 260 ${skinTop - 66} 760 ${skinTop - 44} 1140 ${skinTop - 58}`} stroke={C.goldHot} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M-60 ${skinTop - 54} C 260 ${skinTop - 70} 760 ${skinTop - 48} 1140 ${skinTop - 62}`} stroke="#fff" strokeWidth={6} fill="none" strokeLinecap="round" />
        </g>
      )}
      <Chip x={176} y={skinTop - 118} k={sun} text="SUNSCREEN" color={C.goldHot} size={26} />
      {/* no smoking */}
      {sm > 0.01 && (
        <g transform={`translate(890 600) scale(${0.85 + 0.15 * sm})`} opacity={sm}>
          <circle r={116} fill="rgba(23,10,16,0.82)" stroke={C.uvb} strokeWidth={14} />
          <rect x={-66} y={6} width={98} height={26} rx={4} fill="#fff" />
          <rect x={32} y={6} width={34} height={26} rx={4} fill={C.gold} />
          <path d="M-70 -8 q -14 -20 4 -34 q 16 -14 2 -34" stroke={C.blush} strokeWidth={7} fill="none" strokeLinecap="round" />
          <path d="M-82 -82 L 82 82" stroke={C.uvb} strokeWidth={14} />
        </g>
      )}
      <Chip x={540} y={1590} k={at(s, tRef, 0.4, 0.2) * (1 - sun)} text="CREAM CAN'T REFILL CUSHIONS" color={C.white} size={32} />
      <Chip x={540} y={1590} k={sun} text="PROTECT THE FABRIC" color={C.goldHot} size={36} />
      <CiteB text="Hughes et al., Ann Intern Med, 2013 · Guyuron et al., PRS, 2009" k={sun} y={1700} />
    </SvgP>
  );
};

// =============== I: loop — the face morphs then → now, from the inside; photo returns; scan; Glowi ===============
export const SceneI: React.FC<{s: number}> = ({s}) => {
  const t0 = S(8);
  const tCh = cue('changed');
  const tIn = cue('inside');
  const tFlaw = cue('flaw');
  const tGlowi = cue('Glowi');
  const push = 1.02 + 0.07 * ease(prog(s, t0, tGlowi));
  const cardK = ease(prog(s, tGlowi - 0.2, tGlowi + 0.6));
  const a = ease(prog(s, tCh - 0.5, tIn + 0.1));
  const lay = ease(prog(s, tFlaw - 0.6, tFlaw + 0.2));
  const scan = prog(s, tFlaw + 0.2, tGlowi - 0.05);
  const glow = at(s, tIn, 0.6, 0.2) * (1 - lay);
  const x = mix(540, 640, lay);
  const y = mix(FY, 1130, lay);
  const sc = mix(1.12, 1.0, lay);
  const pts: [number, number][] = [[500, 1230], [570, 1270], [470, 1160], [790, 1230], [710, 1270], [810, 1160], [640, 1150], [640, 1250], [560, 1400], [720, 1400], [640, 1000], [540, 1010], [740, 1010]];
  return (
    <>
      <SvgP cam={camZoom(push, 540, 1080)}>
        <Bg s={s} seed={3} glow={0.5} bokeh={C.goldHot} />
        <g opacity={1 - ease(prog(s, tGlowi - 0.3, tGlowi + 0.3))}>
          <Face id="fI" s={s} x={x} y={y} a={a} hollow={0.35 * a} lines={0.3 * a} smile={1.3} sc={sc} scan={scan} hair={a < 0.5 ? '#6A4238' : '#4A2A2E'} />
          {glow > 0.01 && [-1, 1].map((m) => <ellipse key={m} cx={540 + m * 150} cy={1215} rx={150} ry={110} fill="url(#goldG)" opacity={glow * (0.7 + 0.3 * Math.sin(s * 6))} />)}
          <Nodes pts={pts} k={at(s, tFlaw + 0.7, 0.3, 0.3)} />
          {lay > 0.01 && <Photo id="pI" s={s} x={mix(-200, 235, lay)} y={690} rot={-9 + Math.sin(s * 1.1)} sc={0.52} a={0} label="then" k={lay} />}
          <Pill x={W / 2} y={1630} k={at(s, tCh, 0.3, 0.3) * (1 - lay)} text="CHANGED FROM THE INSIDE" color={C.plum} fill={PEACH} size={34} />
          <Pill x={W / 2} y={1630} k={lay * (1 - cardK)} text="NOT A FLAW. JUST TIME." color={C.plum} fill={C.goldHot} size={36} />
        </g>
      </SvgP>
      {cardK > 0 && <EndCard s={s} tGlowi={tGlowi} cardK={cardK} />}
    </>
  );
};

export const SCENES: React.FC<{s: number}>[] = [SceneA, SceneB, SceneC, SceneD, SceneE, SceneF, SceneG, SceneH, SceneI];
export const bounds = (end: number) => [0, S(1), S(2), S(3), S(4), S(5), S(6), S(7), S(8), end];
