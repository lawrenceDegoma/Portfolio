"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { AudioWaveform, ChevronLeft, ChevronRight, ExternalLink, Github, X } from "lucide-react";
import Image from "next/image";
import { SectionHeader } from "@/components/ui/hud";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CONTAINER } from "@/components/ui/container";
import { OPEN_PROJECT_EVENT, PROJECTS, logNumber, type Project, type Screenshot } from "./data";
import Helix from "./Helix";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Modal links: the first one is the filled primary button. */
function modalLinks(p: Project) {
  return [
    ...(p.link ? [{ label: "Live Demo", href: p.link }] : []),
    ...(p.links ?? []),
    ...(p.github ? [{ label: "GitHub", href: p.github }] : []),
  ];
}

const POP = { type: "spring", stiffness: 320, damping: 32 } as const;
const SHEET = { type: "spring", stiffness: 380, damping: 38 } as const;

const MONO_LABEL = "font-mono text-[10px] uppercase tracking-[0.15em]";

function ProjectIcon({ project, large = false }: { project: Project; large?: boolean }) {
  const { logo, icon } = project;
  if (!logo && !icon) return null;
  const tile = `${large ? "h-12" : "h-10"} flex shrink-0 items-center justify-center border border-border`;

  // Wordmarks (recolored to the palette) are as wide as they need to be
  if (logo?.wordmark) {
    const h = large ? 34 : 28;
    return (
      <div aria-hidden className={`${tile} bg-bg px-2`}>
        <Image src={logo.src} alt="" width={Math.round((h * logo.width) / logo.height)} height={h} style={{ height: h, width: "auto" }} />
      </div>
    );
  }
  return (
    <div aria-hidden className={`${tile} aspect-square bg-bg`}>
      {logo ? (
        <Image src={logo.src} alt="" width={22} height={22} className="size-[22px] object-contain" />
      ) : (
        <AudioWaveform size={20} strokeWidth={1.5} className="text-accent" />
      )}
    </div>
  );
}
const pad2 = (n: number) => String(n).padStart(2, "0");

/** Screenshot gallery for the modal: a snap-scroll track (native swipe on
    touch), prev/next buttons, arrow keys while focus is inside, a counter and
    a thumbnail strip on larger screens. Screenshots are never cropped. */
function Gallery({ title, shots }: { title: string; shots: Screenshot[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const count = shots.length;

  const go = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (i + count) % count;
    track.scrollTo({ left: next * track.clientWidth, behavior: reduceMotion ? "auto" : "smooth" });
    setIndex(next);
  };

  const onScroll = () => {
    const track = trackRef.current;
    if (!track || !track.clientWidth) return;
    setIndex(Math.min(count - 1, Math.max(0, Math.round(track.scrollLeft / track.clientWidth))));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: count - 1 };
    if (!(e.key in keys) || count < 2) return;
    e.preventDefault();
    go(keys[e.key]);
  };

  const caption = shots[index]?.caption;
  const navButton =
    "absolute top-1/2 z-10 flex size-10 -translate-y-1/2 items-center justify-center border border-border-strong bg-bg/85 text-text transition-colors hover:border-accent hover:text-accent";

  return (
    <div role="region" aria-roledescription="carousel" aria-label={`${title} screenshots`} onKeyDown={onKeyDown}>
      <div className="relative border border-border bg-bg-deep">
        <div
          ref={trackRef}
          tabIndex={0}
          aria-label="Screenshots. Use the left and right arrow keys to browse."
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {shots.map((shot, i) => (
            <div
              key={shot.src}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              className="relative aspect-[16/10] w-full shrink-0 snap-center"
            >
              <Image
                src={shot.src}
                alt={shot.alt}
                fill
                sizes="(max-width: 639px) 100vw, 830px"
                className="object-contain"
              />
            </div>
          ))}
        </div>
        {count > 1 && (
          <>
            <button type="button" aria-label="Previous screenshot" onClick={() => go(index - 1)} className={`${navButton} left-2`}>
              <ChevronLeft size={18} aria-hidden />
            </button>
            <button type="button" aria-label="Next screenshot" onClick={() => go(index + 1)} className={`${navButton} right-2`}>
              <ChevronRight size={18} aria-hidden />
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex items-start justify-between gap-4">
        {caption ? <p className="text-sm text-body">{caption}</p> : <span />}
        <p aria-live="polite" className="shrink-0 font-mono text-[11px] tracking-[0.15em] text-muted">
          <span className="sr-only">Screenshot </span>
          <span className="text-accent">{pad2(index + 1)}</span> / {pad2(count)}
        </p>
      </div>

      {count > 1 && (
        <ul className="mt-3 hidden gap-2 sm:flex">
          {shots.map((shot, i) => (
            <li key={shot.src}>
              <button
                type="button"
                aria-label={`Show screenshot ${i + 1} of ${count}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => go(i)}
                className={`relative block h-14 w-24 overflow-hidden border bg-bg-deep transition-colors ${
                  i === index ? "border-accent" : "border-border opacity-70 hover:border-border-strong hover:opacity-100"
                }`}
              >
                <Image src={shot.src} alt="" fill sizes="96px" className="object-cover object-top" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function PrivateRepo({ className = "" }: { className?: string }) {
  return <span className={`font-mono text-[10px] uppercase tracking-[0.15em] text-muted ${className}`}>Private repo</span>;
}

function Pips({ items }: { items: string[] }) {
  return (
    <ul className={`flex flex-wrap gap-x-5 gap-y-2 ${MONO_LABEL} text-muted`}>
      {items.map((pip) => (
        <li key={pip} className="flex items-center gap-2">
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent-2" />
          {pip}
        </li>
      ))}
    </ul>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {items.map((t) => (
        <li key={t} className="border border-border px-2 py-1 font-mono text-[11px] text-body">
          {t}
        </li>
      ))}
    </ul>
  );
}

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  // Desktop: a centered modal. Phones: a bottom sheet that slides up and can
  // be dragged down to dismiss.
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const sheet = !isDesktop;

  const close = () => setSelected(null);

  // Other sections (the About loadout) can ask for a project's detail by title
  useEffect(() => {
    const onOpen = (e: Event) => {
      const project = PROJECTS.find((p) => p.title === (e as CustomEvent<string>).detail);
      if (project) setSelected(project);
    };
    window.addEventListener(OPEN_PROJECT_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_PROJECT_EVENT, onOpen);
  }, []);

  // While the modal is open: lock page scroll, focus the close button,
  // close on Escape, keep Tab inside the dialog, restore focus on close.
  useEffect(() => {
    if (!selected) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelected(null);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [selected]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.y > 120 || info.velocity.y > 600) close();
  };

  const startDrag = (e: React.PointerEvent) => {
    if (sheet) dragControls.start(e);
  };

  return (
    <section id="projects" aria-labelledby="projects-title" className="border-b border-border py-24 lg:py-28">
      <div className={CONTAINER}>
        <SectionHeader
          id="projects-title"
          index="02"
          label="Projects"
          title="Projects"
          subtitle="Seven builds on one spiral · featured builds marked ★"
        />
      </div>

      <Helix projects={PROJECTS} onOpen={setSelected} />

      {/* Desktop: a centered modal that scales in. Phones: a bottom sheet. */}
      <AnimatePresence>
        {selected && (
          <motion.div
            key="project-backdrop"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 bg-bg-deep/85"
            onClick={close}
          />
        )}
        {selected && (
          <div
            key="project-panel"
            className="pointer-events-none fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              initial={sheet ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 12 }}
              animate={sheet ? { y: 0 } : { opacity: 1, scale: 1, y: 0 }}
              exit={sheet ? { y: "100%" } : { opacity: 0, scale: 0.96, y: 12 }}
              transition={sheet ? SHEET : POP}
              drag={sheet ? "y" : false}
              dragControls={dragControls}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.8 }}
              onDragEnd={onDragEnd}
              className={`pointer-events-auto relative flex max-h-[90dvh] w-full flex-col overflow-hidden border border-border-strong bg-panel ${
                selected.screenshots?.length ? "sm:max-w-4xl" : "sm:max-w-2xl"
              }`}
            >
              {/* Header bar; doubles as the drag handle on phones */}
              <div
                onPointerDown={startDrag}
                className="relative flex touch-none items-center gap-3 border-b border-border py-3 pl-5 pr-16 sm:touch-auto sm:pl-6"
              >
                <span aria-hidden className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 bg-border-strong sm:hidden" />
                <p className={`${MONO_LABEL} pt-1 text-muted sm:pt-0`}>
                  Log {logNumber(selected)} <span aria-hidden>·</span> {selected.category}
                </p>
              </div>

              <button
                ref={closeRef}
                type="button"
                aria-label="Close project details"
                onClick={close}
                className="absolute right-2 top-1.5 z-20 flex size-11 items-center justify-center text-muted transition-colors hover:text-text"
              >
                <X size={18} aria-hidden />
              </button>

              <div className="overflow-y-auto overscroll-contain">
                <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
                  <div className="flex items-center gap-4">
                    <ProjectIcon project={selected} large />
                    <h3 id="project-modal-title" className="text-3xl font-semibold tracking-tight text-accent">
                      {selected.title}
                    </h3>
                  </div>
                  <p className="mt-4 text-lg font-medium leading-snug text-text">{selected.tagline}</p>
                  {selected.screenshots?.length ? (
                    <div className="mt-6">
                      <Gallery key={selected.title} title={selected.title} shots={selected.screenshots} />
                    </div>
                  ) : null}
                  <p className="mt-4 max-w-[70ch] leading-relaxed text-body">{selected.description}</p>
                  {selected.pips && (
                    <div className="mt-6 border-y border-border py-4">
                      <Pips items={selected.pips} />
                    </div>
                  )}
                  <div className="mt-6">
                    <Chips items={selected.tech} />
                  </div>
                  {selected.private ? (
                    <p className="mt-8">
                      <PrivateRepo />
                    </p>
                  ) : (
                    <div className="mt-8 flex flex-wrap gap-3">
                      {modalLinks(selected).map(({ label, href }, i) => {
                        const Icon = href.startsWith("https://github.com/") ? Github : ExternalLink;
                        return (
                          <a
                            key={href}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`inline-flex items-center gap-2 px-4 py-3 font-mono text-xs font-medium transition-colors ${
                              i === 0
                                ? "bg-accent text-bg hover:bg-text"
                                : "border border-border-strong text-text hover:border-accent hover:text-accent"
                            }`}
                          >
                            <Icon size={14} aria-hidden /> {label}
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
