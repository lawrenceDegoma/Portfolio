"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ComponentType, type FocusEvent, type SVGProps } from "react";
import { ArrowDown, ArrowRight, ArrowUpRight, Briefcase, Check, CodeXml, Copy, FileText, Github, Hand, Instagram, Linkedin, Mail } from "lucide-react";
import { ArcRings } from "@/components/ui/ArcRings";
import { StatusDot } from "@/components/ui/hud";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CHANNELS, DIRECT_ROUTE, EMAIL, INTENTS, type ChannelId, type IntentId } from "./data";
import styles from "./Uplink.module.css";

const PHONE = "(max-width: 900px)";
/** A slow ping runs down a random channel this often while the section is on screen */
const IDLE_MS = 2600;
/** How long a pulse takes to travel from the core to a channel */
const PULSE_MS = 700;

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const r1 = (n: number) => Math.round(n * 10) / 10;

type IconProps = { className?: string; strokeWidth?: number; "aria-hidden"?: boolean };

/** Lucide has no TikTok mark, so this is a single-stroke note in the same style */
function TikTok(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M9 12a4 4 0 1 0 4 4V3c.5 3 2.5 5 6 5" />
    </svg>
  );
}

const ICONS: Record<ChannelId, ComponentType<IconProps>> = {
  email: Mail,
  linkedin: Linkedin,
  github: Github,
  resume: FileText,
  instagram: Instagram,
  tiktok: TikTok,
};
const INTENT_ICONS: Record<IntentId, ComponentType<IconProps>> = { hire: Briefcase, collab: CodeXml, hi: Hand };
const LABEL = Object.fromEntries(CHANNELS.map((c) => [c.id, c.label])) as Record<ChannelId, string>;

interface Pulse {
  id: ChannelId;
  t: number;
  dot: SVGCircleElement | null;
}

export default function Uplink() {
  const phone = useMediaQuery(PHONE);
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [intent, setIntent] = useState<IntentId | null>(null);
  const [hot, setHot] = useState<ChannelId | null>(null);
  const [beams, setBeams] = useState<Partial<Record<ChannelId, string>>>({});
  /** "copied", or "selected" when the clipboard is blocked and the address is highlighted instead */
  const [copied, setCopied] = useState<"copied" | "selected" | null>(null);

  const sceneRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const dotsRef = useRef<SVGGElement>(null);
  const cardRefs = useRef<Partial<Record<ChannelId, HTMLLIElement | null>>>({});
  const pathRefs = useRef<Partial<Record<ChannelId, SVGPathElement | null>>>({});
  const pulseRef = useRef<(id: ChannelId, delay?: number) => void>(() => {});
  const reduceRef = useRef(reduce);
  const hotRef = useRef(hot);
  const copyTimer = useRef(0);

  useEffect(() => {
    reduceRef.current = reduce;
    hotRef.current = hot;
  }, [reduce, hot]);

  const active = INTENTS.find((t) => t.id === intent) ?? null;
  const route = active?.route ?? [];
  const shown = CHANNELS.filter((c) => !c.social || intent === "hi");

  // ---- Beams: one path from the core to each channel's port. On phones, one
  // trunk runs down from the core with a short branch into each card.
  const layout = useCallback(() => {
    const scene = sceneRef.current;
    const core = coreRef.current;
    if (!scene || !core) return;
    const s = scene.getBoundingClientRect();
    const c = core.getBoundingClientRect();
    const x0 = c.left + c.width / 2 - s.left;
    const y0 = c.top + c.height / 2 - s.top;
    const onPhone = window.matchMedia(PHONE).matches;
    const next: Partial<Record<ChannelId, string>> = {};
    for (const ch of CHANNELS) {
      const el = cardRefs.current[ch.id];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const px = r1(r.left - s.left);
      const py = r1(r.top + r.height / 2 - s.top);
      if (onPhone) {
        next[ch.id] = `M${r1(x0)} ${r1(y0 + c.height / 2)} V${py - 10} Q${r1(x0)} ${py} ${r1(x0 + 10)} ${py} H${px}`;
      } else {
        const mx = r1(x0 + (px - x0) * 0.55);
        next[ch.id] = `M${r1(x0)} ${r1(y0)} C${mx} ${r1(y0)} ${mx} ${py} ${px} ${py}`;
      }
    }
    setBeams(next);
  }, []);

  // Re-run when the set of cards or the breakpoint changes...
  useLayoutEffect(layout, [layout, intent, phone]);

  // ...and when anything resizes, or the web font swaps in and reflows the cards
  useEffect(() => {
    let alive = true;
    const ro = new ResizeObserver(layout);
    if (sceneRef.current) ro.observe(sceneRef.current);
    if (listRef.current) ro.observe(listRef.current);
    document.fonts.ready.then(() => alive && layout());
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [layout]);

  // ---- Pulses travel from the core out to a channel. Drawn imperatively so
  // the animation never re-renders React.
  useEffect(() => {
    const g = dotsRef.current;
    if (!g) return;
    let live: Pulse[] = [];
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      const dt = last ? Math.min(50, now - last) : 16;
      last = now;
      live = live.filter((p) => {
        p.t += dt;
        if (p.t < 0) return true;
        const path = pathRefs.current[p.id];
        if (!path) {
          p.dot?.remove();
          return false;
        }
        if (!p.dot) {
          p.dot = document.createElementNS("http://www.w3.org/2000/svg", "circle");
          p.dot.setAttribute("r", "2.6");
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
    pulseRef.current = (id, delay = 0) => {
      if (reduceRef.current) return;
      live.push({ id, t: -delay, dot: null });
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

  // ---- Idle: a slow ping down a random channel while on screen
  useEffect(() => {
    const scene = sceneRef.current;
    if (reduce || !scene) return;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(scene);
    const id = window.setInterval(() => {
      if (!visible || hotRef.current || document.hidden) return;
      const ids = (Object.keys(pathRefs.current) as ChannelId[]).filter((k) => pathRefs.current[k]);
      if (ids.length) pulseRef.current(ids[(Math.random() * ids.length) | 0]);
    }, IDLE_MS);
    return () => {
      io.disconnect();
      clearInterval(id);
    };
  }, [reduce]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  function pick(id: IntentId) {
    const next = intent === id ? null : id;
    setIntent(next);
    const t = INTENTS.find((x) => x.id === next);
    if (!t) return;
    // Wait a frame so new cards (the socials) and their beams exist
    requestAnimationFrame(() => {
      t.route.forEach((c, n) => pulseRef.current(c, n * 220));
      // On phones the list sits below the buttons: bring the first suggestion into view
      const first = cardRefs.current[t.route[0]];
      if (window.matchMedia(PHONE).matches && first && first.getBoundingClientRect().top > window.innerHeight - 80) {
        first.scrollIntoView({ behavior: reduceRef.current ? "auto" : "smooth", block: "center" });
      }
    });
  }

  function heat(id: ChannelId) {
    if (hot === id) return;
    setHot(id);
    pulseRef.current(id);
  }

  function leaveList(e: FocusEvent<HTMLUListElement>) {
    if (!e.currentTarget.contains(e.relatedTarget)) setHot(null);
  }

  // mailto does nothing without a mail app, so offer the address itself
  async function copyEmail() {
    let result: "copied" | "selected" = "copied";
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      // Clipboard blocked: highlight the address so it can be copied by hand
      result = "selected";
      const handle = cardRefs.current.email?.querySelector("[data-handle]");
      if (handle) {
        const range = document.createRange();
        range.selectNodeContents(handle);
        getSelection()?.removeAllRanges();
        getSelection()?.addRange(range);
      }
    }
    setCopied(result);
    pulseRef.current("email");
    clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(null), result === "copied" ? 2000 : 4000);
  }

  return (
    <div className={styles.contact}>
      {/* ---------- Briefing ---------- */}
      <div>
        <p className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
          <StatusDot />
          SYS.STATUS: Available
        </p>
        <h3 className="mt-4 text-[clamp(1.875rem,3.2vw,2.875rem)] font-semibold leading-[1.08] tracking-tight text-text">
          Let&apos;s Build
          <br />
          <span className="text-accent">Something Great</span>
        </h3>
        <p className="mt-3.5 max-w-[44ch] text-[15px] leading-relaxed text-body sm:text-[17px]">
          I&apos;m looking for a full-time software engineering role. If your team is building something interesting, I&apos;d love to hear about it.
        </p>

        <div className="mt-8">
          <p id="contact-ask" className="mb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            What brings you here?
          </p>
          <div role="group" aria-labelledby="contact-ask" className={styles.intents}>
            {INTENTS.map((t) => {
              const Icon = INTENT_ICONS[t.id];
              return (
                <button key={t.id} type="button" aria-pressed={intent === t.id} onClick={() => pick(t.id)}>
                  <Icon aria-hidden strokeWidth={2} />
                  {t.label}
                </button>
              );
            })}
          </div>
          <div className={styles.route} aria-live="polite">
            <span className={cx("block font-mono text-[11px] uppercase tracking-[0.14em]", active ? "text-accent" : "text-muted")}>
              Route <span aria-hidden>·</span> {active ? active.route.map((id) => LABEL[id]).join(" → ") : "Direct"}
            </span>
            <p className="mt-1.5 max-w-[44ch] text-[15px] leading-relaxed text-body">{active ? active.text : DIRECT_ROUTE}</p>
          </div>
        </div>
      </div>

      {/* ---------- Uplink: core, beams, channels ---------- */}
      <div ref={sceneRef} className={styles.scene}>
        <svg className={styles.beams} aria-hidden>
          {shown.map((c) => {
            const d = beams[c.id];
            if (!d) return null;
            const n = route.indexOf(c.id);
            return (
              <path
                key={c.id}
                ref={(el) => {
                  pathRefs.current[c.id] = el;
                }}
                d={d}
                className={cx(hot === c.id ? styles.lit : n >= 0 && styles.onRoute, active && n < 0 && hot !== c.id && styles.dim)}
              />
            );
          })}
          <g ref={dotsRef} />
        </svg>

        <div ref={coreRef} className={styles.core} aria-hidden>
          <ArcRings className={styles.rings} />
          <div className={styles.orb}>LD</div>
          <span className={cx(styles.coreLabel, "font-mono text-[11px] uppercase tracking-[0.14em] text-muted")}>
            Uplink · {shown.length} channels
          </span>
        </div>

        <ul ref={listRef} className={styles.channels} aria-label="Ways to reach me" onPointerLeave={() => setHot(null)} onBlur={leaveList}>
          {shown.map((c) => {
            const Icon = ICONS[c.id];
            const n = route.indexOf(c.id);
            const Arrow = c.id === "resume" ? ArrowDown : c.external ? ArrowUpRight : ArrowRight;
            return (
              <li
                key={c.id}
                ref={(el) => {
                  cardRefs.current[c.id] = el;
                }}
                className={cx(
                  styles.ch,
                  c.id === "email" && styles.email,
                  c.social && styles.social,
                  n >= 0 && styles.rec,
                  active && n < 0 && styles.later,
                  hot === c.id && styles.hot,
                )}
                onPointerEnter={() => heat(c.id)}
                onFocus={() => heat(c.id)}
              >
                <a href={c.href} {...(c.external && { target: "_blank", rel: "noopener noreferrer" })}>
                  <span className={styles.ico}>
                    <Icon aria-hidden strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0">
                    <span className={styles.name}>
                      {c.label}
                      {n >= 0 && <span className={cx(styles.pri, n === 0 && styles.first)}>{n === 0 ? "01 · Start here" : `0${n + 1}`}</span>}
                    </span>
                    <span className={styles.handle} data-handle>
                      {c.handle}
                    </span>
                  </span>
                  {c.id !== "email" && (
                    <span className={styles.go}>
                      <span className={styles.goLabel}>{c.action}</span>
                      <Arrow aria-hidden strokeWidth={2} />
                    </span>
                  )}
                  {c.external && <span className="sr-only">(opens in a new tab)</span>}
                </a>
                {c.id === "email" && (
                  <button type="button" className={cx(styles.copy, copied && styles.copied)} onClick={copyEmail} aria-label="Copy email address">
                    {copied === "copied" ? <Check aria-hidden strokeWidth={2} /> : <Copy aria-hidden strokeWidth={2} />}
                    {copied === "copied" ? "Copied" : copied === "selected" ? "Selected" : "Copy"}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
        <p className="sr-only" aria-live="polite">
          {copied === "copied" ? "Email address copied" : copied === "selected" ? "Email address selected, ready to copy" : ""}
        </p>
      </div>
    </div>
  );
}
