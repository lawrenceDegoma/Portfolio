import { PROJECTS } from "@/components/projects/data";

export interface BoardItem {
  id: string;
  label: string;
  /** Shorter label for phones */
  short?: string;
}

export interface Skill extends BoardItem {
  /** Extra line for the readout */
  note?: string;
}

export interface BoardProject extends BoardItem {
  /** Helix number ("001"), or a dash for this site */
  n: string;
  tag: string;
  /** Title in the Projects gallery, for "Open project". Missing for this site. */
  title?: string;
}

export const SKILL_GROUPS: { label: string; items: Skill[] }[] = [
  {
    label: "Languages",
    items: [
      { id: "python", label: "Python" },
      { id: "ts", label: "TypeScript" },
      { id: "js", label: "JavaScript" },
      { id: "swift", label: "Swift" },
      { id: "cpp", label: "C++" },
      { id: "c", label: "C" },
    ],
  },
  {
    label: "Frameworks & libraries",
    items: [
      { id: "react", label: "React" },
      { id: "node", label: "Node.js" },
      { id: "tailwind", label: "Tailwind" },
      { id: "opencv", label: "OpenCV" },
      { id: "mediapipe", label: "MediaPipe" },
    ],
  },
  {
    label: "Databases",
    items: [
      { id: "postgres", label: "PostgreSQL", note: "Hosted on Neon and Supabase." },
      { id: "sqlite", label: "SQLite" },
    ],
  },
  {
    label: "Domains",
    items: [
      { id: "hmi", label: "Human-machine interfaces", short: "HMI" },
      { id: "rt", label: "Real-time interaction", short: "Real-time" },
      { id: "cv", label: "Computer vision", short: "Vision" },
      { id: "platform", label: "Platform engineering", short: "Platform" },
    ],
  },
];

/** Helix number for a gallery project, so the board matches 001–007 */
const helixNumber = (title: string) => String(PROJECTS.findIndex((p) => p.title === title) + 1).padStart(3, "0");

const GALLERY: Omit<BoardProject, "n">[] = [
  { id: "sharkpark", title: "SharkPark", label: "SharkPark", tag: "Crowdsourced campus parking" },
  { id: "branch", title: "Branch", label: "Branch", tag: "Interview prep with friends" },
  { id: "vigil", title: "Vigil", label: "Vigil", tag: "Pi camera that watches my dog" },
  { id: "rmp", title: "RateMyProf for PCC & GCC", label: "RateMyProf", tag: "Chrome extensions for PCC & GCC" },
  { id: "jarvis", title: "JARVIS", label: "JARVIS", tag: "Local-first voice assistant" },
  { id: "hud", title: "Hand Tracking HUD", label: "Hand Tracking HUD", short: "Hand HUD", tag: "Gesture-controlled HUD" },
  { id: "mmp", title: "MacMultipeer", label: "MacMultipeer", tag: "Cross-platform multipeer app" },
];

export const BOARD_PROJECTS: BoardProject[] = [
  ...GALLERY.map((p) => ({ ...p, n: helixNumber(p.title!) })),
  { id: "site", n: "———", label: "This site", tag: "Next.js, React, Tailwind" },
];

/** Which skill was used where, from each project's tech list */
export const USES: Record<string, string[]> = {
  python: ["branch", "vigil", "jarvis", "hud"],
  ts: ["sharkpark", "branch", "site"],
  js: ["rmp"],
  swift: ["mmp"],
  cpp: [],
  c: [],
  react: ["sharkpark", "branch", "site"],
  node: ["sharkpark", "branch"],
  tailwind: ["site"],
  opencv: ["vigil", "hud"],
  mediapipe: ["hud"],
  postgres: ["sharkpark", "branch", "vigil"],
  sqlite: ["vigil", "jarvis"],
  hmi: ["hud", "jarvis"],
  rt: ["hud", "jarvis"],
  cv: ["hud", "vigil"],
  platform: ["sharkpark", "branch"],
};

export const SKILLS = SKILL_GROUPS.flatMap((g) => g.items);
export const LINKS = Object.entries(USES).flatMap(([s, ps]) => ps.map((p) => ({ s, p, key: `${s}:${p}` })));
export const skillById = (id: string) => SKILLS.find((s) => s.id === id);
export const projectById = (id: string) => BOARD_PROJECTS.find((p) => p.id === id);
export const builtWith = (projectId: string) => LINKS.filter((l) => l.p === projectId).map((l) => l.s);
