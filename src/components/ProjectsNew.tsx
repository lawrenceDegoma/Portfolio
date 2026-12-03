"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useDragControls, type PanInfo } from "framer-motion";
import { ArrowRight, ArrowUpRight, AudioWaveform, ChevronLeft, ChevronRight, ExternalLink, Github, X } from "lucide-react";
import Image from "next/image";
import { BlurFade } from "@/components/ui/blur-fade";
import { Brackets, SectionHeader } from "@/components/ui/hud";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { CONTAINER } from "@/components/ui/container";

interface Screenshot {
  src: string;
  alt: string;
  caption?: string;
}

interface Project {
  title: string;
  /** Logo in the icon tile. `wordmark` logos get a tile as wide as their aspect ratio needs. */
  logo?: { src: string; width: number; height: number; wordmark?: boolean };
  tagline: string;
  description: string;
  tech: string[];
  link?: string;
  github?: string;
  /** Extra labelled links shown in the modal */
  links?: { label: string; href: string }[];
  /** Private repo: no GitHub link, show a "Private repo" readout instead */
  private?: boolean;
  featured?: boolean;
  category: string;
  /** Line icon used when there is no logo */
  icon?: "voice";
  /** Modal gallery. Adding entries here is all it takes to give a project screenshots. */
  screenshots?: Screenshot[];
  /** Readout pips on featured cards */
  pips?: string[];
}

const PROJECTS: Project[] = [
  {
    title: "SharkPark",
    tagline: "Crowdsourced campus parking for CSULB commuters",
    description:
      "SharkPark is a real-time parking availability system for CSULB — a campus with 28 lots and a daily commuter parking nightmare. Every user's phone becomes an anonymous sensor: when it enters or exits a lot's geofence, the backend aggregates those events into a live occupancy estimate. No personal location data stored, ever. Features include live lot occupancy, short and long-term forecasts, smart recommendations, event-aware alerts, and a live shuttle tracker.",
    tech: ["React Native", "TypeScript", "NestJS", "PostgreSQL", "Prisma", "Azure AD SSO", "Fly.io", "Turborepo", "Cloudflare R2"],
    featured: true,
    category: "Mobile App",
    link: "https://sharkpark.app",
    logo: { src: "/projects/sharkpark/logo-ice.webp", width: 640, height: 304, wordmark: true },
    pips: ["28 lots", "Live occupancy", "No location data stored"],
  },
  {
    title: "Branch",
    logo: { src: "/branch-logo.svg", width: 24, height: 24 },
    tagline: "Coding-interview prep with friends, one week at a time",
    description:
      "Branch is a social accountability app for practicing coding-interview problems with friends. A private group follows a shared roadmap that's split into weekly assignments on the group's calendar, and a branch graph shows everyone's progress side by side. A companion Chrome extension syncs accepted LeetCode and NeetCode submissions automatically, solved problems come back on a spaced-repetition review schedule, and a Python analyzer estimates each solution's time and space complexity by reading the code — never running it. Members can post Markdown write-ups with spoiler-folded code and react to each other's solves.",
    tech: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Better Auth", "Chrome Extension", "FastAPI", "Python"],
    featured: true,
    category: "Web App",
    github: "https://github.com/lawrenceDegoma/Branch",
    link: "https://branch-omega-vert.vercel.app",
    pips: ["Weekly roadmaps", "Extension sync", "Spaced repetition"],
    screenshots: [
      { src: "/projects/branch/home.webp", alt: "Branch home: this week's problems, activity feed and progress across groups" },
      { src: "/projects/branch/group.webp", alt: "A Branch group page with the shared roadmap and everyone's progress" },
      { src: "/projects/branch/graph.webp", alt: "Branch graph showing each member's progress along one shared roadmap" },
    ],
  },
  {
    title: "Vigil",
    tagline: "Raspberry Pi camera monitor that watches my dog for possible seizure-like movement",
    description:
      "Vigil is an experimental, local-first camera monitor. A Raspberry Pi 3 B+ analyzes video from a camera module on the device and saves a short clip when sustained rhythmic movement triggers an incident. Continuous footage never leaves the Pi. Only clips from alerted incidents sync to private storage, where family members can review them through short-lived viewing links. The deployed unit sustained 15 fps with zero dropped frames over a 61-hour soak test. It's an experiment with no medical validation, meant to be used alongside human supervision.",
    tech: ["Python", "Raspberry Pi", "Camera Module 3", "Supabase", "Edge Functions"],
    category: "Embedded",
    links: [{ label: "Vigil Alerts site", href: "https://lawrencedegoma.github.io/Vigil/" }],
    github: "https://github.com/lawrenceDegoma/Vigil",
    screenshots: [
      { src: "/projects/vigil/hardware.webp", alt: "Raspberry Pi in a clear case with a camera module mounted on top" },
      {
        src: "/projects/vigil/analyzer.webp",
        alt: "Vigil's analyzer flagging sustained rhythmic movement as an urgent incident in a synthetic test scene",
      },
    ],
  },
  {
    title: "RateMyProf for PCC & GCC",
    logo: { src: "/logo.png", width: 24, height: 24 },
    tagline: "RateMyProfessors ratings injected into two community colleges' class schedules",
    description:
      "A published Chrome extension that injects RateMyProfessors ratings and reviews directly into Glendale Community College's class search page — no tab switching needed. Color-coded rating badges appear next to every professor's name on page load, with hover cards showing quality score, difficulty, 'would retake' %, and recent reviews. Built with a MV3 service worker querying the RMP GraphQL API, a MutationObserver to handle PeopleSoft's dynamic AJAX loading, and in-memory caching to keep things fast. A sibling extension brings the same idea to Pasadena City College's class schedule, adding a score tile on every section, a per-course summary that ranks instructors best-rated first, and support for the schedule's infinite scroll and filters.",
    tech: ["JavaScript", "Chrome Extensions", "GraphQL", "MutationObserver", "CSS"],
    category: "Browser Extension",
    links: [
      { label: "GCC on the Chrome Web Store", href: "https://chromewebstore.google.com/detail/ratemyprof-for-gcc/ppnijakoikpoepilpldnbfgdjemhlnca" },
      { label: "GCC source", href: "https://github.com/lawrenceDegoma/GCC_RatemyProf_Extension" },
      { label: "PCC source", href: "https://github.com/lawrenceDegoma/PCC_RateMyProf_Extension" },
    ],
    screenshots: [
      {
        src: "/projects/ratemyprof/ratings.webp",
        alt: "Rating tiles and a best-rated-first instructor summary injected into the PCC class schedule",
      },
      {
        src: "/projects/ratemyprof/reviews.webp",
        alt: "Hover card with a professor's quality, difficulty, would-retake rate and recent reviews",
      },
    ],
  },
  {
    title: "JARVIS",
    tagline: "A private, local-first voice assistant that runs entirely on my PC",
    description:
      "A voice-first AI assistant with a JARVIS-inspired personality where speech recognition, the language model and speech synthesis all run locally, with no cloud AI APIs. It supports push-to-talk and hands-free wake-word voice, answers only my voice, keeps persistent memory, and lives in a Windows desktop app with permissioned tools like smart-light control. The language model is Qwen3.5-4B with a persona LoRA I fine-tuned. A parallel research track trains small transformers from scratch, starting with our own tokenizer.",
    tech: ["Python", "llama.cpp", "Qwen3.5-4B + LoRA", "faster-whisper", "Kokoro TTS", "SQLite FTS5", "PySide6"],
    category: "AI / Voice",
    icon: "voice",
    private: true,
  },
  {
    title: "Hand Tracking HUD",
    tagline: "Gesture-controlled heads-up display",
    description:
      "A real-time hand tracking HUD powered by computer vision. Using OpenCV and MediaPipe, this tool detects hand gestures and maps them to interface controls — think Iron Man's UI but in Python. Built as an exploration of human-computer interaction.",
    tech: ["Python", "OpenCV", "MediaPipe", "NumPy"],
    category: "Computer Vision",
    github: "https://github.com/lawrenceDegoma/HandTrackerHUD",
  },
  {
    title: "MacMultipeer",
    tagline: "Cross-platform multipeer connectivity app",
    description:
      "Cross-platform multipeer connectivity app enabling StreamDeck-like control for seamless screen sharing and input switching between Mac, iPhone, and iPad devices using Apple's MultipeerConnectivity framework.",
    tech: ["Swift", "iOS", "macOS", "iPadOS"],
    category: "Systems",
    github: "https://github.com/lawrenceDegoma/MacMultipeer",
  },
];

const FEATURED = PROJECTS.filter((p) => p.featured);
const LOG = PROJECTS.filter((p) => !p.featured);

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** "001", "002", ... in PROJECTS order */
const logNumber = (p: Project) => String(PROJECTS.indexOf(p) + 1).padStart(3, "0");

/** The log row's right-aligned stack: the first 3 tech items. */
const logStack = (tech: string[]) => tech.slice(0, 3).join(" · ");

/** Modal links: the first one is the filled primary button. */
function modalLinks(p: Project) {
  return [
    ...(p.link ? [{ label: "Live Demo", href: p.link }] : []),
    ...(p.links ?? []),
    ...(p.github ? [{ label: "GitHub", href: p.github }] : []),
  ];
}

// Shared-layout ids: a card (or log row) and the modal for the same project morph into each other.
const cardId = (p: Project) => `project-card-${p.title}`;
const titleId = (p: Project) => `project-title-${p.title}`;

const MORPH = { type: "spring", stiffness: 320, damping: 32 } as const;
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

/** Subtle "▣ 3 screenshots" readout for cards and log rows */
function ShotsReadout({ project, className = "" }: { project: Project; className?: string }) {
  const n = project.screenshots?.length;
  if (!n) return null;
  return (
    <p className={`font-mono text-[10px] uppercase tracking-[0.15em] text-muted ${className}`}>
      <span aria-hidden>▣ </span>
      {n} screenshot{n === 1 ? "" : "s"}
    </p>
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

/** Title button whose ::after stretches over the whole card or row, so it is
    keyboard-accessible without nesting other controls in a button. */
function OpenButton({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      aria-haspopup="dialog"
      className="cursor-pointer text-left outline-none after:absolute after:inset-0"
    >
      {project.title}
    </button>
  );
}

// Cards avoid CSS transform transitions because Framer Motion owns
// `transform` on shared-layout elements. The focus ring is drawn on the card
// because the focused button's ::after covers it.
const FOCUS_WITHIN = "has-[button:focus-visible]:outline-2 has-[button:focus-visible]:outline-offset-4 has-[button:focus-visible]:outline-accent";

function FeaturedCard({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <motion.article
      layoutId={cardId(project)}
      transition={MORPH}
      className={`group relative flex h-full flex-col border border-border bg-panel p-6 transition-colors duration-300 hover:border-border-strong sm:p-7 ${FOCUS_WITHIN}`}
    >
      <Brackets />
      <div className="flex items-start gap-4">
        <ProjectIcon project={project} />
        <div className="min-w-0 flex-1">
          <p className={`${MONO_LABEL} text-muted`}>
            Log {logNumber(project)} <span aria-hidden>·</span> {project.category}
          </p>
          <motion.h3
            layoutId={titleId(project)}
            layout="position"
            transition={MORPH}
            className="mt-1 text-2xl font-semibold tracking-tight text-accent"
          >
            <OpenButton project={project} onOpen={onOpen} />
          </motion.h3>
        </div>
        <div className="mt-1 hidden shrink-0 flex-col items-end gap-2 sm:flex">
          <span aria-hidden className="flex items-center gap-1.5 font-mono text-[11px] text-accent">
            View project <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
          </span>
          <ShotsReadout project={project} />
        </div>
      </div>

      <p className="mt-6 text-lg font-medium leading-snug text-text">{project.tagline}</p>
      <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-body">{project.description}</p>

      <div className="mt-auto pt-6">
        <div className="border-y border-border py-4">
          <Pips items={project.pips ?? []} />
        </div>
        <div className="pt-4">
          <Chips items={project.tech} />
        </div>
      </div>
    </motion.article>
  );
}

function LogRow({ project, onOpen }: { project: Project; onOpen: (p: Project) => void }) {
  return (
    <motion.li
      layoutId={cardId(project)}
      transition={MORPH}
      className={`group relative grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-x-4 border-b border-border px-2 py-5 transition-colors duration-200 hover:bg-panel sm:gap-x-6 sm:px-4 md:grid-cols-[auto_minmax(0,1fr)_auto_auto] md:items-center ${FOCUS_WITHIN}`}
    >
      <span aria-hidden className="flex items-center gap-3 pt-1 font-mono text-[11px] text-muted md:pt-0">
        <span className="text-accent">+</span>
        {logNumber(project)}
      </span>

      <div className="min-w-0">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <motion.h4
            layoutId={titleId(project)}
            layout="position"
            transition={MORPH}
            className="text-base font-medium text-text transition-colors group-hover:text-accent"
          >
            <OpenButton project={project} onOpen={onOpen} />
          </motion.h4>
          <span className={`${MONO_LABEL} text-accent`}>
            <span aria-hidden>{"// "}</span>
            {project.category}
          </span>
        </div>
        <p className="mt-1 text-sm text-body">{project.tagline}</p>
        <div className="mt-2 md:hidden">
          <p className="font-mono text-[11px] text-muted">{logStack(project.tech)}</p>
          <ShotsReadout project={project} className="mt-1.5" />
        </div>
      </div>

      <div className="hidden text-right md:block">
        <p className="font-mono text-[11px] text-muted">{logStack(project.tech)}</p>
        <ShotsReadout project={project} className="mt-1.5" />
      </div>

      {project.private ? (
        <PrivateRepo className="mt-1 max-w-16 text-right leading-snug md:mt-0 md:max-w-none" />
      ) : (
        <ArrowUpRight
          size={16}
          aria-hidden
          className="mt-0.5 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 md:mt-0"
        />
      )}
    </motion.li>
  );
}

export default function Projects() {
  const [selected, setSelected] = useState<Project | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dragControls = useDragControls();
  // Desktop: the card morphs into a centered modal. Phones: a bottom sheet
  // that slides up and can be dragged down to dismiss.
  const isDesktop = useMediaQuery("(min-width: 640px)");
  const sheet = !isDesktop;

  const close = () => setSelected(null);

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
          subtitle="Featured builds + project log"
        />

        <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
          {FEATURED.map((project, i) => (
            <BlurFade key={project.title} delay={0.05 + i * 0.1} inView className="h-full">
              <FeaturedCard project={project} onOpen={setSelected} />
            </BlurFade>
          ))}
        </div>

        <BlurFade inView delay={0.1} className="mt-16">
          <div className={`flex items-center gap-4 ${MONO_LABEL}`}>
            <h3 className="shrink-0 text-accent-2">Project Log</h3>
            <span aria-hidden className="h-px flex-1 bg-border" />
            <span className="shrink-0 text-muted">
              {String(LOG.length).padStart(2, "0")} entries
            </span>
          </div>
          <ul className="mt-2">
            {LOG.map((project) => (
              <LogRow key={project.title} project={project} onOpen={setSelected} />
            ))}
          </ul>
        </BlurFade>
      </div>

      {/* Backdrop and panel are siblings so the backdrop can fade out while the
          panel morphs back into its card. */}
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
              layoutId={isDesktop ? cardId(selected) : undefined}
              initial={sheet ? { y: "100%" } : undefined}
              animate={sheet ? { y: 0 } : undefined}
              exit={sheet ? { y: "100%" } : undefined}
              transition={sheet ? SHEET : MORPH}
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

              <motion.div layoutScroll className="overflow-y-auto overscroll-contain">
                {/* `layout` here counter-scales the text while the panel morphs */}
                <motion.div layout="position" transition={MORPH} className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8">
                  <div className="flex items-center gap-4">
                    <ProjectIcon project={selected} large />
                    <motion.h3
                      id="project-modal-title"
                      layoutId={isDesktop ? titleId(selected) : undefined}
                      layout="position"
                      transition={MORPH}
                      className="text-3xl font-semibold tracking-tight text-accent"
                    >
                      {selected.title}
                    </motion.h3>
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
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
