/* Refresh src/data/live.json with current GitHub stats and contributions. */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { getGitHubStats, getRepoStats, getContributions, githubPath } from "../src/lib/github.ts";
import type { LiveSnapshot } from "../src/lib/live-data.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "src", "data", "live.json");

function contentRepos(): string[] {
  try {
    const dir = join(ROOT, "src", "content", "projects");
    const found = new Set<string>();
    for (const f of readdirSync(dir)) {
      if (!f.endsWith(".md")) continue;
      const m = readFileSync(join(dir, f), "utf8").match(
        /^repo:\s*["']?(.+?)["']?\s*$/m,
      );
      const path = m && githubPath(m[1]);
      if (path) found.add(path);
    }
    return [...found];
  } catch {
    return [];
  }
}

const now = new Date().toISOString();
const snapshot: LiveSnapshot = { fetchedAt: now };

try {
  const gh = await getGitHubStats();
  if (gh.live) {
    snapshot.github = { ...gh, fetchedAt: now };
    console.log(`github: ${gh.repos} repos, ${gh.stars} stars, ${gh.followers} followers`);
  } else {
    console.log("github: unreachable, skipped");
  }

  for (const repo of contentRepos()) {
    const [owner, name] = repo.split("/");
    const stats = await getRepoStats(owner, name);
    if (!stats.live) {
      console.log(`${repo}: unreachable, skipped`);
      continue;
    }
    snapshot.repos = {
      ...snapshot.repos,
      [repo]: { ...stats, fetchedAt: now },
    };
    console.log(`${repo}: ${stats.stars} stars, ${stats.forks} forks`);
  }

  const contrib = await getContributions();
  if (contrib) {
    snapshot.contributions = contrib;
    console.log(`contributions: ${contrib.total} in last ${contrib.weeks.length} weeks`);
  } else {
    console.log("contributions: no token or unreachable, skipped");
  }
} catch (err) {
  console.log(`live-data refresh hit an error, keeping fallbacks: ${err}`);
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(snapshot, null, 2) + "\n");
console.log(`snapshot written to src/data/live.json`);
