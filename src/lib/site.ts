import {
  siBun,
  siC,
  siCloudflare,
  siCplusplus,
  siCss,
  siDeno,
  siDiscord,
  siGit,
  siGithub,
  siHtml5,
  siJavascript,
  siLinux,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siObsidian,
  siPnpm,
  siPython,
  siReact,
  siSpotify,
  siTailwindcss,
  siVercel,
  siZenbrowser,
  type SimpleIcon,
} from "simple-icons";

export interface Tech {
  name: string;
  meta: string;
  /** Where this tool lives: degree, side work, or currently learning. */
  context: "University" | "Side projects" | "Learning";
  /** Brand color the icon ignites with on hover */
  brand: string;
  /** Hover color in light mode */
  brandLight?: string;
  icon: SimpleIcon | null;
  mono?: string;
}

export interface SocialProfile {
  platform: string;
  handle: string;
  href: string;
  icon: SimpleIcon;
  /** Hover color. Defaults to the brand hex. */
  brand?: string;
  /** Hover color in light mode. */
  brandLight?: string;
  stats: Array<{ value: string; label: string }>;
}

export const techStack: Tech[] = [
  {
    name: "Python",
    context: "Side projects",
    meta: "started here in 2022",
    brand: "#3776AB",
    icon: siPython,
  },
  {
    name: "Java",
    context: "University",
    meta: "uni · 1st year",
    brand: "#E76F00",
    icon: null,
    mono: "Ja",
  },
  {
    name: "C",
    context: "University",
    meta: "uni fundamentals",
    brand: "#A8B9CC",
    icon: siC,
  },
  {
    name: "C++",
    context: "University",
    meta: "uni · OOP",
    brand: "#00599C",
    icon: siCplusplus,
  },
  {
    name: "HTML5",
    context: "Side projects",
    meta: "the basics",
    brand: "#E34F26",
    icon: siHtml5,
  },
  {
    name: "CSS3",
    context: "Side projects",
    meta: "the basics",
    brand: "#663399",
    icon: siCss,
  },
  {
    name: "JavaScript",
    context: "Side projects",
    meta: "via Node · side projects",
    brand: "#F7DF1E",
    icon: siJavascript,
  },
  {
    name: "Node.js",
    context: "Side projects",
    meta: "side projects",
    brand: "#5FA04E",
    icon: siNodedotjs,
  },
  {
    name: "Deno",
    context: "Learning",
    meta: "any runtime works",
    brand: "#FFFFFF",
    brandLight: "#201C15",
    icon: siDeno,
  },
  {
    name: "Bun",
    context: "Learning",
    meta: "fastest localhost",
    brand: "#FFFFFF",
    brandLight: "#201C15",
    icon: siBun,
  },
  {
    name: "React",
    context: "Side projects",
    meta: "side projects",
    brand: "#61DAFB",
    icon: siReact,
  },
  {
    name: "Next.js",
    context: "Learning",
    meta: "learning",
    brand: "#FFFFFF",
    brandLight: "#201C15",
    icon: siNextdotjs,
  },
  {
    name: "Tailwind CSS",
    context: "Side projects",
    meta: "side projects",
    brand: "#06B6D4",
    icon: siTailwindcss,
  },
  {
    name: "Vercel",
    context: "Side projects",
    meta: "ship it",
    brand: "#FFFFFF",
    brandLight: "#201C15",
    icon: siVercel,
  },
  {
    name: "pnpm",
    context: "Side projects",
    meta: "daily driver",
    brand: "#F69220",
    icon: siPnpm,
  },
  {
    name: "Cloudflare",
    context: "Side projects",
    meta: "ship it securely",
    brand: "#F38020",
    icon: siCloudflare,
  },
  {
    name: "Git",
    context: "Side projects",
    meta: "daily, obviously",
    brand: "#F03C2E",
    icon: siGit,
  },
  {
    name: "Linux",
    context: "Side projects",
    meta: "servers, WSL, tinkering",
    brand: "#FCC624",
    icon: siLinux,
  },
];

export const site = {
  name: "Aitor Emper",
  firstName: "Aitor",
  handle: "aitronz",
  url: "https://aitronz.dev",
  title: "Aitor Emper · aitronz - Computer Engineering Student",
  description:
    "Aitor Emper (aitronz): self-taught developer since 2022, now studying Grado en Ingeniería Informática at UPV ETSINF, Valencia.",
  locale: "en_US",
  manifestDescription:
    "Aitor Emper (aitronz): Computer Engineering student at UPV ETSINF, Valencia. Cybersecurity, AI, side projects.",
  sourceRepo: "https://github.com/aitronz/aitronz.dev",
  role: "Computer Engineering Student",
  location: "Valencia, ES",
  timezone: "Europe/Madrid",
  email: "hello@aitronz.dev",
  githubUser: "aitronz",
  availability: "Open to internships",
  now: {
    building: "Coursework, plus this site obviously",
    listening: "Nothing. Silence counts as music.",
  },
  responseTime: "Evenings, mostly",
  englishGoal: "working toward the official C1, with C2 in sight",
  spoken: [
    { label: "Español" },
    { label: "Valencià (C1 · JQCV 2026)" },
    { label: "English" },
  ] as Array<{ label: string; href?: string }>,
  efTestUrl: "https://cert.efset.org/9WXy1c",
  toolbox: [
    { label: "Language", items: "Java and C/C++ at uni, Python since 2022" },
    {
      label: "Frontend",
      items: "React, Next.js, Tailwind: the side-project stack",
    },
    {
      label: "Backend",
      items: "Node.js by default, Deno and Bun when it fits",
    },
    {
      label: "Packages",
      items: "pnpm daily, yarn and bun when the repo says so",
    },
    { label: "Shipping", items: "Vercel, Cloudflare, Docker, Actions" },
    {
      label: "Systems",
      items: "Linux on servers and side machines, Windows on the daily driver",
    },
    { label: "History", items: "Git, GitHub, and commit messages I regret" },
    {
      label: "Focus",
      items: "Cybersecurity specialization, AI & machine learning",
    },
  ],
  uses: [
    { label: "Editor", items: "VS Code or Zed, depending on the day" },
    {
      label: "Browser",
      items: "Zen, with Firefox for accessibility passes",
      icons: [siZenbrowser],
    },
    {
      label: "Notes",
      items: "Notion and Obsidian, plus paper when thinking hard",
      icons: [siNotion, siObsidian],
    },
    {
      label: "Music",
      items: "Spotify for the focus playlists",
      icons: [siSpotify],
    },
    { label: "Chat", items: "Discord, obviously", icons: [siDiscord] },
  ],
  socials: [
    { label: "GitHub", href: "https://github.com/aitronz", handle: "@aitronz" },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/aitoremper/",
      handle: "in/aitoremper",
    },
  ],
} as const;

// Compact year for list rows: "2023-2024" to "23-24".
export function shortYear(year?: string): string {
  if (!year) return "n/a";
  return year.replace(/\b\d{4}\b/g, (fullYear) => fullYear.slice(-2));
}

export interface NavLink {
  label: string;
  href: string;
}

// Notes link is injected automatically by pages when src/content/writing/ is non-empty
export const navLinks: NavLink[] = [
  { label: "Top", href: "/#top" },
  { label: "Work", href: "/#work" },
  { label: "Toolbox", href: "/#toolbox" },
  { label: "Profiles", href: "/#profiles" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export const experience = [
  {
    period: "2026 - Present",
    role: "Grado en Ingeniería Informática (PARS)",
    company: "UPV, ETSINF",
    current: true,
    points: [
      "1st year of the 240-ECTS degree (EURO-INF seal) in Valencia.",
      "Foundations first: programming, maths, systems. Shipping on the side.",
    ],
  },
  {
    period: "2022 - Present",
    role: "Self-taught Developer",
    company: "Side projects",
    current: false,
    points: [
      "Four years of learning in public: web dev, scripting, tooling.",
      "Small tools, this site. Plus a dotfiles repo with opinions.",
    ],
  },
] as const;

export const socialProfiles: SocialProfile[] = [
  {
    platform: "GitHub",
    handle: "@aitronz",
    href: "https://github.com/aitronz",
    icon: siGithub,
    brand: "#F2EDE3",
    brandLight: "#201C15",
    stats: [
      { value: "20+", label: "repos" },
      { value: "100+", label: "stars" },
      { value: "ongoing", label: "streak" },
    ],
  },
  // --- Code leagues
  // {
  //   platform: "LeetCode",
  //   handle: "@aitronz",
  //   href: "https://leetcode.com/u/aitronz",
  //   icon: siLeetcode,
  //   stats: [
  //     { value: "50+", label: "solved" },
  //     { value: "-", label: "rating" },
  //     { value: "grinding", label: "status" },
  //   ],
  // },
  // {
  //   platform: "Codewars",
  //   handle: "@aitronz",
  //   href: "https://www.codewars.com/users/aitronz",
  //   icon: siCodewars,
  //   stats: [
  //     { value: "6 kyu", label: "rank" },
  //     { value: "1k+", label: "honor" },
  //     { value: "60+", label: "kata" },
  //   ],
  // },
  // --- Security leagues
  // {
  //   platform: "TryHackMe",
  //   handle: "@aitronz",
  //   href: "https://tryhackme.com/p/aitronz",
  //   icon: siTryhackme,
  //   brand: "#8EA2CC",
  //   stats: [
  //     { value: "-", label: "rank" },
  //     { value: "-", label: "rooms" },
  //     { value: "-", label: "streak" },
  //   ],
  // },
  // {
  //   platform: "HackTheBox",
  //   handle: "@aitronz",
  //   href: "https://app.hackthebox.com/profile/overview",
  //   icon: siHackthebox,
  //   stats: [
  //     { value: "-", label: "rank" },
  //     { value: "-", label: "machines" },
  //     { value: "-", label: "points" },
  //   ],
  // },
];

export const languages = [
  { lang: "Python", pct: 34, color: "#3776AB" },
  { lang: "Java", pct: 26, color: "#E76F00" },
  { lang: "JavaScript", pct: 16, color: "#F7DF1E" },
  { lang: "C", pct: 12, color: "#A8B9CC" },
  { lang: "CSS", pct: 6, color: "#663399" },
  { lang: "Other", pct: 6, color: "#52525B" },
] as const;
