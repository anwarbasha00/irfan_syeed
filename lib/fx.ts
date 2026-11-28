// One shared canvas particle engine for confetti, sparkles and fireworks.
// The animation loop only runs while something is on screen.

type Kind = "confetti" | "spark" | "rocket";
type P = {
  kind: Kind; x: number; y: number; px: number; py: number; vx: number; vy: number;
  life: number; max: number; color: string; size: number; rot: number; spin: number; targetY: number;
};

const COLORS = ["#ffd66b", "#c084fc", "#ff7ab6", "#6ee7ff", "#8affa8", "#ff9f5a", "#ffffff"];
const MAX_PARTICLES = 900;

let canvas: HTMLCanvasElement | null = null;
let ctx: CanvasRenderingContext2D | null = null;
let list: P[] = [];
let raf = 0;
let last = 0;
let timers: number[] = [];
let onBoom: (() => void) | null = null;

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const pick = () => COLORS[Math.floor(Math.random() * COLORS.length)];
const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const small = () => window.innerWidth < 640;

function resize() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

export function mountFx(el: HTMLCanvasElement, boom: () => void) {
  canvas = el;
  ctx = el.getContext("2d");
  onBoom = boom;
  resize();
  window.addEventListener("resize", resize);
  return () => {
    window.removeEventListener("resize", resize);
    clearFx();
    canvas = null;
    ctx = null;
  };
}

export function clearFx() {
  timers.forEach((t) => window.clearTimeout(t));
  timers = [];
  list = [];
  cancelAnimationFrame(raf);
  raf = 0;
  ctx?.clearRect(0, 0, window.innerWidth, window.innerHeight);
}

function add(p: Partial<P> & Pick<P, "kind" | "x" | "y">) {
  if (list.length >= MAX_PARTICLES) return;
  list.push({
    px: p.x, py: p.y, vx: 0, vy: 0, life: 0, max: 1.5, color: pick(), size: 3,
    rot: rand(0, 6.3), spin: rand(-10, 10), targetY: 0, ...p,
  });
}

function start() {
  if (!raf && ctx) {
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }
}

/** x and y are viewport pixels. */
export function confetti(x: number, y: number, count = 120) {
  const n = reduced() ? 20 : small() ? Math.round(count * 0.6) : count;
  for (let i = 0; i < n; i++) {
    const a = rand(-Math.PI * 0.95, -Math.PI * 0.05);
    const s = rand(180, 620);
    add({ kind: "confetti", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rand(1.8, 3), size: rand(5, 10) });
  }
  start();
}

export function sparkles(x: number, y: number, count = 50, color = "#ffd66b") {
  const n = reduced() ? 10 : count;
  for (let i = 0; i < n; i++) {
    const a = rand(0, Math.PI * 2);
    const s = rand(30, 220);
    add({ kind: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, max: rand(0.7, 1.6), color, size: rand(1.5, 3) });
  }
  start();
}

function explode(x: number, y: number) {
  const n = small() ? 55 : 90;
  const main = pick();
  const second = pick();
  const power = rand(170, 300);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand(-0.05, 0.05);
    const s = power * (i % 3 === 0 ? 0.55 : rand(0.85, 1.1));
    add({ kind: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, max: rand(1.1, 1.9), color: i % 3 === 0 ? second : main, size: 2.4 });
  }
  onBoom?.();
  start();
}

export function fireworks(count = 7) {
  const n = reduced() ? 2 : count;
  for (let i = 0; i < n; i++) {
    timers.push(window.setTimeout(() => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = rand(w * 0.12, w * 0.88);
      const targetY = rand(h * 0.12, h * 0.45);
      if (reduced()) return explode(x, targetY);
      add({ kind: "rocket", x, y: h + 10, vx: rand(-25, 25), vy: -rand(0.95, 1.15) * h, targetY, max: 3, color: "#ffe9a8", size: 2.6 });
      start();
    }, i * 380 + rand(0, 160)));
  }
}

function tick(now: number) {
  if (!ctx) return;
  const dt = Math.min((now - last) / 1000, 0.034);
  last = now;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  const current = list;
  list = [];
  const alive: P[] = [];
  for (const p of current) {
    p.life += dt;
    p.px = p.x;
    p.py = p.y;
    if (p.kind === "confetti") {
      p.vx *= 1 - 1.8 * dt;
      p.vy = p.vy * (1 - 1.8 * dt) + 520 * dt;
    } else if (p.kind === "spark") {
      p.vx *= 1 - 1.6 * dt;
      p.vy = p.vy * (1 - 1.6 * dt) + 110 * dt;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.spin * dt;
    if (p.kind === "rocket" && p.y <= p.targetY) {
      explode(p.x, p.y);
      continue;
    }
    if (p.life >= p.max) continue;
    const alpha = Math.max(0, Math.min(1, (1 - p.life / p.max) * 1.8));
    ctx.globalAlpha = alpha;
    if (p.kind === "confetti") {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, (p.size / 2) * (0.4 + Math.abs(Math.sin(p.rot * 2))));
      ctx.restore();
    } else {
      // Fading trail plus a soft glow (cheaper than shadowBlur on phones).
      ctx.strokeStyle = p.color;
      ctx.lineCap = "round";
      ctx.lineWidth = p.size;
      ctx.beginPath();
      ctx.moveTo(p.x - (p.x - p.px) * 4, p.y - (p.y - p.py) * 4);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalAlpha = alpha * 0.18;
      ctx.lineWidth = p.size * 3.5;
      ctx.stroke();
    }
    alive.push(p);
  }
  ctx.globalAlpha = 1;
  // explode() may have added new particles to `list` during this frame.
  list = alive.concat(list);
  if (list.length) raf = requestAnimationFrame(tick);
  else {
    raf = 0;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
  }
}
