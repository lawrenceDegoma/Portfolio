"use client";

import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type PointerEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Brackets, StatusDot } from "@/components/ui/hud";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { OPEN_PROJECT_EVENT } from "@/components/projects/data";
import { BOARD_PROJECTS, LINKS, SKILLS, SKILL_GROUPS, USES, builtWith, projectById, skillById, type BoardItem } from "./data";
import styles from "./Loadout.module.css";

const PHONE = "(max-width: 900px)";
/** How long a pulse takes to run along a wire */
const PULSE_MS = 600;

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Full label, swapped for the short one on phones (CSS), so only one is ever announced */
function Label({ item }: { item: BoardItem }) {
  if (!item.short) return <>{item.label}</>;
  return (
    <>
      <span className={styles.full}>{item.label}</span>
      <span className={styles.short}>{item.short}</span>
    </>
  );
}

export interface LoadoutProps {
  /** Previewed node (mouse hover or keyboard focus) */
  hover: string | null;
  /** Clicked node, kept lit until clicked again or Escape */
  pinned: string | null;
  onHover: (id: string | null) => void;
  onPin: (id: string | null) => void;
}

/** The Stack as a patch board: skills wired to the projects that used them. */
export default function Loadout({ hover, pinned, onHover, onPin }: LoadoutProps) {
  const phone = useMediaQuery(PHONE);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [wires, setWires] = useState<Record<string, string>>({});

  const boardRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const nodeRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const wireRefs = useRef<Record<string, SVGPathElement | null>>({});
  const pulseRef = useRef<(key: string, delay: number) => void>(() => {});
  const reduceRef = useRef(reduce);
  useEffect(() => {
    reduceRef.current = reduce;
  }, [reduce]);

  const focus = hover ?? pinned;
  const skill = focus ? skillById(focus) : undefined;
  const project = focus ? projectById(focus) : undefined;
  const linked = new Set(skill ? USES[skill.id] : project ? builtWith(project.id) : []);

  // ---- Wires: skill's right port to project's left port, in board px
  const layout = useCallback(() => {
    const board = boardRef.current;
    if (!board) return;
    const b = board.getBoundingClientRect();
    const next: Record<string, string> = {};
    for (const { s, p, key } of LINKS) {
      const a = nodeRefs.current[s]?.getBoundingClientRect();
      const z = nodeRefs.current[p]?.getBoundingClientRect();
      if (!a || !z) continue;
      const x1 = r1(a.right - b.left);
      const y1 = r1(a.top + a.height / 2 - b.top);
      const x2 = r1(z.left - b.left);
      const y2 = r1(z.top + z.height / 2 - b.top);
      const m = r1((x1 + x2) / 2);
      next[key] = `M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2}`;
    }
    setWires(next);
  }, []);

  useLayoutEffect(layout, [layout, phone]);

  useEffect(() => {
    let alive = true;
    const ro = new ResizeObserver(layout);
    if (boardRef.current) ro.observe(boardRef.current);
    document.fonts.ready.then(() => alive && layout());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [layout]);

  // ---- Pulses run along lit wires, skill → project. Drawn imperatively.
  useEffect(() => {
    const g = dotsRef.current;
    if (!g) return;
    let live: { key: string; t: number; dot: SVGCircleElement | null }[] = [];
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      live = live.filter((p) => {
        p.t += dt;
        if (p.t < 0) return true;
        const path = wireRefs.current[p.key];
        if (!path) {
          p.dot?.remove();
          return false;
        }
        if (!p.dot) {
          p.dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          p.dot.setAttribute("r", "2.2");
          p.dot.setAttribute("class", styles.dot);
          g.appendChild(p.dot);
        }
        const k = Math.min(1, p.t / PULSE_MS);
        const at = path.getPointAtLength(path.getTotalLength() * (1 - (1 - k) ** 2));
        p.dot.setAttribute("cx", String(at.x));
        p.dot.setAttribute("cy", String(at.y));
        p.dot.style.opacity = String(k > 0.85 ? (1 - k) / 0.15 : 1);
        if (k < 1) return true;
        p.dot.remove();
        return false;
      });
      raf = live.length ? requestAnimationFrame(tick) : 0;
    };
    pulseRef.current = (key, delay) => {
      if (reduceRef.current) return;
      live.push({ key, t: -delay, dot: null });
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };
    return () => {
      cancelAnimationFrame(raf);
      live.forEach((p) => p.dot?.remove());
      live = [];
      pulseRef.current = () => {};
    };
  }, []);

  // Each time the focus moves, send pulses down its wires
  useEffect(() => {
    if (!focus) return;
    LINKS.filter((l) => l.s === focus || l.p === focus).forEach((l, i) => pulseRef.current(l.key, i * 90));
  }, [focus]);

  // Escape clears a pinned or previewed node
  useEffect(() => {
    if (!focus) return;
    const onKey = (e: KeyboardEvent) => {
      // Leave the board alone while a project detail is open: that Escape closes the dialog
      if (e.key !== "Escape" || document.querySelector('[aria-modal="true"]')) return;
      onHover(null);
      onPin(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [focus, onHover, onPin]);

  function leaveBoard(e: FocusEvent<HTMLDivElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) onHover(null);
  }

  const nodeProps = (id: string, extra?: string | false) => ({
    type: "button" as const,
    className: cx(styles.node, extra, id === focus && styles.on, linked.has(id) && styles.lit, focus && id !== focus && !linked.has(id) && styles.dim),
    "aria-pressed": id === pinned,
    ref: (el: HTMLButtonElement | null) => {
      nodeRefs.current[id] = el;
    },
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && onHover(id),
    onFocus: () => onHover(id),
    onClick: () => {
      onHover(null);
      onPin(pinned === id ? null : id);
    },
  });

  // Lit wires last, so they draw over the dim ones
  const ordered = [...LINKS].sort((a, b) => Number(a.s === focus || a.p === focus) - Number(b.s === focus || b.p === focus));

  return (
    <div className={cx(styles.loadout, "relative border border-border bg-panel")}>
      <Brackets />
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-xl font-semibold text-text">The Stack</h3>
        <span aria-hidden className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
          loadout.cfg
        </span>
      </div>

      {/* Readout: the current selection, in words */}
      <div className={styles.readout} aria-live="polite">
        <span className={cx(styles.key, "font-mono text-[11px] uppercase tracking-[0.14em] text-accent")}>
          <StatusDot />
          {skill ? skill.label : project ? `${project.n} · ${project.label}` : "Loadout"}
        </span>
        <span className="text-sm leading-relaxed text-body">
          {skill ? (
            <>
              {USES[skill.id].length ? (
                <>
                  Used in{" "}
                  <b className="font-medium text-text">
                    {USES[skill.id].length} project{USES[skill.id].length > 1 ? "s" : ""}
                  </b>
                  : {USES[skill.id].map((p) => projectById(p)!.label).join(", ")}.
                </>
              ) : (
                "Not in a project on this site yet."
              )}
              {skill.note && ` ${skill.note}`}
            </>
          ) : project ? (
            <>
              {project.tag}. Built with {builtWith(project.id).map((s) => skillById(s)!.label).join(", ")}.
            </>
          ) : (
            <>
              {SKILLS.length} skills across {BOARD_PROJECTS.length} projects. <b className="font-medium text-text">Pick a skill</b> to see where
              I&apos;ve used it, or <b className="font-medium text-text">a project</b> to see what it&apos;s built with.
            </>
          )}
        </span>
        {project?.title && pinned === project.id && !hover && (
          <button
            type="button"
            className={cx(styles.open, "font-mono text-[11px] uppercase tracking-[0.14em]")}
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_PROJECT_EVENT, { detail: project.title }))}
          >
            Open project <ArrowRight aria-hidden size={13} />
          </button>
        )}
      </div>

      {/* Board: skills | wires | projects */}
      <div ref={boardRef} className={styles.board} onPointerLeave={() => onHover(null)} onBlur={leaveBoard}>
        <svg className={styles.wires} aria-hidden>
          {ordered.map(({ s, p, key }) => {
            const d = wires[key];
            if (!d) return null;
            const on = s === focus || p === focus;
            return (
              <path
                key={key}
                ref={(el) => {
                  wireRefs.current[key] = el;
                }}
                d={d}
                className={cx(on && styles.wireOn, focus && !on && styles.wireDim)}
              />
            );
          })}
          <g ref={dotsRef} />
        </svg>

        <div role="group" aria-label="Skills" className={styles.col}>
          {SKILL_GROUPS.map((g) => (
            <Fragment key={g.label}>
              <p aria-hidden className={cx(styles.group, "font-mono text-[10px] uppercase tracking-[0.15em] text-muted")}>
                {g.label}
              </p>
              {g.items.map((s) => {
                const n = USES[s.id].length;
                return (
                  <button key={s.id} {...nodeProps(s.id, cx(styles.skill, !n && styles.none))}>
                    <span aria-hidden className={styles.count}>
                      {n ? `×${n}` : "—"}
                    </span>
                    <span>
                      <Label item={s} />
                    </span>
                  </button>
                );
              })}
            </Fragment>
          ))}
        </div>

        <div role="group" aria-label="Projects" className={cx(styles.col, styles.projects)}>
          {BOARD_PROJECTS.map((p) => (
            <button key={p.id} {...nodeProps(p.id)}>
              <span className="flex flex-col gap-px">
                <span aria-hidden className={styles.num}>
                  {p.n}
                </span>
                <span>
                  <Label item={p} />
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-between gap-3 border-t border-border pt-3 font-mono text-[10px] uppercase tracking-[0.15em] text-muted">
        <span>Runs on · macOS · Linux</span>
        <span aria-hidden className="max-[900px]:hidden">
          Click to pin · Esc to clear
        </span>
      </div>
    </div>
  );
}
