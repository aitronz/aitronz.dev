import { useEffect } from "preact/hooks";

interface Props {
  onClose: () => void;
}

const DOOM_SRCDOC = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="stylesheet" href="https://v8.js-dos.com/latest/js-dos.css" />
    <script src="https://v8.js-dos.com/latest/js-dos.js"><\/script>
    <style>
      html, body, #dos {
        width: 100%;
        height: 100%;
        margin: 0;
        padding: 0;
        overflow: hidden;
        background: #000;
        color: #b7aea1;
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      }
      #status {
        position: absolute;
        inset: 0;
        display: grid;
        place-items: center;
        text-align: center;
        padding: 1.5rem;
        font-size: 13px;
        line-height: 1.6;
        pointer-events: none;
      }
    </style>
  </head>
  <body>
    <div id="status">Booting DOSBox + DOOM Shareware v1.9…</div>
    <div id="dos"></div>
    <script>
      (function () {
        var status = document.getElementById("status");
        var root = document.getElementById("dos");
        if (typeof window.Dos !== "function") {
          status.textContent = "Could not load js-dos from v8.js-dos.com. Check your connection or content blocker.";
          return;
        }
        try {
          window.Dos(root, {
            url: "https://v8.js-dos.com/bundles/doom.jsdos",
            autoStart: true,
            theme: "dark",
            onEvent: function (event) {
              if (event === "ci-ready" && status) {
                status.remove();
              }
            }
          });
        } catch (err) {
          status.textContent = "Failed to start DOOM: " + (err && err.message ? err.message : String(err));
        }
      })();
    <\/script>
  </body>
</html>`;

export default function DoomModal({ onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && e.shiftKey) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      data-egg-overlay="doom"
      role="dialog"
      aria-modal="true"
      aria-label="Playable DOOM"
      onClick={(e) => e.stopPropagation()}
      class="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-6"
    >
      <div class="flex h-[min(86vh,720px)] w-[min(96vw,960px)] flex-col overflow-hidden rounded-2xl border border-line bg-void shadow-[0_24px_80px_rgba(0,0,0,0.75)]">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel px-4 py-2.5">
          <div class="flex items-center gap-2.5">
            <span class="h-2.5 w-2.5 rounded-full bg-accent" aria-hidden="true" />
            <span class="font-mono text-[12.5px] font-medium text-bone">
              DOOM (1993) · Shareware
            </span>
          </div>
          <div class="flex items-center gap-3">
            <span class="hidden font-mono text-[11px] text-dim md:inline">
              Arrows move · Ctrl fire · Space use · Shift+Esc quit
            </span>
            <button
              type="button"
              onClick={onClose}
              class="rounded-lg border border-line bg-raised px-2.5 py-1 font-mono text-[11.5px] text-fog transition-colors duration-150 hover:border-accent hover:text-bone focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Quit ×
            </button>
          </div>
        </div>
        <div class="relative flex-1 bg-black">
          <iframe
            title="DOOM Shareware in js-dos"
            srcDoc={DOOM_SRCDOC}
            sandbox="allow-scripts allow-same-origin allow-pointer-lock"
            allow="autoplay; fullscreen"
            referrerPolicy="no-referrer"
            class="h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
