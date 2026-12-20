"use client";

import { useEffect, useRef } from "react";
import {
  createGlow,
  drawEnergy,
  energyLayout,
  energyLight,
} from "./scorchEnergyField";

interface ScorchEnergyProps {
  className?: string;
  /** Keep the surface viewport-sized on long scroll-driven scenes. */
  sticky?: boolean;
}

export default function ScorchEnergy({
  className = "",
  sticky = false,
}: ScorchEnergyProps) {
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = surface.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const gold = createGlow("gold");
    const violet = createGlow("violet");
    if (!gold || !violet) return;
    const sprites = { gold, violet };
    const lights: ReturnType<typeof energyLight>[] = [];
    let width = 0;
    let height = 0;
    let unit = 1;
    let visible = false;
    let frame = 0;
    let last = 0;
    let elapsed = 0;

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (last && now - last < 32) return;
      if (last) elapsed += Math.min(now - last, 100) / 1000;
      last = now;
      drawEnergy(ctx, sprites, lights, elapsed, width, height, unit);
    };

    const sync = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (!visible || reduced.matches || document.hidden) {
        // The landing page has several full-screen scenes. Release the bitmap
        // for hidden ones while keeping their positions for a smooth return.
        if (canvas.width) canvas.width = 0;
        return;
      }
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const layout = energyLayout(width, height, window.devicePixelRatio);
      unit = layout.unit;
      while (lights.length < layout.count)
        lights.push(energyLight(lights.length));
      lights.length = layout.count;
      canvas.width = Math.round(width * layout.scale);
      canvas.height = Math.round(height * layout.scale);
      ctx.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
      frame = requestAnimationFrame(tick);
    };

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const resize = new ResizeObserver(sync);
    visibility.observe(canvas);
    resize.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 motion-reduce:hidden ${className}`}
    >
      <canvas
        ref={surface}
        className={
          sticky
            ? "sticky top-0 block h-dvh max-h-full w-full"
            : "block h-full w-full"
        }
      />
    </div>
  );
}
