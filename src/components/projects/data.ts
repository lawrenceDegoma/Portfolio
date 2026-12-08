import type { CoverKind } from "./ProjectCover";

export interface Screenshot {
  src: string;
  alt: string;
  caption?: string;
}

export interface Project {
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
  /** Generated HUD schematic shown when there are no screenshots */
  cover: CoverKind;
}

/** Fire on window with a project title as `detail` to open that project's detail from elsewhere on the page */
export const OPEN_PROJECT_EVENT = "portfolio:open-project";

export const PROJECTS: Project[] = [
  {
    title: "SharkPark",
    cover: "lots",
    tagline: "Crowdsourced campus parking for CSULB commuters",
    description:
      "SharkPark is a real-time parking availability system for CSULB — a campus with 28 lots and a daily commuter parking nightmare. Every user's phone becomes an anonymous sensor: when it enters or exits a lot's geofence, the backend aggregates those events into a live occupancy estimate. No personal location data stored, ever. Features include live lot occupancy, short and long-term forecasts, smart recommendations, event-aware alerts, and a live shuttle tracker.",
    tech: ["React Native", "TypeScript", "NestJS", "PostgreSQL", "Prisma", "Azure AD SSO", "Fly.io", "Turborepo", "Cloudflare R2"],
    featured: true,
    category: "Mobile App",
    link: "https://sharkpark.app",
    logo: { src: "/projects/sharkpark/logo-ice.webp", width: 640, height: 304, wordmark: true },
    pips: ["28 lots", "Live occupancy", "No location data stored"],
    // Captured on a local demo seed, so occupancy figures are illustrative, not live
    screenshots: [
      {
        src: "/projects/sharkpark/map.webp",
        alt: "SharkPark campus map with color-coded lots and shuttle routes, lot search results, and the lot filter sheet",
        caption: "Map, search and filters · demo data",
      },
      {
        src: "/projects/sharkpark/forecast.webp",
        alt: "Lot E10 live occupancy with an hourly forecast, a Nearly Full forecast status, and the week view with nearby events",
        caption: "Live occupancy and forecasts · demo data",
      },
      {
        src: "/projects/sharkpark/lot.webp",
        alt: "Lot detail with open spaces, permits and hours; the onboarding privacy screen; and CSULB SSO sign-in",
        caption: "Lot details, privacy onboarding and SSO",
      },
      { src: "/projects/sharkpark/site.webp", alt: "The sharkpark.app marketing site: Find a spot before you leave" },
    ],
  },
  {
    title: "Branch",
    cover: "branches",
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
    cover: "pulse",
    tagline: "Raspberry Pi camera monitor that watches my dog for possible seizure-like movement",
    description:
      "Vigil is an experimental, local-first camera monitor. A Raspberry Pi 3 B+ analyzes video from a camera module on the device and saves a short clip when sustained rhythmic movement triggers an incident. Continuous footage never leaves the Pi. Only clips from alerted incidents sync to private storage, where family members can review them through short-lived viewing links. The deployed unit sustained 15 fps with zero dropped frames over a 61-hour soak test. It's an experiment with no medical validation, meant to be used alongside human supervision.",
    tech: ["Python", "OpenCV", "Raspberry Pi", "Camera Module 3", "Supabase", "Edge Functions"],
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
    cover: "ratings",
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
    cover: "wave",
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
    cover: "hand",
    tagline: "Gesture-controlled heads-up display",
    description:
      "A real-time hand tracking HUD powered by computer vision. Using OpenCV and MediaPipe, this tool detects hand gestures and maps them to interface controls — think Iron Man's UI but in Python. Built as an exploration of human-computer interaction.",
    tech: ["Python", "OpenCV", "MediaPipe", "NumPy"],
    category: "Computer Vision",
    github: "https://github.com/lawrenceDegoma/HandTrackerHUD",
  },
  {
    title: "MacMultipeer",
    cover: "devices",
    tagline: "Cross-platform multipeer connectivity app",
    description:
      "Cross-platform multipeer connectivity app enabling StreamDeck-like control for seamless screen sharing and input switching between Mac, iPhone, and iPad devices using Apple's MultipeerConnectivity framework.",
    tech: ["Swift", "iOS", "macOS", "iPadOS"],
    category: "Systems",
    github: "https://github.com/lawrenceDegoma/MacMultipeer",
  },
];

/** "001", "002", ... in PROJECTS order */
export const logNumber = (p: Project) => String(PROJECTS.indexOf(p) + 1).padStart(3, "0");
