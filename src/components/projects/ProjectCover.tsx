import type { CSSProperties, ReactNode } from "react";
import { useId } from "react";
import styles from "./ProjectCover.module.css";

/** Generated HUD schematics for projects that don't have screenshots yet. */
export type CoverKind = "lots" | "branches" | "pulse" | "ratings" | "wave" | "hand" | "devices";

const A = "#6CC7FF";
const G = "#FFC857";
const M = "#8FA2BD";
const B = "#22324A";

// Deterministic pseudo-random, so covers render identically on server and client
const rand = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const delay = (s: number) => ({ "--d": `${s.toFixed(2)}s` }) as CSSProperties;
const fx = (n: number) => +n.toFixed(1);

function Caption({ x = 40, children }: { x?: number; children: ReactNode }) {
  return (
    <text x={x} y={232} fill={M} fontSize={9} letterSpacing={1.5}>
      {children}
    </text>
  );
}

const LOTS = (() => {
  const r = rand(7);
  return Array.from({ length: 28 }, (_, i) => ({ x: 40 + (i % 7) * 46, y: 50 + Math.floor(i / 7) * 42, f: r() }));
})();

const BRANCH_ENDS = [
  [300, 60],
  [250, 100],
  [330, 160],
  [190, 200],
] as const;

const PULSE = (() => {
  const r = rand(3);
  let d = "M20 150";
  for (let x = 20; x <= 380; x += 6) {
    const burst = x > 180 && x < 300;
    d += ` L${x} ${fx(150 + (burst ? Math.sin(x / 4) * 55 : (r() - 0.5) * 14))}`;
  }
  return d;
})();

const RATINGS = [
  ["4.7", "#4ADE80"],
  ["4.3", "#4ADE80"],
  ["3.7", G],
  ["2.6", "#F87171"],
] as const;

const WAVE = (() => {
  const r = rand(11);
  return Array.from({ length: 46 }, (_, i) => fx(10 + Math.abs(Math.sin(i / 5)) * 70 * (0.5 + r() * 0.5)));
})();

// 21 MediaPipe-style hand landmarks and the bones between them
const HAND_POINTS = [
  [200, 205], [170, 190], [150, 165], [135, 142], [122, 122], [175, 135], [170, 100], [167, 78], [165, 58], [200, 130], [200, 92],
  [200, 68], [200, 46], [225, 135], [230, 100], [233, 78], [235, 60], [248, 145], [258, 118], [264, 100], [270, 84],
] as const;
const HAND_BONES = [
  [0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11],
  [11, 12], [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17],
] as const;

const ART: Record<CoverKind, () => ReactNode> = {
  // SharkPark: campus lot occupancy map
  lots: () => (
    <>
      {LOTS.map(({ x, y, f }, i) => (
        <g key={i}>
          <rect x={x} y={y} width={36} height={30} fill="none" stroke={B} />
          <rect
            className={styles.fade}
            style={delay(i * 0.07)}
            x={x + 3}
            y={fx(y + 27 - f * 24)}
            width={30}
            height={fx(f * 24)}
            fill={f > 0.82 ? G : A}
            opacity={f > 0.82 ? 0.9 : 0.55}
          />
        </g>
      ))}
      <Caption>28 LOTS · LIVE OCCUPANCY</Caption>
    </>
  ),
  // Branch: roadmap branches diverging from one trunk
  branches: () => (
    <>
      <path d="M30 125H370" stroke={M} strokeWidth={1.5} />
      {BRANCH_ENDS.map(([x, y], i) => {
        const sx = 60 + i * 35;
        const c = i ? A : G;
        return (
          <g key={i}>
            <path
              className={styles.draw}
              style={delay(i * 0.25)}
              d={`M${sx} 125C${sx + 40} 125 ${sx + 40} ${y} ${sx + 80} ${y}H${x}`}
              fill="none"
              stroke={c}
              strokeWidth={1.5}
              pathLength={1}
            />
            <circle cx={x} cy={y} r={4} fill={c} />
          </g>
        );
      })}
      <Caption x={30}>ONE ROADMAP · EVERYONE&apos;S PACE</Caption>
    </>
  ),
  // Vigil: rhythmic-movement trace crossing an alert threshold
  pulse: () => (
    <>
      <path d="M20 95H380" stroke={G} strokeDasharray="4 4" opacity={0.7} />
      <text x={22} y={88} fill={G} fontSize={8}>
        THRESHOLD
      </text>
      <path className={styles.draw} d={PULSE} fill="none" stroke={A} strokeWidth={1.5} pathLength={1} />
      <Caption x={20}>SUSTAINED MOTION · INCIDENT</Caption>
    </>
  ),
  // RateMyProf: rating badges stacked like the injected tiles
  ratings: () => (
    <>
      {RATINGS.map(([v, c], i) => (
        <g key={v} className={styles.fade} style={delay(i * 0.12)}>
          <rect x={40} y={40 + i * 44} width={320} height={34} fill="#0E1521" stroke={B} />
          <rect x={48} y={46 + i * 44} width={40} height={22} fill={c} opacity={0.9} />
          <text x={68} y={61 + i * 44} textAnchor="middle" fill="#04070C" fontSize={11} fontWeight={700}>
            {v}
          </text>
          <rect x={100} y={52 + i * 44} width={150 - i * 20} height={6} fill={M} opacity={0.5} />
          <rect x={100} y={62 + i * 44} width={90 - i * 10} height={4} fill={M} opacity={0.3} />
        </g>
      ))}
      <Caption>RATINGS · INLINE · NO TAB SWITCHING</Caption>
    </>
  ),
  // JARVIS: voice waveform
  wave: () => (
    <>
      {WAVE.map((h, i) => (
        <rect
          key={i}
          className={styles.bar}
          style={delay(i * 0.04)}
          x={fx(30 + i * 7.6)}
          y={fx(120 - h / 2)}
          width={3.4}
          height={h}
          fill={i % 9 === 4 ? G : A}
          opacity={0.85}
        />
      ))}
      <Caption x={30}>LOCAL · ON-DEVICE · NO CLOUD</Caption>
    </>
  ),
  // Hand Tracking HUD: 21 landmarks, thumb and index tips in gold
  hand: () => (
    <>
      {HAND_BONES.map(([a, b]) => (
        <line
          key={`${a}-${b}`}
          x1={HAND_POINTS[a][0]}
          y1={HAND_POINTS[a][1]}
          x2={HAND_POINTS[b][0]}
          y2={HAND_POINTS[b][1]}
          stroke={A}
          strokeWidth={1.4}
          opacity={0.8}
        />
      ))}
      {HAND_POINTS.map(([x, y], i) => {
        const tip = i === 4 || i === 8;
        return (
          <circle
            key={i}
            className={styles.fade}
            style={delay(i * 0.03)}
            cx={x}
            cy={y}
            r={[4, 8, 12, 16, 20].includes(i) ? 4.5 : 3}
            fill={tip ? G : "#080D15"}
            stroke={tip ? G : A}
            strokeWidth={1.4}
          />
        );
      })}
      <path
        d="M88 40h18M88 40v18M312 40h-18M312 40v18M88 215h18M88 215v-18M312 215h-18M312 215v-18"
        stroke={M}
        fill="none"
      />
      <Caption x={30}>21 LANDMARKS · PINCH = CLICK</Caption>
    </>
  ),
  // MacMultipeer: Mac, iPad and iPhone linked peer-to-peer
  devices: () => (
    <>
      <rect x={60} y={70} width={130} height={85} rx={3} fill="none" stroke={A} strokeWidth={1.5} />
      <path d="M45 160h160l-10 8H55z" fill="none" stroke={A} strokeWidth={1.5} />
      <rect x={245} y={55} width={70} height={95} rx={5} fill="none" stroke={A} strokeWidth={1.5} />
      <rect x={300} y={150} width={36} height={66} rx={6} fill="none" stroke={A} strokeWidth={1.5} />
      <path
        className={styles.dash}
        d="M190 105C220 100 225 95 245 98M190 130C240 150 270 170 300 180M280 150V150C285 155 290 160 300 165"
        fill="none"
        stroke={G}
        strokeDasharray="5 5"
        strokeWidth={1.3}
      />
      <Caption x={30}>MAC ⇄ IPAD ⇄ IPHONE · PEER TO PEER</Caption>
    </>
  ),
};

/** A project's HUD schematic. `live` plays its draw-in animation (the helix
    sets it on the locked-on card, so each schematic animates as it arrives). */
export function ProjectCover({ kind, live = false }: { kind: CoverKind; live?: boolean }) {
  const gridId = `grid-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      viewBox="0 0 400 250"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      className={`${styles.svg} font-mono ${live ? styles.live : ""}`}
    >
      <defs>
        <pattern id={gridId} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke={B} strokeWidth={0.6} />
        </pattern>
      </defs>
      <rect width="400" height="250" fill="#080D15" />
      <rect width="400" height="250" fill={`url(#${gridId})`} opacity={0.7} />
      {ART[kind]()}
    </svg>
  );
}
