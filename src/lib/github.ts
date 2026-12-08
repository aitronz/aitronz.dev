import { readSnapshot, type ContributionsSnapshot } from "./live-data.ts";
import { site } from "./site.ts";

export interface GitHubStats {
  repos: string;
  stars: string;
  followers: string;
  live: boolean;
}

export interface RepoStats {
  stars: string;
  forks: string;
  live: boolean;
}

const USER_FALLBACK: GitHubStats = {
  repos: "20+",
  stars: "100+",
  followers: "-",
  live: false,
};

const REPO_FALLBACK: RepoStats = { stars: "-", forks: "-", live: false };

let userCache: { at: number; value: GitHubStats } | null = null;
const repoCache = new Map<string, { at: number; value: RepoStats }>();

const TOKEN = process.env.GITHUB_TOKEN;

const HEADERS: Record<string, string> = {
  "User-Agent": new URL(site.url).hostname,
  Accept: "application/vnd.github+json",
  ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
};

function fmt(n: number): string {
  if (!Number.isFinite(n)) return "-";
  return n >= 1000
    ? `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`
    : String(n);
}

export async function getGitHubStats(
  user = site.githubUser,
): Promise<GitHubStats> {
  if (userCache && Date.now() - userCache.at < 10 * 60 * 1000) {
    return userCache.value;
  }
  if (!TOKEN) return readSnapshot()?.github ?? USER_FALLBACK;
  try {
    const profileRes = await fetch(`https://api.github.com/users/${user}`, {
      headers: HEADERS,
    });
    if (!profileRes.ok) throw new Error(`GitHub user: ${profileRes.status}`);
    const profile = await profileRes.json();
    let stars = 0;
    for (let page = 1; ; page += 1) {
      const res = await fetch(
        `https://api.github.com/users/${user}/repos?per_page=100&page=${page}`,
        { headers: HEADERS },
      );
      if (!res.ok) throw new Error(`GitHub repos: ${res.status}`);
      const batch = (await res.json()) as Array<{
        stargazers_count?: number;
      }>;
      stars += batch.reduce(
        (sum, repo) => sum + (repo.stargazers_count ?? 0),
        0,
      );
      if (batch.length < 100) break;
    }
    const value: GitHubStats = {
      repos: fmt(profile.public_repos),
      stars: fmt(stars),
      followers: fmt(profile.followers),
      live: true,
    };
    userCache = { at: Date.now(), value };
    return value;
  } catch {
    return readSnapshot()?.github ?? USER_FALLBACK;
  }
}

export async function getRepoStats(
  owner: string,
  repo: string,
): Promise<RepoStats> {
  const key = `${owner}/${repo}`;
  const hit = repoCache.get(key);
  if (hit && Date.now() - hit.at < 10 * 60 * 1000) return hit.value;
  if (!TOKEN) return readSnapshot()?.repos?.[key] ?? REPO_FALLBACK;
  try {
    const res = await fetch(`https://api.github.com/repos/${key}`, {
      headers: HEADERS,
    });
    if (!res.ok) throw new Error(`GitHub repo: ${res.status}`);
    const data = await res.json();
    const value: RepoStats = {
      stars: fmt(data.stargazers_count),
      forks: fmt(data.forks_count),
      live: true,
    };
    repoCache.set(key, { at: Date.now(), value });
    return value;
  } catch {
    return readSnapshot()?.repos?.[key] ?? REPO_FALLBACK;
  }
}

export function githubPath(url?: string): string | null {
  try {
    const parsed = new URL(url ?? "");
    if (parsed.hostname !== "github.com") return null;
    const [owner, repo] = parsed.pathname.split("/").filter(Boolean);
    return owner && repo ? `${owner}/${repo}` : null;
  } catch {
    return null;
  }
}

export interface StatItem {
  value: string;
  label: string;
}

/** Overrides stars/forks stats with live API values; frontmatter stays the fallback. */
export async function withLiveStats(
  stats: StatItem[] | undefined,
  repoUrl?: string,
): Promise<StatItem[]> {
  if (!stats) return [];
  const path = githubPath(repoUrl);
  if (!path) return stats;
  const [owner, repo] = path.split("/");
  const live = await getRepoStats(owner, repo);
  if (!live.live) return stats;
  return stats.map((s) =>
    s.label === "stars"
      ? { ...s, value: live.stars }
      : s.label === "forks"
        ? { ...s, value: live.forks }
        : s,
  );
}

// Last 16 weekly counts. GraphQL needs a token; without one, snapshot only.
export async function getContributions(
  user = site.githubUser,
): Promise<ContributionsSnapshot | null> {
  if (TOKEN) {
    try {
      const res = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...HEADERS, "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `query($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  weeks { contributionDays { contributionCount } }
                }
              }
            }
          }`,
          variables: { login: user },
        }),
      });
      if (!res.ok) throw new Error(`GitHub graphql: ${res.status}`);
      const data = await res.json();
      const weeks = (
        (data?.data?.user?.contributionsCollection?.contributionCalendar
          ?.weeks ?? []) as Array<{
          contributionDays?: Array<{ contributionCount?: number }>;
        }>
      )
        .map((w) =>
          (w.contributionDays ?? []).reduce(
            (sum, d) => sum + (d.contributionCount ?? 0),
            0,
          ),
        )
        .slice(-16);
      if (weeks.length > 0) {
        const total = weeks.reduce((a, b) => a + b, 0);
        return { weeks, total, fetchedAt: new Date().toISOString() };
      }
    } catch {
      // to snapshot
    }
  }
  const snap = readSnapshot()?.contributions;
  return snap && snap.weeks.length > 0 ? snap : null;
}
