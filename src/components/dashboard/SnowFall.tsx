"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation";

const subscribe = () => () => {};

const SPAWN_MS = 5000; // flakes keep appearing for this long, then the rest finish falling
const MAX_FLAKES = 140;

interface Flake {
  x: number;
  y: number;
  r: number;
  vy: number;
  drift: number;
  phase: number;
  alpha: number;
}

/**
 * A short snowfall every time a dashboard page is opened (initial load and
 * every route change). Canvas overlay, ignores the mouse, skipped when the
 * user prefers reduced motion.
 */
export function SnowFall() {
  const pathname = usePathname();
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  // false during SSR and hydration: document.body is only available afterwards
  const isClient = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const flakes: Flake[] = [];
    const start = performance.now();
    let last = start;
    let raf = 0;

    const spawn = () => {
      const r = 1.5 + Math.random() * 3;
      flakes.push({
        x: Math.random() * window.innerWidth,
        y: -10,
        r,
        vy: 40 + r * 18 + Math.random() * 40, // bigger flakes fall faster (px/s)
        drift: 15 + Math.random() * 25,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.4,
      });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const elapsed = now - start;

      if (elapsed < SPAWN_MS && flakes.length < MAX_FLAKES) {
        // ease the density in and out
        const k = Math.sin((elapsed / SPAWN_MS) * Math.PI);
        if (Math.random() < 0.35 + k * 0.65) spawn();
      }

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.shadowColor = "rgba(90, 120, 170, 0.55)"; // keeps flakes visible on light backgrounds
      ctx.shadowBlur = 3;
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += Math.sin(now / 700 + f.phase) * f.drift * dt;
        if (f.y > window.innerHeight + 10) {
          flakes.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = f.alpha;
        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (elapsed < SPAWN_MS || flakes.length > 0) {
        raf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [pathname, isClient]); // restarts on every page change

  if (!isClient) return null;

  // Portal to <body>: the page wrapper's animation leaves a transform behind,
  // which would anchor a fixed canvas to the content area and overflow it.
  return createPortal(
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
    />,
    document.body,
  );
}
