interface Env {
  LASTFM_API_KEY: string;
  LASTFM_USER?: string;
}

interface Ctx {
  waitUntil(promise: Promise<unknown>): void;
}

const ALLOWED_ORIGINS = new Set([
  "https://aitronz.dev",
  "https://www.aitronz.dev",
  "http://localhost:4321",
]);

const ART_HOSTS = new Set([
  "lastfm-img.freetls.fastly.net",
  "lastfm.freetls.fastly.net",
]);
const LASTFM_HOSTS = new Set(["last.fm", "www.last.fm"]);
const MAX_ART_BYTES = 5 * 1024 * 1024;
const USER_AGENT = "aitronz.dev";

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    ...(origin && ALLOWED_ORIGINS.has(origin)
      ? { "Access-Control-Allow-Origin": origin }
      : {}),
    "Access-Control-Allow-Methods": "GET",
    "X-Content-Type-Options": "nosniff",
    Vary: "Origin",
  };
}

function jsonHeaders(origin: string | null): Record<string, string> {
  return {
    ...corsHeaders(origin),
    "Content-Type": "application/json; charset=utf-8",
  };
}

function textResponse(
  body: string,
  status: number,
  origin: string | null,
): Response {
  return new Response(body, {
    status,
    headers: {
      ...corsHeaders(origin),
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

function isArtUrl(url: URL): boolean {
  return (
    url.protocol === "https:" &&
    ART_HOSTS.has(url.hostname) &&
    !url.username &&
    !url.password &&
    !url.port
  );
}

function pickArt(images: unknown): string {
  if (!Array.isArray(images)) return "";
  const image = images.find(
    (item) =>
      item &&
      typeof item === "object" &&
      item.size === "extralarge" &&
      typeof item["#text"] === "string" &&
      item["#text"],
  );
  if (image) return image["#text"];
  return (
    [...images]
      .reverse()
      .find(
        (item) =>
          item &&
          typeof item === "object" &&
          typeof item["#text"] === "string" &&
          item["#text"],
      )?.["#text"] ?? ""
  );
}

function artUrl(self: URL, src: string): string {
  return src ? `${self.origin}/art?src=${encodeURIComponent(src)}` : "";
}

function trackUrl(value: unknown): string {
  if (typeof value !== "string") return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      LASTFM_HOSTS.has(url.hostname)
      ? url.href
      : "";
  } catch {
    return "";
  }
}

async function fetchArt(url: URL): Promise<Response> {
  for (let redirects = 0; redirects <= 3; redirects += 1) {
    const response = await fetch(url, {
      headers: { "User-Agent": USER_AGENT },
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
    if (![301, 302, 303, 307, 308].includes(response.status)) return response;

    const location = response.headers.get("Location");
    await response.body?.cancel();
    if (!location || redirects === 3) throw new Error("invalid art redirect");

    const next = new URL(location, url);
    if (!isArtUrl(next)) throw new Error("art redirect host rejected");
    url = next;
  }
  throw new Error("too many art redirects");
}

async function readLimitedBody(
  response: Response,
  maxBytes: number,
): Promise<ArrayBuffer> {
  const reader = response.body?.getReader();
  if (!reader) return new ArrayBuffer(0);

  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw new Error("art response too large");
    }
    chunks.push(value);
  }

  const body = new ArrayBuffer(size);
  const bytes = new Uint8Array(body);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return body;
}

async function serveArt(
  request: Request,
  edge: Cache,
  ctx: Ctx,
  origin: string | null,
): Promise<Response> {
  let src: URL;
  try {
    const value = new URL(request.url).searchParams.get("src") ?? "";
    src = new URL(value);
  } catch {
    return textResponse("Bad Request", 400, origin);
  }
  if (!isArtUrl(src)) return textResponse("Forbidden", 403, origin);

  const key = new Request(request.url);
  const hit = await edge.match(key);
  if (hit) {
    const cached = new Response(hit.body, hit);
    for (const [name, value] of Object.entries(corsHeaders(origin))) {
      cached.headers.set(name, value);
    }
    return cached;
  }

  try {
    const upstream = await fetchArt(src);
    if (!upstream.ok) {
      await upstream.body?.cancel();
      throw new Error(`art upstream ${upstream.status}`);
    }

    const contentType = upstream.headers
      .get("Content-Type")
      ?.split(";", 1)[0]
      .trim()
      .toLowerCase();
    if (
      !contentType ||
      !/^image\/(jpeg|png|webp|gif|avif)$/.test(contentType)
    ) {
      await upstream.body?.cancel();
      throw new Error("unsupported art content type");
    }

    const length = Number(upstream.headers.get("Content-Length"));
    if (Number.isFinite(length) && length > MAX_ART_BYTES) {
      await upstream.body?.cancel();
      throw new Error("art response too large");
    }

    const body = await readLimitedBody(upstream, MAX_ART_BYTES);
    if (!body.byteLength) throw new Error("empty art response");

    const response = new Response(body, {
      headers: {
        ...corsHeaders(origin),
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
    ctx.waitUntil(edge.put(key, response.clone()));
    return response;
  } catch {
    return textResponse("Bad Gateway", 502, origin);
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const self = new URL(request.url);
    if (self.pathname !== "/" && self.pathname !== "/art") {
      return textResponse("Not Found", 404, request.headers.get("Origin"));
    }

    const origin = request.headers.get("Origin");
    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin),
      });
    }
    if (request.method !== "GET") {
      return new Response("Method Not Allowed", {
        status: 405,
        headers: { ...corsHeaders(origin), Allow: "GET, OPTIONS" },
      });
    }

    const edge = (caches as unknown as { default: Cache }).default;
    if (self.pathname === "/art") {
      return serveArt(request, edge, ctx, origin);
    }

    const key = new Request("https://np.internal/now-playing");
    const hit = await edge.match(key);
    if (hit) {
      const cached = new Response(hit.body, hit);
      for (const [name, value] of Object.entries(jsonHeaders(origin))) {
        cached.headers.set(name, value);
      }
      return cached;
    }

    try {
      const params = new URLSearchParams({
        method: "user.getrecenttracks",
        user: env.LASTFM_USER ?? "aitronz",
        api_key: env.LASTFM_API_KEY,
        format: "json",
        limit: "1",
      });
      const upstream = await fetch(
        `https://ws.audioscrobbler.com/2.0/?${params}`,
        {
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!upstream.ok) throw new Error(`Last.fm upstream ${upstream.status}`);

      const data = (await upstream.json()) as {
        recenttracks?: {
          track?: Array<{
            name?: unknown;
            artist?: { "#text"?: unknown };
            url?: unknown;
            image?: unknown;
            "@attr"?: { nowplaying?: unknown };
            date?: { uts?: unknown };
          }>;
        };
      };
      const track = data.recenttracks?.track?.[0];
      if (!track || typeof track.name !== "string" || !track.name) {
        throw new Error("Last.fm returned no track");
      }

      const playedAt = Number(track.date?.uts);
      const response = new Response(
        JSON.stringify({
          artist:
            typeof track.artist?.["#text"] === "string"
              ? track.artist["#text"]
              : "",
          track: track.name,
          url: trackUrl(track.url),
          image: artUrl(self, pickArt(track.image)),
          nowPlaying: track["@attr"]?.nowplaying === "true",
          playedAt: Number.isFinite(playedAt) && playedAt > 0 ? playedAt : null,
        }),
        {
          headers: {
            ...jsonHeaders(origin),
            "Cache-Control": "public, max-age=10",
          },
        },
      );
      ctx.waitUntil(edge.put(key, response.clone()));
      return response;
    } catch {
      return new Response(JSON.stringify({ error: "unavailable" }), {
        status: 502,
        headers: jsonHeaders(origin),
      });
    }
  },
};
