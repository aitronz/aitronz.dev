import { site } from "./site.ts";

export interface NowPlaying {
  live: boolean;
  track: string;
  artist: string;
  url: string;
  image: string;
  nowPlaying: boolean;
  playedAt: number | null;
}

function endpoint(): URL | null {
  try {
    const url = new URL(process.env.PUBLIC_NP_ENDPOINT ?? "");
    return url.protocol === "https:" && !url.username && !url.password
      ? url
      : null;
  } catch {
    return null;
  }
}

function lastFmUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      ["last.fm", "www.last.fm"].includes(url.hostname)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

function artworkUrl(value: unknown, endpoint: URL): string {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      url.origin === endpoint.origin &&
      url.pathname === "/art"
      ? url.href
      : "";
  } catch {
    return "";
  }
}

export function fallbackNowPlaying(): NowPlaying {
  return {
    live: false,
    track: site.now.listening,
    artist: "",
    url: "",
    image: "",
    nowPlaying: false,
    playedAt: null,
  };
}

export async function getNowPlaying(): Promise<NowPlaying> {
  const url = endpoint();
  if (url) {
    try {
      const res = await fetch(url, {
        headers: { "User-Agent": new URL(site.url).hostname },
        signal: AbortSignal.timeout(8000),
      });
      if (!res.ok) throw new Error(`now-playing proxy: ${res.status}`);

      const payload: unknown = await res.json();
      if (payload && typeof payload === "object") {
        const track = payload as Record<string, unknown>;
        if (typeof track.track === "string" && track.track.trim()) {
          return {
            live: true,
            track: track.track,
            artist: typeof track.artist === "string" ? track.artist : "",
            url: lastFmUrl(track.url),
            image: artworkUrl(track.image, url),
            nowPlaying: track.nowPlaying === true,
            playedAt:
              typeof track.playedAt === "number" &&
              Number.isFinite(track.playedAt)
                ? track.playedAt
                : null,
          };
        }
      }
    } catch {}
  }
  return fallbackNowPlaying();
}

export function playedAgo(uts: number, now = Date.now()): string {
  const mins = Math.max(0, Math.round((now - uts * 1000) / 60000));
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
