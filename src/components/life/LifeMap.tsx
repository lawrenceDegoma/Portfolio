"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { ArcRings } from "@/components/ui/ArcRings";
import { decodeText } from "@/components/ui/decode";
import { StatusDot } from "@/components/ui/hud";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { EDGES, HOBBIES, NODES, neighbors, nodeById, nodeNumber, type EdgeKind, type LifeNode } from "./data";
import styles from "./LifeMap.module.css";

const PHONE = "(max-width: 900px)";
/** Auto-scan moves to the next hobby this often, until the visitor takes over */
const AUTO_MS = 6000;
/** Pointer travel before a press on a node counts as a drag instead of a click */
const DRAG_PX = 5;

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const INDEX = Object.fromEntries(NODES.map((n, i) => [n.id, i]));
const EDGE_IDX = EDGES.map(([a, b]) => [INDEX[a], INDEX[b]] as const);

type Side = "l" | "r" | "t" | "b";
const EDGE_CLASS: Record<EdgeKind, string> = { spoke: styles.edgeSpoke, trait: styles.edgeTrait, cross: styles.edgeCross };
const SIDE_CLASS: Record<Side, string> = { l: styles.sideL, r: styles.sideR, t: styles.sideT, b: styles.sideB };

/** Trait labels sit on the outside of their marker. On phones, the near-horizontal
    ones point inward instead, into the gap between two hobbies. */
function labelSide(angle: number, phone: boolean): Side {
  const a = (angle * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  if (phone && Math.abs(s) < 0.15) return c > 0 ? "l" : "r";
  return c > 0.35 ? "r" : c < -0.35 ? "l" : s < 0 ? "t" : "b";
}

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  fx: number;
  fy: number;
  /** Idle drift phase and speed, so nodes don't bob in sync */
  ph: number;
  w: number;
  placed: boolean;
}

/** The selected node's picture: a hobby's photos (with pips when there are
    several), a trait's source hobbies side by side, or the portrait. Keyed by
    node, so the scan sweep replays and the photo index resets. */
function Photo({ node }: { node: LifeNode }) {
  const [shown, setShown] = useState(0);
  const sources = node.kind === "trait" ? neighbors(node.id).filter((n) => n.kind === "hobby") : [];

  return (
    <div className={styles.photo}>
      {node.kind === "trait" ? (
        <div className={styles.split}>
          {sources.map((h) => (
            <figure key={h.id}>
              <Image
                src={h.photos[0].src}
                alt={h.photos[0].alt}
                fill
                sizes="(max-width: 900px) 50vw, 20vw"
                className={cx("object-cover", h.photos[0].position)}
              />
              <figcaption>{h.label}</figcaption>
            </figure>
          ))}
        </div>
      ) : (
        node.photos.map((p, i) => (
          <Image
            key={p.src}
            src={p.src}
            alt={p.alt}
            fill
            sizes="(max-width: 900px) calc(100vw - 48px), 40vw"
            className={cx("object-cover transition-opacity duration-700", p.position, i === shown ? "opacity-100" : "opacity-0")}
          />
        ))
      )}
      <span className={styles.lock} aria-hidden>
        LOCK · {nodeNumber(node)}
      </span>
      {node.photos.length > 1 && (
        <div className={styles.pips}>
          {node.photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              aria-label={`${node.label} photo ${i + 1} of ${node.photos.length}`}
              aria-current={i === shown}
              onClick={() => setShown(i)}
            >
              {i === shown ? "●" : "○"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * The Life section as a map: hobbies orbit a core node, and each hobby links out
 * to the traits it gives back. Selecting a node lights up its links and fills
 * the readout. Nodes drift on springs; with a mouse they can be dragged and the
 * map tugs along. An auto-scan tours the hobbies until the visitor takes over.
 */
export default function LifeMap() {
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const phone = useMediaQuery(PHONE);
  const [sel, setSel] = useState("nature");
  const [hover, setHover] = useState<string | null>(null);
  const [auto, setAuto] = useState(true);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [announce, setAnnounce] = useState("");

  const sceneRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const dotRefs = useRef<(SVGCircleElement | null)[]>([]);
  const titleRef = useRef<HTMLSpanElement>(null);
  const firstTitle = useRef(true);
  const focusRef = useRef(sel);
  const reduceRef = useRef(reduce);
  const drag = useRef<{ i: number; x0: number; y0: number; id: number; moved: boolean } | null>(null);
  const suppressClick = useRef(false);
  // Physics state lives outside React so the frame loop never re-renders
  const bodies = useRef<Body[]>(
    NODES.map((_, i) => ({ x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, fx: 0, fy: 0, ph: i * 1.7, w: 0.35 + (i % 5) * 0.07, placed: false })),
  );

  const focus = hover ?? sel;
  const near = new Set(neighbors(focus).map((n) => n.id));
  const autoOn = auto && !reduce;

  useEffect(() => {
    focusRef.current = focus;
    reduceRef.current = reduce;
  }, [focus, reduce]);

  const select = (id: string) => {
    const n = nodeById(id);
    setSel(id);
    setAuto(false);
    setAnnounce(`${n.label}. ${n.desc}`);
  };

  // Layout, springs and the frame loop
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const B = bodies.current;
    const phoneMq = window.matchMedia(PHONE);
    let rest: number[] = [];
    let raf = 0;
    let onScreen = false;

    // Anchors sit on two ellipses around the core: hobbies inside, traits outside
    const layout = () => {
      const W = scene.clientWidth;
      const H = scene.clientHeight;
      const mobile = phoneMq.matches;
      const cX = W / 2;
      const cY = H / 2 - (mobile ? 6 : 10);
      const padX = mobile ? 58 : 90;
      const padY = mobile ? 34 : 48;
      const hobbyR = mobile ? [W * 0.3, H * 0.29] : [Math.min(W * 0.27, 230), H * 0.3];
      const traitR = mobile ? [W * 0.46, H * 0.44] : [Math.min(W * 0.43, 360), H * 0.43];
      NODES.forEach((n, i) => {
        const b = B[i];
        if (n.kind === "core") {
          b.ax = cX;
          b.ay = cY;
        } else {
          const [rx, ry] = n.kind === "hobby" ? hobbyR : traitR;
          const a = (n.angle * Math.PI) / 180;
          b.ax = clamp(cX + rx * Math.cos(a), padX, W - padX);
          b.ay = clamp(cY + ry * Math.sin(a), padY, H - padY - 24);
          if (n.kind === "trait") {
            // Keep the label inside the scene
            const side = labelSide(n.angle, mobile);
            const lw = labelRefs.current[i]?.offsetWidth ?? 0;
            if (side === "l") b.ax = Math.max(b.ax, lw + 28);
            else if (side === "r") b.ax = Math.min(b.ax, W - lw - 28);
            else b.ax = clamp(b.ax, lw / 2 + 10, W - lw / 2 - 10);
          }
        }
        if (!b.placed) {
          b.x = b.ax;
          b.y = b.ay;
          b.placed = true;
        }
      });
      rest = EDGE_IDX.map(([a, b]) => Math.hypot(B[b].ax - B[a].ax, B[b].ay - B[a].ay));
      setReady(true);
    };

    const frame = (t: number) => {
      const s = t / 1000;
      const still = reduceRef.current;
      NODES.forEach((n, i) => {
        const b = B[i];
        const amp = still ? 0 : n.kind === "core" ? 3 : n.kind === "hobby" ? 7 : 5;
        b.fx = (b.ax + Math.sin(s * b.w + b.ph) * amp - b.x) * 0.025;
        b.fy = (b.ay + Math.cos(s * b.w * 0.8 + b.ph) * amp - b.y) * 0.025;
      });
      EDGE_IDX.forEach(([a, c], k) => {
        const A = B[a];
        const C = B[c];
        const dx = C.x - A.x;
        const dy = C.y - A.y;
        const L = Math.hypot(dx, dy) || 1;
        const f = ((L - rest[k]) / L) * 0.03;
        A.fx += dx * f;
        A.fy += dy * f;
        C.fx -= dx * f;
        C.fy -= dy * f;
      });
      const d = drag.current;
      B.forEach((b, i) => {
        if (d?.moved && d.i === i) {
          b.vx = b.vy = 0;
        } else {
          b.vx = (b.vx + b.fx) * 0.84;
          b.vy = (b.vy + b.fy) * 0.84;
          b.x += b.vx;
          b.y += b.vy;
        }
        const el = nodeRefs.current[i];
        if (el) el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px)`;
      });
      const core = B[INDEX.core];
      if (ringsRef.current) ringsRef.current.style.transform = `translate(${core.x.toFixed(1)}px, ${core.y.toFixed(1)}px)`;
      const f = INDEX[focusRef.current];
      EDGE_IDX.forEach(([a, c], k) => {
        const line = lineRefs.current[k];
        line?.setAttribute("x1", B[a].x.toFixed(1));
        line?.setAttribute("y1", B[a].y.toFixed(1));
        line?.setAttribute("x2", B[c].x.toFixed(1));
        line?.setAttribute("y2", B[c].y.toFixed(1));
        // A pulse runs outward from the focused node along each of its links
        if (!still && (a === f || c === f)) {
          const from = B[a === f ? a : c];
          const to = B[a === f ? c : a];
          const p = (s / 1.6 + k * 0.37) % 1;
          dotRefs.current[k]?.setAttribute("cx", (from.x + (to.x - from.x) * p).toFixed(1));
          dotRefs.current[k]?.setAttribute("cy", (from.y + (to.y - from.y) * p).toFixed(1));
        }
      });
      raf = onScreen ? requestAnimationFrame(frame) : 0;
    };

    const ro = new ResizeObserver(layout);
    ro.observe(scene);
    // Trait labels get wider once the mono font loads; re-measure so they stay inside the scene
    let alive = true;
    document.fonts?.ready.then(() => alive && layout());
    const io = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        setVisible(onScreen);
        if (onScreen && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "100px 0px" },
    );
    io.observe(scene);

    // Drag a node with a mouse or pen; the springs pull it back on release.
    // Touch is left alone so the page still scrolls.
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>("[data-index]");
      if (!el || e.pointerType === "touch") return;
      drag.current = { i: Number(el.dataset.index), x0: e.clientX, y0: e.clientY, id: e.pointerId, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d || e.pointerId !== d.id) return;
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > DRAG_PX) {
        d.moved = true;
        setAuto(false);
        scene.classList.add(styles.dragging);
      }
      if (d.moved) {
        const r = scene.getBoundingClientRect();
        B[d.i].x = clamp(e.clientX - r.left, 0, r.width);
        B[d.i].y = clamp(e.clientY - r.top, 0, r.height);
      }
    };
    const onUp = () => {
      if (drag.current?.moved) {
        suppressClick.current = true;
        setTimeout(() => (suppressClick.current = false), 0);
      }
      drag.current = null;
      scene.classList.remove(styles.dragging);
    };

    scene.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      scene.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    };
  }, []);

  // Auto-scan: tours the hobbies while on screen and not under the mouse
  useEffect(() => {
    if (!autoOn || paused || !visible) return;
    const id = setTimeout(() => {
      setSel((s) => HOBBIES[(HOBBIES.findIndex((h) => h.id === s) + 1) % HOBBIES.length].id);
    }, AUTO_MS);
    return () => clearTimeout(id);
  }, [autoOn, paused, visible, sel]);

  // The title "decodes" in like a HUD readout whenever a new node locks on
  useEffect(() => {
    const el = titleRef.current;
    const text = nodeById(sel).label;
    if (!el || firstTitle.current || reduce) {
      firstTitle.current = false;
      return;
    }
    return decodeText(el, text);
  }, [sel, reduce]);

  const node = nodeById(sel);
  const links = neighbors(sel).filter((n) => n.kind !== "core");
  const status =
    node.kind === "core"
      ? `Core · ${HOBBIES.length} hobbies · ${NODES.length - HOBBIES.length - 1} traits`
      : `Node ${nodeNumber(node)} · ${node.kind === "hobby" ? "Hobby" : "Trait"} · ${neighbors(sel).length} links`;

  const onKey = (e: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (INDEX[sel] + step + NODES.length) % NODES.length;
    nodeRefs.current[i]?.focus();
    select(NODES[i].id);
  };

  const mouseOnly = (fn: () => void) => (e: ReactPointerEvent) => {
    if (e.pointerType === "mouse") fn();
  };

  return (
    <div className={styles.life} onPointerEnter={mouseOnly(() => setPaused(true))} onPointerLeave={mouseOnly(() => setPaused(false))}>
      <div className={styles.readout}>
        <Photo key={sel} node={node} />
        <p className={styles.sys}>
          <StatusDot />
          {status}
        </p>
        <h3 className={styles.title}>
          {/* Keyed so the decode effect always writes into a fresh node */}
          <span key={sel} ref={titleRef} aria-hidden>
            {node.label}
          </span>
          <span className="sr-only">{node.label}</span>
        </h3>
        <p className={styles.desc}>{node.desc}</p>
        <div className={styles.linked}>
          <span>{node.kind === "trait" ? "Fed by" : "Linked to"}</span>
          {links.map((l) => (
            <button key={l.id} type="button" className={l.kind === "trait" ? styles.traitChip : undefined} onClick={() => select(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>

      <div ref={sceneRef} className={cx(styles.scene, ready && styles.ready)}>
        <ArcRings ref={ringsRef} className={styles.rings} />
        <svg className={styles.edges} aria-hidden>
          {EDGES.map(([a, b, kind], k) => {
            const on = a === focus || b === focus;
            return (
              <g key={`${a}-${b}`}>
                <line
                  ref={(el) => {
                    lineRefs.current[k] = el;
                  }}
                  className={cx(EDGE_CLASS[kind], on ? styles.lit : styles.dim)}
                />
                <circle
                  ref={(el) => {
                    dotRefs.current[k] = el;
                  }}
                  r={2.6}
                  className={cx(styles.pulse, kind === "trait" && styles.gold, on && !reduce && styles.lit)}
                />
              </g>
            );
          })}
        </svg>

        <div role="group" aria-label="Life map: hobbies and what they give back. Use the arrow keys to move between nodes." onKeyDown={onKey}>
          {NODES.map((n, i) => (
            <button
              key={n.id}
              ref={(el) => {
                nodeRefs.current[i] = el;
              }}
              type="button"
              data-index={i}
              aria-pressed={n.id === sel}
              aria-label={n.kind === "core" ? "Lawrence: overview" : `${n.label}, ${n.kind}`}
              className={cx(
                styles.node,
                styles[n.kind],
                n.id === sel && styles.on,
                n.id !== sel && (near.has(n.id) || n.id === hover) && styles.near,
                n.id !== focus && !near.has(n.id) && n.kind !== "core" && styles.faded,
              )}
              onClick={() => {
                if (!suppressClick.current) select(n.id);
              }}
              onPointerEnter={mouseOnly(() => setHover(n.id))}
              onPointerLeave={mouseOnly(() => setHover(null))}
            >
              {n.kind === "core" && (
                <>
                  <span className={styles.orb}>LD</span>
                  <span className={styles.lbl}>{n.label}</span>
                </>
              )}
              {n.kind === "hobby" && (
                <>
                  <svg className={styles.spin} viewBox="0 0 100 100" aria-hidden>
                    <circle cx="50" cy="50" r="48" fill="none" stroke="#6CC7FF" strokeWidth="1.2" strokeDasharray="10 6 2 6" />
                  </svg>
                  <span className={styles.orb}>
                    <Image src={n.photos[0].src} alt="" fill sizes="78px" draggable={false} className={cx("object-cover", n.photos[0].position)} />
                  </span>
                  <span className={styles.lbl}>{n.label}</span>
                </>
              )}
              {n.kind === "trait" && (
                <>
                  <span className={styles.gem} />
                  <span
                    ref={(el) => {
                      labelRefs.current[i] = el;
                    }}
                    className={cx(styles.lbl, SIDE_CLASS[labelSide(n.angle, phone)])}
                  >
                    {n.label}
                  </span>
                </>
              )}
            </button>
          ))}
        </div>

        <div className={styles.foot}>
          {!reduce && (
            <button type="button" aria-pressed={autoOn} onClick={() => setAuto((a) => !a)}>
              <i aria-hidden />
              Auto-scan
            </button>
          )}
          <span className={styles.keys} aria-hidden>
            drag nodes · ← → keys
          </span>
        </div>
      </div>
    </div>
  );
}
