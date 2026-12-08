import { readFileSync } from "node:fs";

export interface GithubSnapshot {
  repos: string;
  stars: string;
  followers: string;
  live: boolean;
  fetchedAt: string;
}

export interface RepoSnapshot {
  stars: string;
  forks: string;
  live: boolean;
  fetchedAt: string;
}

export interface ContributionsSnapshot {
  total: number;
  /** 16 weekly counts, oldest first. */
  weeks: number[];
  fetchedAt: string;
}

export interface LiveSnapshot {
  fetchedAt: string;
  github?: GithubSnapshot;
  repos?: Record<string, RepoSnapshot>;
  contributions?: ContributionsSnapshot;
}

let cache: LiveSnapshot | null | undefined;

export function readSnapshot(): LiveSnapshot | null {
  if (cache !== undefined) return cache;
  try {
    const raw = readFileSync("src/data/live.json", "utf8");
    const parsed = JSON.parse(raw) as LiveSnapshot;
    cache = parsed && typeof parsed === "object" ? parsed : null;
  } catch {
    cache = null;
  }
  return cache;
}
