export const EMAIL = "lawrencedegoma02@gmail.com";

export type ChannelId = "email" | "linkedin" | "github" | "resume" | "instagram" | "tiktok";

export interface Channel {
  id: ChannelId;
  label: string;
  handle: string;
  href: string;
  /** Verb shown next to the arrow ("Open", "PDF") */
  action: string;
  /** Opens in a new tab */
  external: boolean;
  /** Off-the-clock socials: only shown once "Just saying hi" is picked */
  social?: boolean;
}

/** The work channels are always visible. The socials sit at the end and appear on request. */
export const CHANNELS: Channel[] = [
  { id: "email", label: "Email", handle: EMAIL, href: `mailto:${EMAIL}`, action: "Send", external: false },
  { id: "linkedin", label: "LinkedIn", handle: "in/lawrencedegoma", href: "https://www.linkedin.com/in/lawrencedegoma", action: "Open", external: true },
  { id: "github", label: "GitHub", handle: "@lawrenceDegoma", href: "https://github.com/lawrenceDegoma", action: "Open", external: true },
  { id: "resume", label: "Resume", handle: "LawrenceDegomaResume.pdf", href: "/LawrenceDegomaResume.pdf", action: "PDF", external: true },
  { id: "instagram", label: "Instagram", handle: "@lawrinsane", href: "https://www.instagram.com/lawrinsane/", action: "Open", external: true, social: true },
  { id: "tiktok", label: "TikTok", handle: "@lawrinsane", href: "https://www.tiktok.com/@lawrinsane", action: "Open", external: true, social: true },
];

export type IntentId = "hire" | "collab" | "hi";

export interface Intent {
  id: IntentId;
  label: string;
  /** Suggested channels, in order */
  route: ChannelId[];
  text: string;
}

export const INTENTS: Intent[] = [
  {
    id: "hire",
    label: "Hiring",
    route: ["resume", "email", "linkedin"],
    text: "Grab the one-page resume, then email me directly. LinkedIn works too if that's where your team lives.",
  },
  {
    id: "collab",
    label: "Collaborating",
    route: ["github", "email"],
    text: "Look through the code on GitHub, then email me with what you're building.",
  },
  {
    id: "hi",
    label: "Just saying hi",
    route: ["instagram", "tiktok"],
    text: "Off the clock? Come find me on Instagram or TikTok. For anything work-related, email is still the best way to reach me.",
  },
];

export const DIRECT_ROUTE = "Not sure? Email reaches me fastest. Or pick a reason above and I'll point you to the right channel.";
