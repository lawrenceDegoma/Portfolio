"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Image from "next/image";
import { Brackets, StatusDot } from "@/components/ui/hud";
import { ArcRings } from "@/components/ui/ArcRings";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { PROJECTS } from "@/components/projects/data";
import styles from "./LockOn.module.css";

const PHONE = "(max-width: 1023px)";
const MONO = "font-mono text-[11px] uppercase tracking-[0.14em]";
/** Where the reticle rests: on the face, as a fraction of the photo */
const HOME = { x: 0.5, y: 0.3 };

const CALLOUTS: { key: string; value: ReactNode; go: string; href: string; anchor: [number, number]; delay: number }[] = [
  { key: "Builds", value: <><em>{PROJECTS.length}</em> projects on this site</>, go: "View work", href: "#projects", anchor: [0.14, 0.3], delay: 1.25 },
  { key: "Status", value: <>Open to <em>full-time</em> SWE roles</>, go: "Get in touch", href: "#contact", anchor: [0.86, 0.52], delay: 1.45 },
  { key: "Stack", value: "TypeScript · Python · Swift", go: "My stack", href: "#about", anchor: [0.14, 0.78], delay: 1.65 },
];

interface Line {
  d: string;
  /** Boot delay, counted from page load so lines draw in step with their callouts even after a slow hydration */
  delay: number;
  len: number;
  x: number;
  y: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** The portrait as a target display: rings, a mouse-tracked reticle and callouts that link into the page. */
export default function LockOn() {
  const phone = useMediaQuery(PHONE);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [lines, setLines] = useState<Line[]>([]);
  const [hot, setHot] = useState<number | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const calloutRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const reticleRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLSpanElement>(null);
  const aimRef = useRef<(x: number, y: number) => void>(() => {});
  const reduceRef = useRef(reduce);
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  // ---- Leader lines: callout edge → a point on the photo
  const layout = useCallback(() => {
    const stage = stageRef.current;
    const photo = photoRef.current;
    if (!stage || !photo || window.matchMedia(PHONE).matches) return setLines([]);
    const s = stage.getBoundingClientRect();
    const p = photo.getBoundingClientRect();
    const since = performance.now() / 1000;
    setLines(
      CALLOUTS.map(({ anchor: [ax, ay], delay }, i) => {
        const r = calloutRefs.current[i]!.getBoundingClientRect();
        const x2 = r1(p.left - s.left + p.width * ax);
        const y2 = r1(p.top - s.top + p.height * ay);
        const left = r.left + r.width / 2 < p.left + p.width / 2;
        const x1 = r1((left ? r.right : r.left) - s.left);
        const y1 = r1(r.top - s.top + 22);
        const xm = left ? Math.max(x1 + 14, x2 - 30) : Math.min(x1 - 14, x2 + 30);
        return { d: `M${x1} ${y1} H${xm} L${x2} ${y2}`, delay: Math.max(0, r1(delay - since)), len: Math.ceil(Math.abs(xm - x1) + Math.hypot(x2 - xm, y2 - y1)), x: x2, y: y2 };
      }),
    );
  }, []);

  useLayoutEffect(layout, [layout, phone]);

  useEffect(() => {
    let alive = true;
    const ro = new ResizeObserver(layout);
    if (stageRef.current) ro.observe(stageRef.current);
    document.fonts.ready.then(() => alive && layout());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [layout]);

  // ---- Reticle: eases toward the aim point. Drawn imperatively, no re-renders.
  useEffect(() => {
    const photo = photoRef.current;
    const ret = reticleRef.current;
    const track = trackRef.current;
    if (!photo || !ret || !track) return;
    let tx = HOME.x;
    let ty = HOME.y;
    let x = tx;
    let y = ty;
    let raf = 0;
    const place = () => {
      ret.style.transform = `translate(${x * photo.clientWidth}px, ${y * photo.clientHeight}px)`;
      track.textContent = `TRK ${x.toFixed(2)} / ${y.toFixed(2)}`;
    };
    const tick = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      place();
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    aimRef.current = (nx, ny) => {
      tx = nx;
      ty = ny;
      if (reduceRef.current) {
        x = tx;
        y = ty;
        place();
      } else if (!raf) raf = requestAnimationFrame(tick);
    };
    const ro = new ResizeObserver(place);
    ro.observe(photo);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      aimRef.current = () => {};
    };
  }, []);

  function onPointerMove(e: React.PointerEvent) {
    if (e.pointerType !== "mouse" || !photoRef.current) return;
    const p = photoRef.current.getBoundingClientRect();
    const clamp = (n: number) => Math.min(0.94, Math.max(0.06, n));
    aimRef.current(clamp((e.clientX - p.left) / p.width), clamp((e.clientY - p.top) / p.height));
  }

  return (
    <div ref={stageRef} className={styles.stage} onPointerMove={onPointerMove} onPointerLeave={() => aimRef.current(HOME.x, HOME.y)}>
      <ArcRings className={styles.rings} />

      <svg className={styles.lines} aria-hidden>
        {lines.map((l, i) => {
          const style = { "--len": l.len, "--d": `${l.delay}s` } as CSSProperties;
          return (
            <g key={CALLOUTS[i].key} style={style}>
              <path d={l.d} className={hot === i ? styles.hot : undefined} />
              <circle cx={l.x} cy={l.y} r={3} />
            </g>
          );
        })}
      </svg>

      <figure className={styles.figure}>
        <Brackets lockOn />
        <div ref={photoRef} className={styles.photo}>
          <Image
            src="/profile.webp"
            alt="Lawrence Degoma"
            fill
            sizes="(max-width: 1023px) 324px, 280px"
            className="object-cover object-top"
            preload
          />
          <span aria-hidden className={styles.sweep} />
          <div ref={reticleRef} aria-hidden className={styles.reticle}>
            <svg viewBox="-32 -32 64 64">
              <circle r="18" fill="none" stroke="#6CC7FF" strokeWidth="1" strokeDasharray="4 5" opacity=".9" />
              <path d="M-30 0h8M22 0h8M0 -30v8M0 22v8" stroke="#6CC7FF" strokeWidth="1" />
              <path d="M-4 0h8M0 -4v8" stroke="#FFC857" strokeWidth="1" />
            </svg>
            <span ref={trackRef} className={styles.track} />
          </div>
          <span aria-hidden className={`${styles.idTag} ${MONO} text-accent`}>
            <StatusDot />
            <span>
              ID · <b className="font-medium text-text">L. Degoma</b>
            </span>
          </span>
        </div>
        <figcaption className="flex items-center justify-between gap-4 px-1 pb-0.5 pt-2.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          <span>Fig. 01 — Portrait</span>
          <span>CS @ CSULB</span>
        </figcaption>
      </figure>

      <div className={styles.callouts}>
        {CALLOUTS.map((c, i) => (
          <a
            key={c.key}
            ref={(el) => {
              calloutRefs.current[i] = el;
            }}
            href={c.href}
            className={`${styles.callout} ${styles[`c${i}`]}`}
            style={{ "--d": `${c.delay}s` } as CSSProperties}
            onPointerEnter={() => setHot(i)}
            onPointerLeave={() => setHot(null)}
            onFocus={() => setHot(i)}
            onBlur={() => setHot(null)}
          >
            <span className={`${styles.key} block ${MONO} text-muted`}>{c.key}</span>
            <span className={styles.value}>{c.value}</span>
            <span className={`${styles.go} ${MONO} text-accent`}>
              {c.go} <span aria-hidden>→</span>
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
