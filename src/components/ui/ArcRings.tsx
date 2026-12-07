import type { Ref } from "react";
import styles from "./ArcRings.module.css";

// Tick marks around the outer ring
const TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  const r1 = i % 5 ? 45.5 : 44;
  const r2 = 47;
  const f = (n: number) => +n.toFixed(2);
  return { x1: f(50 + r1 * Math.sin(a)), y1: f(50 - r1 * Math.cos(a)), x2: f(50 + r2 * Math.sin(a)), y2: f(50 - r2 * Math.cos(a)) };
});

/** Arc-reactor style HUD rings, slowly counter-rotating (still under reduced motion).
    Size and position come from `className`. */
export function ArcRings({ className, ref }: { className?: string; ref?: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className={`${styles.rings} ${className ?? ""}`} aria-hidden>
      <svg className={styles.r1} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="48" fill="none" stroke="#22324A" strokeWidth=".25" strokeDasharray="1 2" />
        <path d="M50 2a48 48 0 0 1 34 14" fill="none" stroke="#6CC7FF" strokeWidth=".5" opacity=".6" />
      </svg>
      <svg className={styles.r2} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#22324A" strokeWidth=".35" />
        <path d="M50 10a40 40 0 0 1 0 80" fill="none" stroke="#6CC7FF" strokeWidth=".3" strokeDasharray=".6 1.4" opacity=".7" />
        <circle cx="90" cy="50" r=".9" fill="#FFC857" />
      </svg>
      <svg className={styles.r3} viewBox="0 0 100 100">
        <g stroke="#52688A" strokeWidth=".3">
          {TICKS.map((t, i) => (
            <line key={i} {...t} />
          ))}
        </g>
      </svg>
    </div>
  );
}
