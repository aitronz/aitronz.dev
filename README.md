# aitronz.dev

My site and portfolio. I'm Aitor, a Computer Engineering student at UPV ETSINF in Valencia. I've been teaching myself to code since 2022.

## Development

- `pnpm dev`: start the site at `http://localhost:4321`
- `pnpm build`: build the static site into `dist/`
- `pnpm preview`: preview the build locally
- `pnpm check`: run Astro's checks
- `pnpm og`: regenerate the social preview image
- `pnpm icons`: regenerate the touch icon from the avatar
- `pnpm assets`: regenerate both images
- `pnpm data:refresh`: update `src/data/live.json`

The site uses Astro 7, Tailwind CSS 4, and strict TypeScript. Content lives in `src/content/`; site details are in `src/lib/site.ts`. Push to `main` to deploy through GitHub Pages.

Use `.env.example` as the template for local environment variables. The site still builds without live-data credentials, using the snapshot in `src/data/live.json` or static fallbacks.

## Live data

GitHub profile and repository stats load in the browser. The contribution graph is generated at build time and refreshed on pushes and the weekly Monday build; it needs a GitHub token.

Now-playing data comes from Last.fm through a Cloudflare Worker. The site fetches it during the build and polls the Worker every 15 seconds in the browser; the Worker caches responses for 10 seconds. If the endpoint isn't configured or reachable, the card shows its static placeholder.

To set up the Worker:

1. From `workers/`, run `pnpm dlx wrangler login`, then add your Last.fm API key with `pnpm dlx wrangler secret put LASTFM_API_KEY` and deploy with `pnpm dlx wrangler deploy`. Keep the key in Worker secrets, not in the repository.
2. Add the deployed Worker URL as the `NP_ENDPOINT` repository variable.

Until `NP_ENDPOINT` is set, the card stays on its static placeholder and the browser poller isn't included.
