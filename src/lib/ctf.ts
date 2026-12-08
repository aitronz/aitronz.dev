export interface CtfStage {
  id: "recon" | "web" | "crypto" | "shell" | "rev" | "vm";
  num: string;
  label: string;
  hash: string;
}

export const CTF_STAGES: CtfStage[] = [
  {
    id: "recon",
    num: "01",
    label: "recon",
    hash: "8791ab537fb30b6181894064f00c4469352e8dee91757f9eb5a054feb572b0e8",
  },
  {
    id: "web",
    num: "02",
    label: "web",
    hash: "d829abd649ae56a0a803a94c57dd8aa6efb263623be550202536bc5271622d1b",
  },
  {
    id: "crypto",
    num: "03",
    label: "crypto",
    hash: "d59d94cb651057d3b734ec0b129820a66a81dce0c2a8952aeff2a123dd16368b",
  },
  {
    id: "shell",
    num: "04",
    label: "shell",
    hash: "3013e03b39588fa14e10d6393be18cca768716614c389afe732bdcbf609f7395",
  },
  {
    id: "rev",
    num: "05",
    label: "rev",
    hash: "5b4e91c8b9b51c8125a824043b401e49d055b6415fb8669c62bcbc2dc509bb55",
  },
  {
    id: "vm",
    num: "06",
    label: "vm",
    hash: "374f899d12408f349e7f9061c7462acbd79e9a2b2d22aa85a0a3fa35ee3f587e",
  },
];

const STORAGE_KEY = "aitronz-ctf-flags";

export function getSolvedStageIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = new Set(CTF_STAGES.map((s) => s.id));
    return parsed.filter((id): id is string => typeof id === "string" && valid.has(id as CtfStage["id"]));
  } catch {
    return [];
  }
}

export function isAnyFlagSolved(): boolean {
  return getSolvedStageIds().length > 0;
}

export function isAllFlagsSolved(): boolean {
  return getSolvedStageIds().length >= CTF_STAGES.length;
}

export function resetCtfProgress(): boolean {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}

async function sha256Hex(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface VerifyResult {
  ok: boolean;
  stage?: CtfStage;
  alreadySolved?: boolean;
  solvedCount: number;
  total: number;
}

export async function verifyFlag(input: string): Promise<VerifyResult> {
  const clean = input.trim();
  const solved = getSolvedStageIds();
  const total = CTF_STAGES.length;

  if (!clean || typeof crypto === "undefined" || !crypto.subtle) {
    return { ok: false, solvedCount: solved.length, total };
  }

  const hash = await sha256Hex(clean);
  const match = CTF_STAGES.find((s) => s.hash === hash);
  if (!match) {
    return { ok: false, solvedCount: solved.length, total };
  }

  if (solved.includes(match.id)) {
    return { ok: true, stage: match, alreadySolved: true, solvedCount: solved.length, total };
  }

  const next = [...solved, match.id];
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {}

  return { ok: true, stage: match, alreadySolved: false, solvedCount: next.length, total };
}
