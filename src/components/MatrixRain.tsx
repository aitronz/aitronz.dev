import { useEffect, useRef } from "preact/hooks";

interface Props {
  onClose: () => void;
}

const CHARS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEF";

export default function MatrixRain({ onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "q" || e.key === "Q") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);

    const canvas = canvasRef.current;
    if (!canvas) {
      return () => window.removeEventListener("keydown", onKey, true);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return () => window.removeEventListener("keydown", onKey, true);
    }

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fontSize = 16;
    let width = 0;
    let height = 0;
    let drops: number[] = [];

    const drawStatic = () => {
      ctx.font = `${fontSize}px "Space Mono", ui-monospace, monospace`;
      const cols = Math.ceil(width / fontSize);
      const rows = Math.ceil(height / fontSize);
      for (let i = 0; i < cols; i++) {
        const len = Math.floor(Math.random() * rows);
        for (let r = 0; r < len; r++) {
          const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
          ctx.fillStyle = r === len - 1 ? "#dcfce7" : "rgba(34, 197, 94, 0.55)";
          ctx.fillText(ch, i * fontSize, (r + 1) * fontSize);
        }
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cols = Math.ceil(width / fontSize);
      drops = Array.from({ length: cols }, () =>
        Math.floor(Math.random() * -(height / fontSize)),
      );
      ctx.fillStyle = "#040804";
      ctx.fillRect(0, 0, width, height);
      if (reduced) drawStatic();
    };

    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = 0;

    const drawFrame = (ts: number) => {
      if (ts - last >= 45) {
        last = ts;
        ctx.fillStyle = "rgba(4, 8, 4, 0.08)";
        ctx.fillRect(0, 0, width, height);
        ctx.font = `${fontSize}px "Space Mono", ui-monospace, monospace`;

        for (let i = 0; i < drops.length; i++) {
          const ch = CHARS[Math.floor(Math.random() * CHARS.length)];
          const x = i * fontSize;
          const y = drops[i] * fontSize;
          ctx.fillStyle = Math.random() > 0.94 ? "#dcfce7" : "#22c55e";
          if (y > 0) ctx.fillText(ch, x, y);
          if (y > height && Math.random() > 0.975) {
            drops[i] = 0;
          }
          drops[i]++;
        }
      }
      raf = requestAnimationFrame(drawFrame);
    };

    if (!reduced) {
      raf = requestAnimationFrame(drawFrame);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [onClose]);

  return (
    <div
      data-egg-overlay="matrix"
      role="dialog"
      aria-modal="true"
      aria-label="Matrix rain overlay"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
      class="fixed inset-0 z-[100] cursor-pointer bg-[#040804]"
    >
      <canvas ref={canvasRef} class="block h-full w-full" />
      <div class="pointer-events-none fixed inset-x-0 bottom-6 flex justify-center px-4">
        <span class="rounded-full border border-[#22c55e]/40 bg-black/80 px-4 py-1.5 font-mono text-[12px] text-[#86efac] backdrop-blur">
          wake up, neo · click or press Esc to exit
        </span>
      </div>
    </div>
  );
}
