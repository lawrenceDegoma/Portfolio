"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { StatusDot } from "@/components/ui/hud";
import { CONTAINER } from "@/components/ui/container";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { logNumber, type Project } from "./data";
import { ProjectCover } from "./ProjectCover";
import styles from "./Helix.module.css";

const PHONE = "(max-width: 900px)";

// Spiral geometry. Phones get a wider step so neighbouring cards peek in from
// the edges without cutting through the front card.
const DESKTOP = { radius: 470, rise: 120, step: 44, ease: 0.12 };
const MOBILE = { radius: 260, rise: 22, step: 55, ease: 0.16 };
/** Swipe distance that moves the spiral by one project */
const PX_PER_STEP = 110;
/** Phones only render the front card and its two neighbours */
const PHONE_RANGE = 1.6;

const GLYPHS = "▖▘▝▗▚▞█░▒01<>/\\";

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

// Tick marks around the outer ring
const RING_TICKS = Array.from({ length: 60 }, (_, i) => {
  const a = (i * 6 * Math.PI) / 180;
  const r1 = i % 5 ? 45.5 : 44;
  const r2 = 47;
  const f = (n: number) => +n.toFixed(2);
  return { x1: f(50 + r1 * Math.sin(a)), y1: f(50 - r1 * Math.cos(a)), x2: f(50 + r2 * Math.sin(a)), y2: f(50 - r2 * Math.cos(a)) };
});

function Rings() {
  return (
    <div className={styles.rings} aria-hidden>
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
          {RING_TICKS.map((t, i) => (
            <line key={i} {...t} />
          ))}
        </g>
      </svg>
    </div>
  );
}

/** The card's visual: its first screenshot, or the generated HUD schematic. */
function CardFace({ project, active }: { project: Project; active: boolean }) {
  const shot = project.screenshots?.[0];
  return (
    <>
      <div className={styles.media}>
        {shot ? (
          <Image src={shot.src} alt="" fill sizes="(max-width: 900px) 264px, 380px" className="object-cover object-top" />
        ) : (
          <ProjectCover kind={project.cover} live={active} />
        )}
        <div className={styles.ret} aria-hidden>
          <i />
          <i />
          <i />
          <i />
          <span>LOCK · {logNumber(project)}</span>
        </div>
      </div>
      <div className={styles.meta}>
        <b>{project.title}</b>
        <span>{project.featured ? "★ Featured" : `Log ${logNumber(project)}`}</span>
      </div>
    </>
  );
}

/** Reduced motion: the same cards, laid out flat. */
function StaticGrid({ projects, onOpen }: { projects: Project[]; onOpen: (p: Project) => void }) {
  return (
    <ul className={`${CONTAINER} ${styles.grid}`}>
      {projects.map((p) => (
        <li key={p.title}>
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`${p.title}: ${p.tagline}`}
            onClick={() => onOpen(p)}
            className={cx(styles.card, p.featured && styles.feat)}
          >
            <CardFace project={p} active={false} />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * Projects on a 3D spiral.
 * Desktop: the section pins and scrolling turns the spiral; the readout and
 * index on the left follow the front card. Phones: no pinning; swipe the
 * spiral (vertical scrolling still passes through) or tap the number strip.
 */
export default function Helix({ projects, onOpen }: { projects: Project[]; onOpen: (p: Project) => void }) {
  const n = projects.length;
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [active, setActive] = useState(0);

  const secRef = useRef<HTMLElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const helixRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const titleRef = useRef<HTMLSpanElement>(null);
  const firstTitle = useRef(true);
  // Animation state lives outside React so the frame loop never re-renders
  const st = useRef({ target: 0, cur: 0, active: 0, dragging: false, moved: false, startX: 0, startPos: 0, lastX: 0, lastT: 0, vel: 0 });

  const isPhone = () => window.matchMedia(PHONE).matches;

  const goTo = (i: number) => {
    const sec = secRef.current;
    if (!sec) return;
    i = clamp(i, 0, n - 1);
    if (isPhone()) {
      st.current.target = i;
      return;
    }
    const top = sec.getBoundingClientRect().top + window.scrollY;
    const span = sec.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + (i / (n - 1)) * span + 1, behavior: "smooth" });
  };

  // Frame loop: only runs while the section is near the viewport
  useEffect(() => {
    if (reduce) return;
    const sec = secRef.current;
    const helix = helixRef.current;
    const scene = sceneRef.current;
    if (!sec || !helix || !scene) return;
    const s = st.current;
    const phone = window.matchMedia(PHONE);
    let raf = 0;
    let visible = false;

    const progress = () => {
      const span = sec.offsetHeight - window.innerHeight;
      return span > 0 ? clamp(-sec.getBoundingClientRect().top / span, 0, 1) * (n - 1) : 0;
    };

    const frame = () => {
      const mobile = phone.matches;
      const g = mobile ? MOBILE : DESKTOP;
      if (!mobile) s.target = progress();
      if (!s.dragging) s.cur += (s.target - s.cur) * g.ease;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const rel = i - s.cur;
        if (mobile && Math.abs(rel) > PHONE_RANGE) {
          card.style.visibility = "hidden";
          return;
        }
        const ang = rel * g.step;
        const facing = Math.cos((ang * Math.PI) / 180);
        card.style.visibility = "";
        card.style.transform = `translateY(${rel * g.rise}px) rotateY(${ang}deg) translateZ(${g.radius}px)`;
        card.style.opacity = Math.max(0, 0.15 + facing * 0.85 - Math.abs(rel) * (mobile ? 0.25 : 0.08)).toFixed(3);
        card.style.zIndex = String(Math.round(100 + facing * 100));
        card.style.pointerEvents = facing > 0.3 ? "auto" : "none";
      });
      helix.style.transform = `translateZ(${-g.radius}px)`;
      const a = clamp(Math.round(s.cur), 0, n - 1);
      if (a !== s.active) {
        s.active = a;
        setActive(a);
      }
      raf = visible ? requestAnimationFrame(frame) : 0;
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !raf) raf = requestAnimationFrame(frame);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(sec);

    // Swipe to spin (phones). touch-action: pan-y leaves vertical scrolling to the browser.
    const onDown = (e: PointerEvent) => {
      if (!phone.matches) return;
      Object.assign(s, { dragging: true, moved: false, startX: e.clientX, lastX: e.clientX, lastT: performance.now(), startPos: s.cur, vel: 0 });
      scene.classList.add(styles.dragging);
    };
    const onMove = (e: PointerEvent) => {
      if (!s.dragging) return;
      const dx = e.clientX - s.startX;
      if (Math.abs(dx) > 6) s.moved = true;
      const now = performance.now();
      s.vel = (e.clientX - s.lastX) / Math.max(1, now - s.lastT);
      s.lastX = e.clientX;
      s.lastT = now;
      s.target = s.cur = clamp(s.startPos - dx / PX_PER_STEP, -0.4, n - 0.6);
    };
    const onUp = () => {
      if (!s.dragging) return;
      s.dragging = false;
      scene.classList.remove(styles.dragging);
      // A flick carries one card further; it always settles on a whole project
      const fling = Math.abs(s.vel) > 0.45 ? -Math.sign(s.vel) * 0.6 : 0;
      s.target = clamp(Math.round(s.cur + fling), 0, n - 1);
      setTimeout(() => (s.moved = false), 0);
    };
    const onBreakpoint = () => (s.target = Math.round(s.cur));

    scene.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    phone.addEventListener("change", onBreakpoint);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      scene.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      phone.removeEventListener("change", onBreakpoint);
    };
  }, [reduce, n]);

  // The title "decodes" in like a HUD readout whenever a new card locks on
  useEffect(() => {
    const el = titleRef.current;
    const text = projects[active].title;
    if (!el || firstTitle.current || reduce) {
      firstTitle.current = false;
      return;
    }
    let f = 0;
    const id = setInterval(() => {
      f++;
      el.textContent = [...text].map((ch, k) => (ch === " " || k < f * 1.6 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join("");
      if (f * 1.6 >= text.length) clearInterval(id);
    }, 28);
    return () => {
      clearInterval(id);
      el.textContent = text;
    };
  }, [active, projects, reduce]);

  if (reduce) return <StaticGrid projects={projects} onOpen={onOpen} />;

  const p = projects[active];
  const status = p.private ? "Target acquired · private repo" : p.featured ? "Target acquired · featured build" : "Target acquired";

  const onSceneKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      goTo(active + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      goTo(active - 1);
    } else if (e.key === "Enter") {
      onOpen(p);
    }
  };

  return (
    <section ref={secRef} aria-label="Project spiral" className={styles.sec} style={{ "--steps": n - 1 } as React.CSSProperties}>
      <div className={`${CONTAINER} ${styles.stage}`}>
        <div className={styles.readout}>
          <p className="sr-only" aria-live="polite">
            Project {active + 1} of {n}: {p.title}
          </p>
          <p className={styles.sys}>
            <StatusDot />
            {status}
          </p>
          <div className={styles.count}>
            <span className={styles.big}>{logNumber(p)}</span>
            <span className="font-mono text-xs uppercase tracking-[0.15em] text-muted">
              / {String(n).padStart(3, "0")} · {p.category}
            </span>
          </div>
          <h3 className={styles.title}>
            {/* Keyed so the decode effect always writes into a fresh node */}
            <span key={active} ref={titleRef} aria-hidden>
              {p.title}
            </span>
            <span className="sr-only">{p.title}</span>
          </h3>
          <p className={styles.tag}>{p.tagline}</p>
          <ul className={`${styles.chips} flex flex-wrap gap-1.5`}>
            {p.tech.slice(0, 5).map((t) => (
              <li key={t} className="border border-border px-2 py-1 font-mono text-[11px] text-body">
                {t}
              </li>
            ))}
          </ul>
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => onOpen(p)}
            className="inline-flex items-center gap-2 bg-accent px-4 py-3 font-mono text-xs font-medium text-bg transition-colors hover:bg-text"
          >
            Open dossier <ArrowRight size={14} aria-hidden />
          </button>
          <ul className={styles.index} aria-label="All projects">
            {projects.map((q, i) => (
              <li key={q.title}>
                <button type="button" aria-current={i === active} onClick={() => goTo(i)}>
                  <span>{logNumber(q)}</span>
                  <span>{q.title}</span>
                  <span className="text-accent-2">{q.featured ? "★" : ""}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={sceneRef}
          className={styles.scene}
          tabIndex={0}
          role="group"
          aria-roledescription="carousel"
          aria-label="Project spiral. Use the arrow keys to rotate and Enter to open the front project."
          onKeyDown={onSceneKey}
        >
          <Rings />
          <div className={styles.spine} aria-hidden />
          <div ref={helixRef} className={styles.helix} aria-hidden>
            {projects.map((q, i) => (
              <div
                key={q.title}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className={cx(styles.card, q.featured && styles.feat, i === active && styles.active)}
                onClick={() => {
                  if (st.current.moved) return;
                  if (i === active) onOpen(q);
                  else goTo(i);
                }}
              >
                <CardFace project={q} active={i === active} />
              </div>
            ))}
          </div>
          <div className={styles.ticks} aria-hidden>
            {projects.map((q, i) => (
              <i key={q.title} className={i === active ? styles.on : undefined} />
            ))}
          </div>
          <p className={`${styles.hint} font-mono text-[11px] uppercase tracking-[0.15em] text-muted`} aria-hidden>
            ↓ scroll · ← → keys
          </p>
        </div>

        <div className={styles.strip} aria-label="Jump to project">
          {projects.map((q, i) => (
            <button
              key={q.title}
              type="button"
              aria-label={q.title}
              aria-current={i === active}
              className={q.featured ? styles.featured : undefined}
              onClick={() => goTo(i)}
            >
              {logNumber(q)}
            </button>
          ))}
        </div>
      </div>
      <p className={`${CONTAINER} ${styles.swipeHint} font-mono text-[11px] uppercase tracking-[0.2em] text-muted`} aria-hidden>
        ← swipe to spin →
      </p>
    </section>
  );
}
