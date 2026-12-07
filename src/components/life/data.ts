export type NodeKind = "core" | "hobby" | "trait";
export type EdgeKind = "spoke" | "trait" | "cross";

export interface LifePhoto {
  src: string;
  alt: string;
  /** Tailwind object-position class */
  position?: string;
}

export interface LifeNode {
  id: string;
  kind: NodeKind;
  label: string;
  /** Where the node sits on its ring, in degrees (0 = right, 90 = down) */
  angle: number;
  desc: string;
  photos: LifePhoto[];
}

/** The six hobbies, and six traits: what each hobby gives back. */
export const NODES: LifeNode[] = [
  {
    id: "core",
    kind: "core",
    label: "Lawrence",
    angle: 0,
    desc: "The things that keep me going outside the terminal, and what each one gives back. Pick a node to see how they connect.",
    photos: [{ src: "/profile.webp", alt: "Lawrence Degoma", position: "object-top" }],
  },
  {
    id: "music",
    kind: "hobby",
    label: "Music",
    angle: -90,
    desc: "Around 40k Spotify minutes a year, and I play too. There's music on for pretty much everything I do.",
    photos: [{ src: "/bg.webp", alt: "Lawrence and friends with guitars, posing for a selfie" }],
  },
  {
    id: "photography",
    kind: "hobby",
    label: "Photography",
    angle: -30,
    desc: "Learning to frame a shot changed how I think about layout and design.",
    photos: [{ src: "/photography.webp", alt: "Weathered steel girders of an elevated rail line against a blue sky" }],
  },
  {
    id: "travel",
    kind: "hobby",
    label: "Travel",
    angle: 30,
    desc: "New places shake up how I think. I usually come back with more ideas than photos.",
    photos: [{ src: "/life/travel-nyc.webp", alt: "The Queensboro Bridge at dusk, seen past a wooden bench in New York", position: "object-[50%_45%]" }],
  },
  {
    id: "nature",
    kind: "hobby",
    label: "Nature",
    angle: 90,
    desc: "A good trail fixes most bad days. The farther from the city, the better.",
    photos: [
      { src: "/life/nature-baldy.webp", alt: "Snow-patched ridgeline on Mt. Baldy under a hazy sun", position: "object-[50%_60%]" },
      {
        src: "/life/nature-gorgonio.webp",
        alt: "Lawrence sitting on a rocky ledge on a San Gorgonio trail, looking out over a forested canyon",
        position: "object-[50%_45%]",
      },
    ],
  },
  {
    id: "sports",
    kind: "hobby",
    label: "Sports",
    angle: 150,
    desc: "Keeping my body moving keeps my brain thinking.",
    photos: [
      { src: "/life/sports-pickleball.webp", alt: "Pickleball court and net under night lights", position: "object-[50%_40%]" },
      { src: "/life/sports-basketball.webp", alt: "Basketball on an empty indoor court", position: "object-[50%_60%]" },
    ],
  },
  {
    id: "lifting",
    kind: "hobby",
    label: "Lifting",
    angle: 210,
    desc: "Mostly about showing up on the days I don't feel like it.",
    photos: [{ src: "/squatrack.webp", alt: "Rows of squat racks in a gym" }],
  },
  {
    id: "flow",
    kind: "trait",
    label: "Flow",
    angle: -118,
    desc: "Music is on for pretty much everything I do, coding included. It's how I settle into deep work.",
    photos: [],
  },
  {
    id: "design",
    kind: "trait",
    label: "Design eye",
    angle: -52,
    desc: "Framing a shot taught me how to think about layout. It shows up in every interface I build.",
    photos: [],
  },
  {
    id: "ideas",
    kind: "trait",
    label: "New ideas",
    angle: 4,
    desc: "New places shake up how I think. I come back with more ideas than photos.",
    photos: [],
  },
  {
    id: "reset",
    kind: "trait",
    label: "Reset",
    angle: 60,
    desc: "A good trail fixes most bad days. Distance from the city is distance from the problem.",
    photos: [],
  },
  {
    id: "clear",
    kind: "trait",
    label: "Clear head",
    angle: 120,
    desc: "Keeping my body moving keeps my brain thinking. Some of my best debugging happens on a court.",
    photos: [],
  },
  {
    id: "discipline",
    kind: "trait",
    label: "Discipline",
    angle: 174,
    desc: "Showing up on the days I don't feel like it, in the gym and at the keyboard.",
    photos: [],
  },
];

export const EDGES: [string, string, EdgeKind][] = [
  ["core", "music", "spoke"],
  ["core", "photography", "spoke"],
  ["core", "travel", "spoke"],
  ["core", "nature", "spoke"],
  ["core", "sports", "spoke"],
  ["core", "lifting", "spoke"],
  ["music", "flow", "trait"],
  ["photography", "design", "trait"],
  ["travel", "ideas", "trait"],
  ["photography", "ideas", "trait"],
  ["nature", "reset", "trait"],
  ["travel", "reset", "trait"],
  ["sports", "clear", "trait"],
  ["nature", "clear", "trait"],
  ["lifting", "discipline", "trait"],
  ["sports", "discipline", "trait"],
  ["photography", "travel", "cross"],
  ["photography", "nature", "cross"],
  ["sports", "lifting", "cross"],
];

export const HOBBIES = NODES.filter((n) => n.kind === "hobby");
const TRAITS = NODES.filter((n) => n.kind === "trait");

export const nodeById = (id: string) => NODES.find((n) => n.id === id)!;

export const neighbors = (id: string) => EDGES.filter(([a, b]) => a === id || b === id).map(([a, b]) => nodeById(a === id ? b : a));

/** "03.04" for hobbies (Life is section 03), "T.02" for traits */
export const nodeNumber = (n: LifeNode) =>
  n.kind === "hobby"
    ? `03.${String(HOBBIES.indexOf(n) + 1).padStart(2, "0")}`
    : n.kind === "trait"
      ? `T.${String(TRAITS.indexOf(n) + 1).padStart(2, "0")}`
      : "00";
