import { useCallback, useEffect, useRef, useState } from "preact/hooks";
import {
  applyTheme,
  getActiveTheme,
  isThemeUnlocked,
  THEMES,
  THEME_MAP,
  type ThemeId,
} from "../lib/themes";
import {
  CTF_STAGES,
  getSolvedStageIds,
  isAllFlagsSolved,
  resetCtfProgress,
  verifyFlag,
} from "../lib/ctf";
import { site } from "../lib/site";
import MatrixRain from "./MatrixRain";
import DoomModal from "./DoomModal";

type Tone = "fog" | "green" | "accent";
type Line = {
  kind: "cmd" | "out" | "pre";
  text: string;
  tone?: Tone;
  prompt?: string;
};

const THEME_ALIASES: Record<string, ThemeId> = {
  green: "matrix",
  crt: "amber",
  capuchin: "catppuccin",
  capuchine: "catppuccin",
  mocha: "catppuccin",
  red: "redteam",
};

const HELP: Line[] = [
  {
    kind: "out",
    text: "commands: whoami · stack · focus · shell · contact · theme · neofetch · clear · exit",
  },
];

const DIRS: Record<string, string[]> = {
  "~": ["about.txt", "stack.txt", "contact.txt", "secrets/"],
  "~/secrets": ["nice-try.txt", "eggs.txt", "ctf.txt", ".shadow", ".vault/"],
  "~/secrets/.vault": ["note.txt", "cipher.hex", "crackme.py", "vm.txt"],
};

const FILES: Record<string, string> = {
  "~/about.txt": "Aitor Emper - 1º Computer Engineering, UPV ETSINF. Valencia.",
  "~/stack.txt":
    "Python · Java · C · JS/TS · React · Tailwind. Full list in the toolbox section.",
  "~/contact.txt": site.email,
  "~/secrets/nice-try.txt": "███████  [REDACTED — root access required]",
  "~/secrets/eggs.txt":
    "eggs: doom, matrix, neofetch, theme, ctf, flag, env, sudo, hack, vim, emacs, nano, coffee, ls, cat, date, upv, ai, recursion, 42, 67, exit",
  "~/secrets/ctf.txt":
    "6 flags are hidden across this site and shell.\nformat: aitronz{...}\nrun `ctf` for status, `flag <value>` to submit.",
  "~/secrets/.shadow":
    "NjE2OTc0NzI2ZjZlN2E3YjcyMzM2MzMwNmU1ZjMxNzM1ZjY4MzQ2YzY2NWY3NDY4MzM1ZjY3MzQ2ZDMzN2Q=",
  "~/secrets/.vault/note.txt":
    "same key as my favorite shell. single-byte? no, repeating.",
  "~/secrets/.vault/cipher.hex":
    "0700071a09070913005800003911431a3904471b125a0115",
  "~/secrets/.vault/crackme.py": [
    "target = [91, 43, 66, 70, 69, 66, 48, 37, 24, 101, 20, 249, 227, 13, 237, 246, 15, 245, 2, 25, 231, 56, 226, 248, 231]",
    "def check(s):",
    "    return [(((ord(c) ^ ((0x3A + i * 7) & 0xFF)) + (i * 3)) & 0xFF) for i, c in enumerate(s)] == target",
  ].join("\n"),
  "~/secrets/.vault/vm.txt": [
    "opcodes: 01 <x> PUSH x | 02 <k> XOR top,k | 03 <n> ADD top,n (mod 256) | 04 POP+EMIT | FF HALT",
    "code: 01 1b 02 55 03 13 04 01 31 02 60 03 18 04 01 3c 02 6b 03 1d 04 01 26 02 76 03 22 04 01 c9 02 81 03 27 04 01 ce 02 8c 03 2c 04 01 de 02 97 03 31 04 01 e7 02 a2 03 36 04 01 95 02 ad 03 3b 04 01 8c 02 b8 03 40 04 01 2c 02 c3 03 45 04 01 d7 02 ce 03 4a 04 01 c5 02 d9 03 4f 04 01 ef 02 e4 03 54 04 01 f2 02 ef 03 59 04 01 f5 02 fa 03 5e 04 01 f9 02 05 03 63 04 01 18 02 10 03 68 04 01 11 02 1b 03 6d 04 01 da 02 26 03 72 04 01 8d 02 31 03 77 04 01 d4 02 3c 03 7c 04 01 bb 02 47 03 81 04 ff",
  ].join("\n"),
};

const DISPLAY: Record<string, string> = {
  "~": "/home/aitronz",
  "~/secrets": "/home/aitronz/secrets",
  "~/secrets/.vault": "/home/aitronz/secrets/.vault",
};

function resolvePath(arg: string | undefined, cwd: string): string | null {
  const clean = (arg ?? "").trim().replace(/\/+$/, "");
  if (!clean) return cwd;
  if (clean === "~" || clean === "/") return "~";
  if (clean === ".") return cwd;
  if (clean === "..") {
    if (cwd === "~") return "~";
    const idx = cwd.lastIndexOf("/");
    return idx > 0 ? cwd.slice(0, idx) : "~";
  }
  if (clean.startsWith("~/")) {
    const rest = clean.slice(2);
    if (!rest) return "~";
    const full = `~/${rest}`;
    return DIRS[full] || FILES[full] ? full : null;
  }
  const full = cwd === "~" ? `~/${clean}` : `${cwd}/${clean}`;
  return DIRS[full] || FILES[full] ? full : null;
}

const VALENCIA_NOW = () =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  }).format(new Date());

type Overlay = "matrix" | "doom" | null;
type Ctx = {
  cwd: string;
  setCwd: (d: string) => void;
  setOverlay: (o: Overlay) => void;
  setRootUnlocked: (unlocked: boolean) => void;
  pushLines: (more: Line[]) => void;
  schedule: (fn: () => void, ms: number) => void;
  clearScheduled: () => void;
};

function buildNeofetch(): Line[] {
  const theme = getActiveTheme();
  const solved = getSolvedStageIds().length;
  const total = CTF_STAGES.length;
  const user = solved >= total ? "root@aitronz" : "aitronz@valencia";
  const res =
    typeof window !== "undefined"
      ? `${window.innerWidth}x${window.innerHeight}`
      : "unknown";
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const os = /Mac/i.test(ua)
    ? "macOS"
    : /Win/i.test(ua)
      ? "Windows"
      : /Android/i.test(ua)
        ? "Android"
        : /iPhone|iPad/i.test(ua)
          ? "iOS"
          : /Linux/i.test(ua)
            ? "Linux"
            : "Web";

  const rows = [
    `   ___   __     ${user}`,
    `  / _ | / /_    ----------------`,
    ` / __ |/ __/    OS: ${os} (browser)`,
    `/_/ |_|\\__/     Shell: fish`,
    `                Theme: ${theme}`,
    `  aitronz.dev   Viewport: ${res}`,
    `                Time: ${VALENCIA_NOW()}`,
    `                CTF: ${solved}/${total}${solved >= total ? " [root]" : ""}`,
  ];
  return [{ kind: "pre", text: rows.join("\n"), tone: "accent" }];
}

function buildCtfStatus(): Line[] {
  const solved = new Set(getSolvedStageIds());
  const rows: Line[] = [
    {
      kind: "out",
      text: `ctf progress: ${solved.size}/${CTF_STAGES.length}`,
      tone: "accent",
    },
    ...CTF_STAGES.map((s) => ({
      kind: "out" as const,
      text: `  [${solved.has(s.id) ? "x" : " "}] ${s.num} · ${s.label}`,
      tone: solved.has(s.id) ? ("green" as const) : ("fog" as const),
    })),
    {
      kind: "out",
      text: `rewards: 1+ -> synthwave · ${CTF_STAGES.length}/${CTF_STAGES.length} -> root (redteam, sudo, declassified file)`,
    },
    {
      kind: "out",
      text: "(honor system — please don't cheat)",
    },
  ];
  return rows;
}

async function run(
  raw: string,
  ctx: Ctx,
): Promise<{ lines: Line[]; clear?: boolean; exit?: boolean }> {
  const [cmd, ...args] = raw.trim().split(/\s+/);
  switch ((cmd || "").toLowerCase()) {
    case "":
      return { lines: [] };
    case "help":
      return { lines: HELP };
    case "pwd":
      return { lines: [{ kind: "out", text: DISPLAY[ctx.cwd] ?? ctx.cwd }] };
    case "ls": {
      const showAll = args.some((a) => a.startsWith("-") && a.includes("a"));
      const pathArg = args.find((a) => !a.startsWith("-"));
      const target = resolvePath(pathArg, ctx.cwd);
      if (!target || !DIRS[target]) {
        return {
          lines: [
            { kind: "out", text: `ls: ${pathArg ?? ""}: no such directory.` },
          ],
        };
      }
      const entries = showAll
        ? [".", "..", ...DIRS[target]]
        : DIRS[target].filter((name) => !name.startsWith("."));
      return { lines: [{ kind: "out", text: entries.join("  ") }] };
    }
    case "cd": {
      const target = !args[0] ? "~" : resolvePath(args[0], ctx.cwd);
      if (!target || !DIRS[target]) {
        return {
          lines: [{ kind: "out", text: `cd: ${args[0]}: no such directory.` }],
        };
      }
      ctx.setCwd(target);
      return { lines: [] };
    }
    case "cat": {
      if (!args[0]) {
        return { lines: [{ kind: "out", text: "usage: cat [file]" }] };
      }
      const target = resolvePath(args[0], ctx.cwd);
      if (!target) {
        return {
          lines: [{ kind: "out", text: `cat: ${args[0]}: no such file.` }],
        };
      }
      if (DIRS[target]) {
        return {
          lines: [
            {
              kind: "out",
              text: `cat: ${args[0]}: is a directory (the curiosity is noted).`,
            },
          ],
        };
      }
      if (target === "~/secrets/nice-try.txt" && isAllFlagsSolved()) {
        return {
          lines: [
            { kind: "out", text: "[DECLASSIFIED // uid=0]", tone: "accent" },
            {
              kind: "out",
              text: "Respect. You actually cracked all 6 flags (recon, web, crypto, shell, rev, vm).",
              tone: "green",
            },
            {
              kind: "out",
              text: `If you're hiring or just like breaking things, say hi: ${site.email}`,
            },
            {
              kind: "out",
              text: 'Mention "uid=0" and I\'ll know you made it here.',
            },
          ],
        };
      }
      return {
        lines: FILES[target].split("\n").map((text) => ({
          kind: "out",
          text,
        })),
      };
    }
    case "whoami":
      return {
        lines: [
          {
            kind: "out",
            text: "aitronz - Aitor Emper. 1º Computer Engineering, UPV ETSINF. Valencia.",
          },
        ],
      };
    case "stack":
      return {
        lines: [
          {
            kind: "out",
            text: "Python · Java · C · JS/TS · React · Tailwind. Currently: cybersecurity.",
          },
        ],
      };
    case "focus":
      return {
        lines: [
          {
            kind: "out",
            text: "Cybersecurity specialization, AI & machine learning. C1 English in progress.",
          },
        ],
      };
    case "shell":
      return {
        lines: [{ kind: "out", text: "fish. obviously." }],
      };
    case "contact":
      return {
        lines: [
          {
            kind: "out",
            text: site.email,
          },
        ],
      };
    case "upv":
      return {
        lines: [
          {
            kind: "out",
            text: "Grado en Ingeniería Informática (PARS), ETSINF Valencia. Yes, the cutoff was 12.02.",
          },
        ],
      };
    case "ai":
      return {
        lines: [
          {
            kind: "out",
            text: "into it, obviously. no, this terminal is 100% if-statements.",
          },
        ],
      };
    case "theme": {
      const visible = THEMES.filter((t) => isThemeUnlocked(t));
      const rawArg = (args[0] ?? "").toLowerCase();
      if (!rawArg || rawArg === "list" || rawArg === "ls") {
        const active = getActiveTheme();
        const names = visible
          .map((t) => (t.id === active ? `[${t.id}]` : t.id))
          .join(" · ");
        return {
          lines: [
            { kind: "out", text: `themes: ${names}` },
            { kind: "out", text: "usage: theme <name>" },
          ],
        };
      }
      const resolved = (THEME_ALIASES[rawArg] ?? rawArg) as ThemeId;
      const meta = THEME_MAP[resolved];
      if (!meta) {
        return {
          lines: [
            {
              kind: "out",
              text: `unknown theme: ${args[0]}. try: ${visible.map((t) => t.id).join(", ")}`,
            },
          ],
        };
      }
      if (!isThemeUnlocked(meta)) {
        const req =
          meta.unlock === "all"
            ? `all ${CTF_STAGES.length} CTF flags`
            : "a CTF flag";
        return {
          lines: [
            {
              kind: "out",
              text: `theme '${meta.id}' is locked. capture ${req} (run 'ctf') to unlock it.`,
            },
          ],
        };
      }
      applyTheme(meta.id);
      return {
        lines: [{ kind: "out", text: `theme -> ${meta.id}. ${meta.quip}` }],
      };
    }
    case "neofetch":
    case "fastfetch":
      return { lines: buildNeofetch() };
    case "doom":
      ctx.setOverlay("doom");
      return {
        lines: [
          {
            kind: "out",
            text: "booting DOSBox + DOOM Shareware v1.9…",
            tone: "accent",
          },
        ],
      };
    case "env":
      return {
        lines: [
          { kind: "out", text: "USER=aitronz" },
          { kind: "out", text: "SHELL=/usr/bin/fish" },
          { kind: "out", text: `PWD=${DISPLAY[ctx.cwd] ?? ctx.cwd}` },
          { kind: "out", text: `THEME=${getActiveTheme()}` },
          { kind: "out", text: "LANG=en_US.UTF-8" },
          {
            kind: "out",
            text: "AUDIT_TRACE=MFUXI4TPNZ5HW4RQGB2F6MDGL52GQM27ONUDG3DMPU======",
          },
        ],
      };
    case "ctf":
      return { lines: buildCtfStatus() };
    case "flag": {
      const guess = args.join(" ").trim();
      if (!guess) {
        return {
          lines: [{ kind: "out", text: "usage: flag <aitronz{...}>" }],
        };
      }
      const res = await verifyFlag(guess);
      if (!res.ok || !res.stage) {
        return {
          lines: [{ kind: "out", text: "incorrect flag." }],
        };
      }
      if (res.alreadySolved) {
        return {
          lines: [
            {
              kind: "out",
              text: `already captured: ${res.stage.num} · ${res.stage.label} (${res.solvedCount}/${res.total}).`,
              tone: "accent",
            },
          ],
        };
      }
      const out: Line[] = [
        {
          kind: "out",
          text: `captured [${res.stage.num} · ${res.stage.label}] (${res.solvedCount}/${res.total})`,
          tone: "green",
        },
      ];
      if (res.solvedCount === 1) {
        applyTheme("synthwave");
        out.push({
          kind: "out",
          text: "reward unlocked -> theme 'synthwave' activated.",
          tone: "accent",
        });
      }
      if (res.solvedCount >= res.total) {
        applyTheme("redteam");
        document.dispatchEvent(new CustomEvent("ctf:root"));
        out.push(
          {
            kind: "out",
            text: "all flags captured. root access granted (uid=0).",
            tone: "green",
          },
          {
            kind: "out",
            text: "unlocked: theme 'redteam' · sudo commands · ~/secrets/nice-try.txt",
            tone: "accent",
          },
        );
      }
      return { lines: out };
    }
    case "sudo": {
      if (!isAllFlagsSolved()) {
        return { lines: [{ kind: "out", text: "nice try." }] };
      }
      const sub = args.join(" ").trim().toLowerCase();
      if (!sub) {
        return {
          lines: [
            {
              kind: "out",
              text: "root commands: sudo whoami · sudo ctf reset [--confirm] · sudo rm -rf / · sudo reboot",
              tone: "accent",
            },
          ],
        };
      }
      if (sub === "whoami") {
        return {
          lines: [
            {
              kind: "out",
              text: "root (uid=0, gid=0) — full shell access.",
              tone: "green",
            },
          ],
        };
      }
      if (sub === "ctf reset") {
        return {
          lines: [
            {
              kind: "out",
              text: "This clears CTF progress saved in this browser and restores the dark theme.",
              tone: "accent",
            },
            {
              kind: "out",
              text: "Run 'sudo ctf reset --confirm' to continue.",
            },
          ],
        };
      }
      if (sub === "ctf reset --confirm") {
        if (!resetCtfProgress()) {
          return {
            lines: [
              {
                kind: "out",
                text: "could not clear saved CTF progress. Check browser storage permissions.",
              },
            ],
          };
        }
        applyTheme("dark");
        ctx.setCwd("~");
        ctx.setRootUnlocked(false);
        document.dispatchEvent(new CustomEvent("ctf:reset"));
        return {
          lines: [
            {
              kind: "out",
              text: "CTF progress cleared from this browser.",
              tone: "green",
            },
            { kind: "out", text: "theme -> dark. root access revoked." },
          ],
        };
      }
      if (sub.startsWith("rm -rf")) {
        ctx.clearScheduled();
        document.documentElement.classList.add("sudo-meltdown");
        ctx.schedule(() => {
          ctx.pushLines([
            { kind: "out", text: "rm: removing /var/www/aitronz.dev…", tone: "accent" },
          ]);
        }, 550);
        ctx.schedule(() => {
          ctx.pushLines([
            { kind: "out", text: "rm: kernel panic - not syncing: VFS gone", tone: "accent" },
          ]);
        }, 1200);
        ctx.schedule(() => {
          document.documentElement.classList.remove("sudo-meltdown");
          ctx.pushLines([
            {
              kind: "out",
              text: "snapshot restored. nice try — backups exist.",
              tone: "green",
            },
          ]);
        }, 2100);
        return {
          lines: [
            { kind: "out", text: "[sudo] uid=0: executing rm -rf /…", tone: "accent" },
          ],
        };
      }
      if (sub === "reboot") {
        document.documentElement.classList.add("sudo-reboot");
        ctx.schedule(() => window.location.reload(), 450);
        return {
          lines: [
            { kind: "out", text: "Broadcast message from root: rebooting now…", tone: "accent" },
          ],
        };
      }
      return {
        lines: [
          {
            kind: "out",
            text: `[sudo] unknown op '${sub}'. try: sudo whoami · sudo ctf reset [--confirm] · sudo rm -rf / · sudo reboot`,
          },
        ],
      };
    }
    case "hack":
      return {
        lines: [
          { kind: "out", text: "HACKING MAINFRAME…", tone: "green" },
          { kind: "out", text: "bypassing firewall…", tone: "green" },
          {
            kind: "out",
            text: "done. (there is no mainframe.)",
            tone: "green",
          },
        ],
      };
    case "matrix":
      ctx.setOverlay("matrix");
      return {
        lines: [
          {
            kind: "out",
            text: "wake up, neo… (click or press Esc to exit)",
            tone: "green",
          },
        ],
      };
    case "vim":
      return {
        lines: [
          {
            kind: "out",
            text: "you can check out any time you like, but you can never leave. (kidding - Esc works here.)",
          },
        ],
      };
    case "emacs":
      return {
        lines: [
          {
            kind: "out",
            text: "a great OS. shame about the editor. (old joke, still funny.)",
          },
        ],
      };
    case "nano":
      return {
        lines: [{ kind: "out", text: "respect. the simplest editor wins." }],
      };
    case "coffee":
      return {
        lines: [
          {
            kind: "out",
            text: "brewing… just kidding. water only, it's always 1am somewhere.",
          },
        ],
      };
    case "date":
      return {
        lines: [{ kind: "out", text: `${VALENCIA_NOW()} - Valencia.` }],
      };
    case "hello":
    case "hi":
    case "hey":
    case "yo":
      return { lines: [{ kind: "out", text: "hey. 'help' if you're lost." }] };
    case "42":
      return {
        lines: [
          {
            kind: "out",
            text: "correct. (the answer to everything, obviously.)",
          },
        ],
      };
    case "67":
      return { lines: [{ kind: "out", text: "really…" }] };
    case "recursion":
      return { lines: [{ kind: "out", text: "recursion: see 'recursion'." }] };
    case "exit":
    case "quit":
      return {
        lines: [{ kind: "out", text: "back to the surface." }],
        exit: true,
      };
    case "clear":
      return { lines: [], clear: true };
    default:
      return {
        lines: [
          { kind: "out", text: `command not found: ${cmd} - try 'help'.` },
        ],
      };
  }
}

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", text: "you found it. type 'help' - or just poke around." },
  ]);
  const [value, setValue] = useState("");
  const [cwd, setCwd] = useState("~");
  const [overlay, setOverlay] = useState<Overlay>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [rootUnlocked, setRootUnlocked] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearScheduled = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
  }, []);

  useEffect(() => {
    setRootUnlocked(isAllFlagsSolved());
    return () => {
      clearScheduled();
      document.documentElement.classList.remove("sudo-meltdown", "sudo-reboot");
    };
  }, [clearScheduled]);

  useEffect(() => {
    bodyRef.current?.scrollTo({ top: bodyRef.current.scrollHeight });
  }, [lines]);

  const closeOverlay = useCallback(() => {
    setOverlay(null);
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, []);

  const dirName = cwd === "~" ? "~" : (cwd.split("/").pop() ?? "~");
  const prompt = rootUnlocked ? `root:${dirName}` : dirName;

  const pushLines = (more: Line[]) => {
    setLines((prev) => [...prev, ...more].slice(-60));
  };

  const submit = async (e: Event) => {
    e.preventDefault();
    const raw = value;
    setValue("");
    const result = await run(raw, {
      cwd,
      setCwd,
      setOverlay,
      setRootUnlocked,
      pushLines,
      schedule,
      clearScheduled,
    });
    if (isAllFlagsSolved() && !rootUnlocked) setRootUnlocked(true);
    const entry: Line = { kind: "cmd", text: raw, prompt };
    if (result.clear) {
      setLines([]);
    } else {
      setLines((prev) => [...prev, entry, ...result.lines].slice(-60));
    }
    if (result.exit) {
      schedule(
        () => document.dispatchEvent(new CustomEvent("eggterm:close")),
        450,
      );
    }
  };

  return (
    <>
      <div
        class="overflow-hidden rounded-2xl border border-line bg-void/95 shadow-[0_24px_80px_rgba(0,0,0,0.55)] backdrop-blur-md"
        onClick={() => inputRef.current?.focus()}
      >
        <div class="group flex items-center gap-2 border-b border-line px-4 py-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              document.dispatchEvent(new CustomEvent("eggterm:close"));
            }}
            aria-label="Close terminal"
            class="relative grid h-3 w-3 place-items-center rounded-full bg-[#FF5F57] leading-none text-black/70 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent before:absolute before:-inset-2 before:content-['']"
          >
            <span
              aria-hidden="true"
              class="-mt-px text-[9px] font-bold opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
            >
              ×
            </span>
          </button>
          <span class="h-3 w-3 rounded-full bg-[#FEBC2E]" aria-hidden="true" />
          <span class="h-3 w-3 rounded-full bg-[#28C840]" aria-hidden="true" />
          <span class="ml-3 font-mono text-[12px] text-dim">
            {rootUnlocked ? "root@aitronz - fish" : "aitronz - fish"}
          </span>
        </div>
        <div
          ref={bodyRef}
          role="log"
          aria-live="polite"
          aria-label="Terminal output"
          class="h-64 space-y-1.5 overflow-y-auto p-4 font-mono text-[13.5px] leading-relaxed"
        >
          {lines.map((l, i) =>
            l.kind === "cmd" ? (
              <p key={i} class="break-words">
                <span class="text-accent">
                  {l.prompt ?? prompt} {"❯"}{" "}
                </span>
                <span class="text-bone">{l.text}</span>
              </p>
            ) : l.kind === "pre" ? (
              <pre
                key={i}
                class={`overflow-x-auto whitespace-pre font-mono text-[12px] leading-snug ${
                  l.tone === "accent"
                    ? "text-accent"
                    : l.tone === "green"
                      ? "text-[#4ADE80]"
                      : "text-fog"
                }`}
              >
                {l.text}
              </pre>
            ) : (
              <p
                key={i}
                class={`break-words ${
                  l.tone === "green"
                    ? "text-[#4ADE80]"
                    : l.tone === "accent"
                      ? "text-accent"
                      : "text-fog"
                }`}
              >
                {l.text}
              </p>
            ),
          )}
        </div>
        <form
          onSubmit={submit}
          class="flex items-center gap-2 border-t border-line px-4 py-3 transition-colors duration-150 focus-within:border-accent/60"
        >
          <span
            class="shrink-0 font-mono text-[13.5px] text-accent"
            aria-hidden="true"
          >
            {prompt}
            {" ❯ "}
          </span>
          <input
            ref={inputRef}
            value={value}
            onInput={(e) => setValue((e.target as HTMLInputElement).value)}
            aria-label="Terminal input"
            autocomplete="off"
            autocapitalize="off"
            spellcheck={false}
            placeholder="type 'help'…"
            class="w-full bg-transparent font-mono text-[16px] text-bone placeholder:text-dim/70 focus:outline-none sm:text-[13.5px]"
          />
        </form>
      </div>
      {overlay === "matrix" && <MatrixRain onClose={closeOverlay} />}
      {overlay === "doom" && <DoomModal onClose={closeOverlay} />}
    </>
  );
}
