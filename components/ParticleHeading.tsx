"use client";

import { useEffect, useRef } from "react";

const title = "LET’S BUILD.";
const symbols = "#%&@01X+=*/{}";
type Phase = "ready" | "float" | "fall" | "return";
type Particle = {
  tx: number;
  ty: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  seed: number;
  glyph: number;
};

export default function ParticleHeading() {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const heading = ref.current!;
    const stage = heading.closest<HTMLElement>(".contactStage")!;
    const button = heading.querySelector("button")!;
    const hint = heading.querySelector<HTMLElement>(".asciiHint")!;
    const canvas = heading.querySelector("canvas")!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const atlas = document.createElement("canvas");
    let particles: Particle[] = [],
      phase: Phase = "ready";
    let width = 1,
      height = 1,
      cell = 1,
      sprite = 1,
      ratio = 1;
    let frame = 0,
      last = 0,
      time = 0,
      elapsed = 0,
      visible = false,
      disposed = false;
    const radius = 128;
    let cursor: { x: number; y: number } | null = null;
    let springActive = false;
    function state(next: Phase) {
      if (next !== "ready") springActive = false;
      if (next === "fall") cursor = null;
      phase = next;
      elapsed = 0;
      heading.dataset.phase = next;
      button.setAttribute(
        "aria-label",
        title +
          (next === "ready"
            ? " Scatter characters"
            : next === "float"
              ? " Drop and reassemble characters"
              : " Reassembling"),
      );
      button.setAttribute(
        "aria-disabled",
        String(next === "fall" || next === "return"),
      );
    }
    // Sample the ink of each line, then cache small glyphs at device resolution.
    function layout() {
      const oldWidth = width,
        oldHeight = height;
      width = stage.clientWidth;
      height = stage.clientHeight;
      if (!width || !height) return;
      ratio = Math.min(2, devicePixelRatio);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const w = button.offsetWidth,
        h = button.offsetHeight;
      const mask = document.createElement("canvas");
      mask.width = w;
      mask.height = h;
      const ink = mask.getContext("2d")!;
      const lines = width <= 640 ? title.split(" ") : [title];
      const row = h / lines.length;
      ink.fillStyle = "white";
      ink.letterSpacing = "3px";
      ink.font = '900 100px "Bodoni Moda Variable",serif';
      const size = Math.min(
        row * 1.12,
        (w * 98) /
          Math.max(...lines.map((line) => ink.measureText(line).width)),
      );
      ink.font = "900 " + size + 'px "Bodoni Moda Variable",serif';
      // Widen the hairlines just enough to survive the sampling grid.
      cell = Math.max(3.4, Math.min(10, size / 21));
      ink.letterSpacing = size * 0.03 + "px";
      ink.lineWidth = cell * 0.98;
      ink.lineJoin = "round";
      lines.forEach((line, i) => {
        const m = ink.measureText(line);
        const x = (w - m.actualBoundingBoxRight + m.actualBoundingBoxLeft) / 2;
        const y =
          row * (i + 0.5) +
          (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
        ink.strokeText(line, x, y);
        ink.fillText(line, x, y);
      });
      const pixels = ink.getImageData(0, 0, w, h).data;

      const targets = [];
      for (let y = cell / 2; y < h; y += cell)
        for (let x = cell / 2; x < w; x += cell * 0.79)
          if (pixels[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 112)
            targets.push({
              tx: x + button.offsetLeft,
              ty: y + button.offsetTop,
            });
      if (!targets.length) return;
      sprite = Math.ceil(cell * 1.6 * ratio);
      atlas.width = sprite * symbols.length;
      atlas.height = sprite;
      const pen = atlas.getContext("2d")!;
      pen.font =
        "700 " + cell * 1.14 * ratio + 'px "JetBrains Mono Variable",monospace';
      pen.fillStyle = "#fff";
      pen.textAlign = "center";
      pen.textBaseline = "middle";
      Array.from(symbols, (g, i) =>
        pen.fillText(g, (i + 0.5) * sprite, sprite / 2),
      );
      const previous = particles;
      particles = targets.map(({ tx, ty }, i) => {
        const old =
          previous[Math.floor((i * previous.length) / targets.length)];
        const seed = (i * 0.61803398875) % 1;
        if (old && phase !== "ready")
          return {
            ...old,
            tx,
            ty,
            x: (old.x * width) / oldWidth,
            y: (old.y * height) / oldHeight,
          };
        return {
          tx,
          ty,
          x: tx,
          y: ty,
          vx: 0,
          vy: 0,
          angle: 0,
          spin: 0,
          seed,
          glyph: Math.floor(seed * symbols.length),
        };
      });
      if (!heading.dataset.phase) {
        state("ready");
        button.disabled = false;
      }
      draw();
    }
    function draw() {
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        const c = Math.cos(p.angle),
          s = Math.sin(p.angle);
        ctx.setTransform(
          c,
          s,
          -s,
          c,
          Math.round(p.tx * ratio) + (p.x - p.tx) * ratio,
          Math.round(p.ty * ratio) + (p.y - p.ty) * ratio,
        );
        ctx.drawImage(
          atlas,
          p.glyph * sprite,
          0,
          sprite,
          sprite,
          -sprite / 2,
          -sprite / 2,
          sprite,
          sprite,
        );
      }
    }
    function integrate(dt: number) {
      elapsed += dt;
      time += dt;
      const gravity = phase === "fall";
      let settled = true;
      for (const p of particles) {
        // Measure from the rest grid to avoid feedback when a glyph moves.
        const anchored = phase === "ready";
        const dx = cursor ? (anchored ? p.tx : p.x) - cursor.x : 0;
        const dy = cursor ? (anchored ? p.ty : p.y) - cursor.y : 0;
        const distance2 = dx * dx + dy * dy;
        const near = cursor && distance2 < radius * radius;
        const distance = near ? Math.sqrt(distance2) : 0;
        const weight = near ? (1 - distance / radius) ** 2 : 0;
        const force = weight / Math.max(distance, 2);
        if (anchored) {
          if (!near && p.x === p.tx && p.y === p.ty && p.angle === 0) continue;
          const x = p.tx + dx * force * 46,
            y = p.ty + dy * force * 46;
          const angle = (p.seed - 0.5) * weight * 0.85;
          p.vx += ((x - p.x) * 625 - 39 * p.vx) * dt;
          p.vy += ((y - p.y) * 625 - 39 * p.vy) * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.angle += (angle - p.angle) * (1 - Math.exp(-19 * dt));
          if (
            Math.abs(x - p.x) + Math.abs(y - p.y) < 0.025 &&
            Math.abs(p.vx) + Math.abs(p.vy) < 0.35 &&
            Math.abs(p.angle - angle) < 0.001
          ) {
            p.x = x;
            p.y = y;
            p.angle = angle;
            p.vx = p.vy = 0;
          } else settled = false;
          continue;
        }
        if (phase === "float" && near) {
          p.vx += dx * force * 1250 * dt;
          p.vy += dy * force * 1250 * dt;
          p.angle += (p.seed - 0.5) * weight * 5 * dt;
        }
        if (phase === "return") {
          // Near-critical damping, with a fixed maximum integration step.
          const k = 12 + p.seed * 4;
          p.vx += ((p.tx - p.x) * k * k - 1.85 * k * p.vx) * dt;
          p.vy += ((p.ty - p.y) * k * k - 1.85 * k * p.vy) * dt;
          p.angle *= Math.exp(-10 * dt);
          if (
            Math.abs(p.x - p.tx) +
              Math.abs(p.y - p.ty) +
              Math.abs(p.vx) +
              Math.abs(p.vy) >
            0.1
          )
            settled = false;
        } else {
          const drag = Math.exp(-(gravity ? 0.7 : 2.5) * dt);
          p.vx =
            p.vx * drag +
            (gravity ? 0 : 30 * Math.sin(time * 0.76 + p.seed * 73) * dt);
          p.vy =
            p.vy * drag +
            (gravity ? height * 3.4 : 25 * Math.cos(time * 0.6 + p.seed * 41)) *
              dt;
          p.angle += p.spin * dt;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (phase === "return") continue;
        if (p.x < cell || p.x > width - cell) {
          p.x = Math.max(cell, Math.min(width - cell, p.x));
          p.vx *= -0.66;
        }
        if (p.y < cell) {
          p.y = cell;
          p.vy = Math.abs(p.vy) * 0.62;
        }
        if (p.y > height - cell) {
          p.y = height - cell;
          p.vy *= gravity ? -0.28 : -0.66;
          if (gravity) {
            p.vx *= 0.72;
            p.spin *= 0.65;
          }
        }
      }
      if (phase === "ready") springActive = !settled;
      if (gravity && elapsed > 1.65) state("return");
      else if (phase === "return" && settled) {
        for (const p of particles) {
          p.x = p.tx;
          p.y = p.ty;
          p.angle = 0;
          p.vx = p.vy = 0;
        }
        state("ready");
      }
    }
    function animate(now: number) {
      frame = 0;
      let dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      while (dt > 0 && (phase !== "ready" || springActive)) {
        const step = Math.min(dt, 1 / 120);
        integrate(step);
        dt -= step;
      }
      draw();
      schedule();
    }
    function schedule() {
      if (
        !frame &&
        visible &&
        (phase !== "ready" || springActive) &&
        !reduce.matches
      )
        frame = requestAnimationFrame(animate);
    }
    function reduced() {
      if (!reduce.matches) {
        last = performance.now();
        schedule();
        return;
      }
      cancelAnimationFrame(frame);
      frame = 0;
      springActive = false;
      cursor = null;
      if (phase === "fall" || phase === "return") state("ready");
      for (const p of particles) {
        p.x = phase === "float" ? cell + p.seed * (width - 2 * cell) : p.tx;
        p.y =
          phase === "float"
            ? cell + ((p.seed * 97) % 1) * (height - 2 * cell)
            : p.ty;
        p.angle = 0;
        p.vx = p.vy = 0;
      }
      draw();
    }
    function activate(e: MouseEvent) {
      const target = e.target as Element;
      if (
        !button.contains(target) &&
        (phase !== "float" || target.closest("a,button,.die,summary"))
      )
        return;
      if (phase === "ready") {
        state("float");
        for (const p of particles) {
          const angle =
            Math.atan2(p.y - height / 2, p.x - width / 2) +
            (Math.random() - 0.5) * 3.7;
          const speed = 0.65 + Math.random() * 2.1;
          p.vx = Math.cos(angle) * width * speed;
          p.vy = Math.sin(angle) * height * speed;
          p.spin = (Math.random() - 0.5) * 0.95;
        }
      } else if (phase === "float") state("fall");
      else return;
      last = performance.now();
      if (reduce.matches) reduced();
      else schedule();
    }
    function wake() {
      if (phase !== "ready") return;
      springActive = true;
      if (!frame) last = performance.now();
      schedule();
    }
    function leave() {
      if (!cursor) return;
      cursor = null;
      wake();
    }
    function track(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const overTitle = button.contains(e.target as Node);
      if (overTitle) {
        hint.style.left = Math.min(innerWidth - 162, e.clientX + 16) + "px";
        hint.style.top = Math.min(innerHeight - 40, e.clientY + 16) + "px";
      }
      if (
        reduce.matches ||
        (phase !== "float" && !(phase === "ready" && overTitle))
      ) {
        leave();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      cursor = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      wake();
    }
    const resize = new ResizeObserver(layout);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        last = performance.now();
        schedule();
      }
    });
    Promise.allSettled([
      document.fonts.load('900 100px "Bodoni Moda Variable"', title),
      document.fonts.load('700 12px "JetBrains Mono Variable"'),
    ]).then(() => {
      if (disposed) return;
      resize.observe(stage);
      resize.observe(button);
      observer.observe(stage);
    });
    stage.addEventListener("click", activate);
    stage.addEventListener("pointermove", track);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("pointercancel", leave);
    window.addEventListener("blur", leave);
    window.addEventListener("scroll", leave);
    reduce.addEventListener("change", reduced);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      stage.removeEventListener("click", activate);
      stage.removeEventListener("pointermove", track);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("pointercancel", leave);
      window.removeEventListener("blur", leave);
      window.removeEventListener("scroll", leave);
      reduce.removeEventListener("change", reduced);
    };
  }, []);
  return (
    <h2 ref={ref} aria-label={title}>
      <button type="button" disabled>
        {title}
      </button>
      <canvas aria-hidden="true" />
      <span className="asciiHint" aria-hidden="true">
        Click to interact
      </span>
    </h2>
  );
}
