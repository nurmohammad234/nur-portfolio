"use client";
import { useEffect, useRef, useState } from "react";

const RINGS = 32, SIDES = 14;
type Point = [number, number, number];
const { sin, cos, PI, sign, abs } = Math;
const power = (v: number, e: number) => sign(v) * abs(v) ** e;

/** Every shape is the same grid of points, so one can morph into another. */
const shapes: Record<string, (u: number, v: number) => Point> = {
  Torus: (u, v) => [(1 + 0.42 * cos(v)) * cos(u), (1 + 0.42 * cos(v)) * sin(u), 0.42 * sin(v)],
  Sphere: (u, v) => [1.25 * cos(u) * sin(v), 1.25 * sin(u) * sin(v), 1.25 * cos(v)],
  Cube: (u, v) => [power(cos(u), 0.3) * power(sin(v), 0.3), power(sin(u), 0.3) * power(sin(v), 0.3), power(cos(v), 0.3)],
  Twist: (u, v) => {
    const a = v + u * 1.5, w = 0.42 * power(cos(a), 0.4), h = 0.42 * power(sin(a), 0.4);
    return [(1 + w) * cos(u), (1 + w) * sin(u), h];
  },
};
const names = Object.keys(shapes);
const build = (name: string) => Array.from({ length: RINGS }, (_, i) =>
  Array.from({ length: SIDES }, (_, j) => shapes[name]((i / RINGS) * PI * 2, (j / SIDES) * PI * 2)));

/** A mesh drawn like a 3D modeling viewport. Drag to rotate it, or pick another shape. */
export function Wireframe() {
  const ref = useRef<HTMLCanvasElement>(null);
  const show = useRef<(name: string) => void>(() => {});
  const [shape, setShape] = useState(names[0]);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let ax = 0.95, ay = 0.4, vx = 0, vy = 0.004, frame = 0, dragging = false, visible = true, lastX = 0, lastY = 0;

    const mesh = build(names[0]);
    let target = mesh;
    const morph = (amount: number) => mesh.forEach((ring, i) => ring.forEach((p, j) => p.forEach((n, k) => { p[k] = n + (target[i][j][k] - n) * amount; })));
    show.current = (name) => { target = build(name); if (still) { morph(1); draw(); } };

    function draw() {
      const size = canvas.clientWidth, dpr = Math.min(devicePixelRatio, 2);
      if (canvas.width !== Math.round(size * dpr)) canvas.width = canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.strokeStyle = getComputedStyle(canvas).color;
      const [cx, sx, cy, sy] = [Math.cos(ax), Math.sin(ax), Math.cos(ay), Math.sin(ay)];
      const points = mesh.map((ring) => ring.map(([x, y, z]) => {
        const y1 = y * cx - z * sx, z1 = y * sx + z * cx;
        const x2 = x * cy + z1 * sy, z2 = z1 * cy - x * sy;
        const k = (size * 0.3 * 4) / (4 - z2);
        return [size / 2 + x2 * k, size / 2 + y1 * k, z2];
      }));
      const line = (a: number[], b: number[]) => {
        const depth = (a[2] + b[2]) / 2;
        ctx.globalAlpha = 0.12 + 0.75 * Math.max(0, Math.min(1, (depth + 1.3) / 2.6)) ** 2;
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      };
      points.forEach((ring, i) => ring.forEach((p, j) => {
        line(p, points[(i + 1) % RINGS][j]);
        line(p, ring[(j + 1) % SIDES]);
      }));
    }
    function loop() {
      if (target !== mesh) morph(0.09);
      if (!dragging) { ax += vx; ay += vy; vx *= 0.95; vy += (0.004 - vy) * 0.03; }
      draw();
      frame = visible ? requestAnimationFrame(loop) : 0;
    }
    const down = (e: PointerEvent) => { dragging = true; lastX = e.clientX; lastY = e.clientY; canvas.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!dragging) return;
      vy = (e.clientX - lastX) * 0.008; vx = -(e.clientY - lastY) * 0.008;
      ay += vy; ax += vx; lastX = e.clientX; lastY = e.clientY;
      if (still) draw();
    };
    const up = () => { dragging = false; };

    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    const onScreen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !still && !frame) frame = requestAnimationFrame(loop);
    });
    onScreen.observe(canvas);
    const redraw = new MutationObserver(draw);
    redraw.observe(document.documentElement, { attributeFilter: ["class"] });
    addEventListener("resize", draw);
    draw();

    return () => {
      cancelAnimationFrame(frame); onScreen.disconnect(); redraw.disconnect();
      removeEventListener("resize", draw);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
    };
  }, []);

  return (
    <div>
      <canvas ref={ref} aria-hidden="true" className="aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing" />
      <div role="group" aria-label="Choose a 3D shape" className="flex flex-wrap justify-center gap-2">
        {names.map((name) => (
          <button key={name} type="button" aria-pressed={shape === name} onClick={() => { setShape(name); show.current(name); }}
            className="min-h-11 border border-line px-3 text-sm hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper">{name}</button>
        ))}
      </div>
    </div>
  );
}
