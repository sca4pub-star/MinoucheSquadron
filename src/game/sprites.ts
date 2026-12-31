/* ------------------------------------------------------------------ */
/*  Whisker Squadron — canvas illustration layer                       */
/*  Hand-drawn ink & watercolor-inspired vector sprites:               */
/*  tortoiseshell cat pilot, mouse saucers, Le Roi Souris, FX         */
/* ------------------------------------------------------------------ */

import type { Bullet, Enemy, Floater, Particle, Player, PowerUp, Star, ShootingStar } from "./config";

const TAU = Math.PI * 2;

/* ----------------------------- helpers ---------------------------- */

function blob(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

export function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha = 1
): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
  ctx.restore();
}

/* ------------------------- background canvas ---------------------- */

export function createBackground(w: number, h: number, dpr: number): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  const ctx = canvas.getContext("2d")!;
  ctx.scale(dpr, dpr);

  // Deep velvet sky
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#0a1030");
  sky.addColorStop(0.42, "#0b1130");
  sky.addColorStop(0.78, "#0d1334");
  sky.addColorStop(1, "#070b1e");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  const m = Math.min(w, h);

  // Watercolor nebula washes
  const nebulas: Array<[number, number, number, string]> = [
    [w * 0.2, h * 0.28, m * 0.52, "rgba(46, 116, 122, 0.20)"],
    [w * 0.86, h * 0.6, m * 0.5, "rgba(96, 58, 128, 0.18)"],
    [w * 0.62, h * 0.92, m * 0.46, "rgba(34, 74, 96, 0.20)"],
    [w * 0.72, h * 0.1, m * 0.34, "rgba(201, 162, 94, 0.10)"],
    [w * 0.08, h * 0.82, m * 0.3, "rgba(150, 84, 110, 0.10)"],
  ];
  for (const [x, y, r, color] of nebulas) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Distant teal moon
  const mx = w * 0.12;
  const my = h * 0.68;
  const mr = Math.max(16, m * 0.045);
  const moonG = ctx.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
  moonG.addColorStop(0, "#bfe0d8");
  moonG.addColorStop(0.55, "#5f9a93");
  moonG.addColorStop(1, "#2c5653");
  ctx.fillStyle = moonG;
  ctx.beginPath();
  ctx.arc(mx, my, mr, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(20,50,50,0.25)";
  for (const [cx, cy, cr] of [
    [-0.3, -0.1, 0.18],
    [0.25, 0.2, 0.13],
    [0.05, -0.35, 0.1],
  ] as const) {
    ctx.beginPath();
    ctx.arc(mx + cx * mr, my + cy * mr, cr * mr, 0, TAU);
    ctx.fill();
  }

  // Ringed amber planet
  const px = w * 0.8;
  const py = h * 0.15;
  const pr = Math.max(30, m * 0.082);

  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.3);

  // back half of ring
  ctx.strokeStyle = "rgba(222, 196, 140, 0.5)";
  ctx.lineWidth = pr * 0.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 1.75, pr * 0.52, 0, Math.PI, TAU);
  ctx.stroke();
  ctx.strokeStyle = "rgba(248, 240, 214, 0.28)";
  ctx.lineWidth = pr * 0.03;
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 1.95, pr * 0.6, 0, Math.PI * 1.05, TAU * 0.98);
  ctx.stroke();
  ctx.restore();

  const planetG = ctx.createRadialGradient(
    px - pr * 0.35,
    py - pr * 0.4,
    pr * 0.1,
    px,
    py,
    pr * 1.05
  );
  planetG.addColorStop(0, "#f0d9a4");
  planetG.addColorStop(0.45, "#cf9e5c");
  planetG.addColorStop(0.8, "#9a6c36");
  planetG.addColorStop(1, "#5f401e");
  ctx.fillStyle = planetG;
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, TAU);
  ctx.fill();

  // watercolor bands
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, py, pr, 0, TAU);
  ctx.clip();
  ctx.fillStyle = "rgba(122, 82, 38, 0.28)";
  for (const [by, bh] of [
    [-0.32, 0.16],
    [0.05, 0.12],
    [0.38, 0.2],
  ] as const) {
    ctx.beginPath();
    ctx.ellipse(px, py + by * pr, pr * 1.1, bh * pr, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // front half of ring
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.3);
  ctx.strokeStyle = "rgba(238, 214, 158, 0.85)";
  ctx.lineWidth = pr * 0.1;
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 1.75, pr * 0.52, 0, 0, Math.PI);
  ctx.stroke();
  ctx.strokeStyle = "rgba(250, 242, 220, 0.5)";
  ctx.lineWidth = pr * 0.028;
  ctx.beginPath();
  ctx.ellipse(0, 0, pr * 1.95, pr * 0.6, 0, 0.02, Math.PI * 0.95);
  ctx.stroke();
  ctx.restore();

  // A few painted gold sparkles in the static layer
  const staticSparks: Array<[number, number, number]> = [
    [w * 0.32, h * 0.12, 9],
    [w * 0.55, h * 0.06, 7],
    [w * 0.92, h * 0.34, 10],
    [w * 0.06, h * 0.18, 7],
    [w * 0.46, h * 0.52, 6],
    [w * 0.68, h * 0.72, 8],
  ];
  for (const [x, y, r] of staticSparks) drawSparkle(ctx, x, y, r, "#e7d199", 0.8);

  // Vignette
  const vig = ctx.createRadialGradient(w / 2, h * 0.46, m * 0.32, w / 2, h * 0.5, m * 0.85);
  vig.addColorStop(0, "rgba(0,0,0,0)");
  vig.addColorStop(1, "rgba(2,4,12,0.6)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

/* ---------------------------- starfield --------------------------- */

export function drawStars(ctx: CanvasRenderingContext2D, stars: Star[], t: number): void {
  for (const s of stars) {
    const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.8 * s.z + s.tw));
    ctx.globalAlpha = twinkle * (0.35 + s.z * 0.6);
    ctx.fillStyle = s.z > 0.82 ? "#f4e6c0" : "#dfe6ff";
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, TAU);
    ctx.fill();
    if (s.z > 0.9) {
      drawSparkle(ctx, s.x, s.y, s.r * 3.4, "#ecd9a8", twinkle * 0.7);
    }
  }
  ctx.globalAlpha = 1;
}

export function drawShootingStars(ctx: CanvasRenderingContext2D, list: ShootingStar[]): void {
  for (const s of list) {
    const a = Math.max(0, s.life / s.maxLife);
    const grad = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 0.16, s.y - s.vy * 0.16);
    grad.addColorStop(0, `rgba(250, 244, 222, ${0.9 * a})`);
    grad.addColorStop(1, "rgba(250, 244, 222, 0)");
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(s.x, s.y);
    ctx.lineTo(s.x - s.vx * 0.16, s.y - s.vy * 0.16);
    ctx.stroke();
  }
}

/* --------------------------- cat pilot --------------------------- */

function drawTortieEars(ctx: CanvasRenderingContext2D, cx: number, cy: number, u: number): void {
  for (const side of [-1, 1] as const) {
    // outer ear
    ctx.beginPath();
    ctx.moveTo(cx + side * u * 0.32, cy - u * 0.6);
    ctx.quadraticCurveTo(cx + side * u * 0.52, cy - u * 1.32, cx + side * u * 0.82, cy - u * 1.18);
    ctx.quadraticCurveTo(cx + side * u * 0.96, cy - u * 0.68, cx + side * u * 0.7, cy - u * 0.4);
    ctx.closePath();
    const eg = ctx.createLinearGradient(cx, cy - u * 1.2, cx, cy - u * 0.4);
    eg.addColorStop(0, "#4a3826");
    eg.addColorStop(1, "#241b13");
    ctx.fillStyle = eg;
    ctx.fill();
    ctx.lineWidth = u * 0.07;
    ctx.strokeStyle = "#140e08";
    ctx.stroke();

    // tortie colour patch on the ear
    blob(ctx, cx + side * u * 0.62, cy - u * 0.92, u * 0.2, side === -1 ? "#c07a3c" : "#d08a44");

    // inner ear
    ctx.beginPath();
    ctx.moveTo(cx + side * u * 0.47, cy - u * 0.66);
    ctx.quadraticCurveTo(cx + side * u * 0.58, cy - u * 1.08, cx + side * u * 0.73, cy - u * 1.02);
    ctx.quadraticCurveTo(cx + side * u * 0.8, cy - u * 0.72, cx + side * u * 0.63, cy - u * 0.52);
    ctx.closePath();
    ctx.fillStyle = "rgba(224, 154, 148, 0.92)";
    ctx.fill();
  }
}

function drawTortieFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number,
  t: number,
  seed: number
): void {
  drawTortieEars(ctx, cx, cy, u);

  // head base
  const headG = ctx.createRadialGradient(cx - u * 0.3, cy - u * 0.35, u * 0.2, cx, cy, u * 1.05);
  headG.addColorStop(0, "#4a3a29");
  headG.addColorStop(0.7, "#33271c");
  headG.addColorStop(1, "#221910");
  ctx.fillStyle = headG;
  ctx.beginPath();
  ctx.arc(cx, cy, u * 0.96, 0, TAU);
  ctx.fill();

  // tortoiseshell patches clipped to the head
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, u * 0.96, 0, TAU);
  ctx.clip();
  blob(ctx, cx - u * 0.42, cy - u * 0.02, u * 0.62, "#bd7638");
  blob(ctx, cx - u * 0.62, cy + u * 0.34, u * 0.42, "#a8652f");
  blob(ctx, cx + u * 0.32, cy - u * 0.46, u * 0.52, "#d18a42");
  blob(ctx, cx + u * 0.52, cy + u * 0.22, u * 0.46, "#d99f63");
  blob(ctx, cx + u * 0.02, cy + u * 0.58, u * 0.52, "#e7c08c");
  blob(ctx, cx - u * 0.06, cy - u * 0.12, u * 0.4, "#1d160f");
  blob(ctx, cx - u * 0.56, cy - u * 0.56, u * 0.32, "#241b12");
  blob(ctx, cx + u * 0.62, cy - u * 0.1, u * 0.28, "#2b2117");
  blob(ctx, cx + u * 0.16, cy - u * 0.72, u * 0.26, "#c77e3c");
  // ink fur strokes
  ctx.strokeStyle = "rgba(20, 12, 6, 0.5)";
  ctx.lineWidth = u * 0.028;
  ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(cx + i * u * 0.16, cy - u * 0.92);
    ctx.lineTo(cx + i * u * 0.12, cy - u * 0.72);
    ctx.stroke();
  }
  ctx.restore();

  // head outline
  ctx.lineWidth = u * 0.07;
  ctx.strokeStyle = "#140e08";
  ctx.beginPath();
  ctx.arc(cx, cy, u * 0.96, 0, TAU);
  ctx.stroke();

  // eyes (blink every ~4.6s)
  const blinkCycle = (t + seed) % 4.7;
  const blinking = blinkCycle < 0.13;
  const eyeY = cy - u * 0.14;
  const eyeDX = u * 0.37;
  const eyeR = u * 0.275;

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeDX;
    if (blinking) {
      ctx.strokeStyle = "#171009";
      ctx.lineWidth = u * 0.055;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + u * 0.02, eyeR * 0.85, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
      continue;
    }
    // white
    ctx.fillStyle = "#fbf5e6";
    ctx.beginPath();
    ctx.arc(ex, eyeY, eyeR, 0, TAU);
    ctx.fill();
    ctx.lineWidth = u * 0.05;
    ctx.strokeStyle = "#171009";
    ctx.stroke();
    // golden-hazel iris
    const irisG = ctx.createRadialGradient(ex - u * 0.04, eyeY - u * 0.05, u * 0.02, ex, eyeY, eyeR * 0.78);
    irisG.addColorStop(0, "#f0d98e");
    irisG.addColorStop(0.6, "#b3923f");
    irisG.addColorStop(1, "#6e5520");
    ctx.fillStyle = irisG;
    ctx.beginPath();
    ctx.arc(ex, eyeY + u * 0.012, eyeR * 0.74, 0, TAU);
    ctx.fill();
    // big pupil
    ctx.fillStyle = "#120c06";
    ctx.beginPath();
    ctx.arc(ex, eyeY + u * 0.01, eyeR * 0.5, 0, TAU);
    ctx.fill();
    // sparkles
    blob(ctx, ex - u * 0.07, eyeY - u * 0.08, u * 0.062, "#ffffff");
    blob(ctx, ex + u * 0.07, eyeY + u * 0.08, u * 0.026, "#f6e3ac");
  }

  // nose
  ctx.fillStyle = "#dc928e";
  ctx.strokeStyle = "#5e2f33";
  ctx.lineWidth = u * 0.028;
  ctx.beginPath();
  ctx.moveTo(cx - u * 0.085, cy + u * 0.12);
  ctx.quadraticCurveTo(cx, cy + u * 0.07, cx + u * 0.085, cy + u * 0.12);
  ctx.quadraticCurveTo(cx + u * 0.05, cy + u * 0.21, cx, cy + u * 0.21);
  ctx.quadraticCurveTo(cx - u * 0.05, cy + u * 0.21, cx - u * 0.085, cy + u * 0.12);
  ctx.fill();
  ctx.stroke();

  // mouth
  ctx.strokeStyle = "#2a1d18";
  ctx.lineWidth = u * 0.034;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx, cy + u * 0.21);
  ctx.lineTo(cx, cy + u * 0.26);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx - u * 0.07, cy + u * 0.25, u * 0.075, 0.15 * Math.PI, 0.95 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + u * 0.07, cy + u * 0.25, u * 0.075, 0.05 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // whiskers
  ctx.strokeStyle = "rgba(248, 242, 224, 0.92)";
  ctx.lineWidth = u * 0.022;
  for (const side of [-1, 1] as const) {
    const baseX = cx + side * u * 0.14;
    const baseY = cy + u * 0.17;
    const ends: Array<[number, number]> = [
      [side * u * 1.22, -u * 0.02],
      [side * u * 1.28, u * 0.15],
      [side * u * 1.1, u * 0.34],
    ];
    for (const [ex, ey] of ends) {
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(cx + side * u * 0.62, cy + u * 0.12, cx + ex, cy + ey);
      ctx.stroke();
    }
  }
}

function drawPlayerFlame(ctx: CanvasRenderingContext2D, r: number, t: number, muzzle: number): void {
  const flick = 1 + Math.sin(t * 41) * 0.16 + Math.sin(t * 27.3) * 0.1 + Math.random() * 0.08;
  const y0 = r * 1.2;
  const len = r * (0.85 * flick + muzzle * 0.7);

  const outer = ctx.createLinearGradient(0, y0, 0, y0 + len);
  outer.addColorStop(0, "rgba(255, 246, 220, 0.95)");
  outer.addColorStop(0.32, "#f4cb6e");
  outer.addColorStop(0.72, "#df863c");
  outer.addColorStop(1, "rgba(223, 134, 60, 0)");
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(-r * 0.27, y0);
  ctx.quadraticCurveTo(-r * 0.36, y0 + len * 0.55, 0, y0 + len);
  ctx.quadraticCurveTo(r * 0.36, y0 + len * 0.55, r * 0.27, y0);
  ctx.closePath();
  ctx.fill();

  const inner = ctx.createLinearGradient(0, y0, 0, y0 + len * 0.62);
  inner.addColorStop(0, "rgba(255,255,255,0.95)");
  inner.addColorStop(1, "rgba(255, 236, 180, 0)");
  ctx.fillStyle = inner;
  ctx.beginPath();
  ctx.moveTo(-r * 0.13, y0);
  ctx.quadraticCurveTo(-r * 0.17, y0 + len * 0.34, 0, y0 + len * 0.62);
  ctx.quadraticCurveTo(r * 0.17, y0 + len * 0.34, r * 0.13, y0);
  ctx.closePath();
  ctx.fill();
}

function drawPlayerWing(ctx: CanvasRenderingContext2D, r: number, side: number): void {
  ctx.save();
  ctx.scale(side, 1);
  const g = ctx.createLinearGradient(r * 0.4, -r * 0.4, r * 1.5, r * 1.15);
  g.addColorStop(0, "#57a29a");
  g.addColorStop(0.5, "#2f6b66");
  g.addColorStop(1, "#15383a");
  ctx.beginPath();
  ctx.moveTo(r * 0.42, -r * 0.38);
  ctx.bezierCurveTo(r * 0.98, -r * 0.12, r * 1.46, r * 0.34, r * 1.52, r * 0.96);
  ctx.quadraticCurveTo(r * 1.2, r * 1.2, r * 0.6, r * 1.02);
  ctx.quadraticCurveTo(r * 0.4, r * 0.5, r * 0.42, -r * 0.38);
  ctx.closePath();
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = r * 0.075;
  ctx.strokeStyle = "#c69e58";
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(r * 0.62, -r * 0.06);
  ctx.quadraticCurveTo(r * 1.06, r * 0.34, r * 1.3, r * 0.82);
  ctx.strokeStyle = "rgba(238, 218, 168, 0.85)";
  ctx.lineWidth = r * 0.04;
  ctx.stroke();
  ctx.restore();
}

export function drawPlayer(ctx: CanvasRenderingContext2D, p: Player, t: number): void {
  const r = p.r;
  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.invuln > 0 && p.alive) {
    ctx.globalAlpha = Math.floor(t * 14) % 2 === 0 ? 0.3 : 0.95;
  }
  ctx.rotate(p.tilt * 0.26);

  // ambient glow
  const glow = ctx.createRadialGradient(0, r * 0.15, r * 0.2, 0, r * 0.15, r * 2.5);
  glow.addColorStop(0, "rgba(241, 226, 184, 0.22)");
  glow.addColorStop(1, "rgba(241, 226, 184, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, r * 0.15, r * 2.5, 0, TAU);
  ctx.fill();

  drawPlayerFlame(ctx, r, t, p.muzzle);
  drawPlayerWing(ctx, r, -1);
  drawPlayerWing(ctx, r, 1);

  // engine bells
  for (const side of [-1, 1] as const) {
    const bg = ctx.createLinearGradient(0, r * 0.95, 0, r * 1.32);
    bg.addColorStop(0, "#e7d199");
    bg.addColorStop(1, "#7c5c28");
    ctx.fillStyle = bg;
    roundRect(ctx, side * r * 0.42 - r * 0.13, r * 0.98, r * 0.26, r * 0.32, r * 0.08);
    ctx.fill();
    ctx.strokeStyle = "#4a3817";
    ctx.lineWidth = r * 0.04;
    ctx.stroke();
  }

  // hull
  const hull = new Path2D();
  hull.moveTo(0, -r * 1.52);
  hull.bezierCurveTo(r * 0.42, -r * 1.5, r * 0.62, -r * 1.18, r * 0.66, -r * 0.8);
  hull.bezierCurveTo(r * 0.72, -r * 0.2, r * 0.66, r * 0.55, r * 0.5, r * 0.98);
  hull.quadraticCurveTo(r * 0.42, r * 1.22, r * 0.22, r * 1.24);
  hull.lineTo(-r * 0.22, r * 1.24);
  hull.quadraticCurveTo(-r * 0.42, r * 1.22, -r * 0.5, r * 0.98);
  hull.bezierCurveTo(-r * 0.66, r * 0.55, -r * 0.72, -r * 0.2, -r * 0.66, -r * 0.8);
  hull.bezierCurveTo(-r * 0.62, -r * 1.18, -r * 0.42, -r * 1.5, 0, -r * 1.52);
  hull.closePath();

  const hullG = ctx.createLinearGradient(-r * 0.6, -r * 1.4, r * 0.6, r * 1.2);
  hullG.addColorStop(0, "#fcf5e2");
  hullG.addColorStop(0.45, "#f0e3c0");
  hullG.addColorStop(1, "#c3ab79");
  ctx.fillStyle = hullG;
  ctx.fill(hull);
  ctx.lineWidth = r * 0.07;
  ctx.strokeStyle = "#6e5a33";
  ctx.stroke(hull);

  // clipped brass nose + hull trim
  ctx.save();
  ctx.clip(hull);
  const noseG = ctx.createLinearGradient(0, -r * 1.5, 0, -r * 0.6);
  noseG.addColorStop(0, "#f3e3b4");
  noseG.addColorStop(0.55, "#c69e58");
  noseG.addColorStop(1, "#8a6a34");
  ctx.fillStyle = noseG;
  roundRect(ctx, -r * 0.52, -r * 1.56, r * 1.04, r * 0.92, r * 0.4);
  ctx.fill();
  // grille slots
  ctx.strokeStyle = "rgba(58, 42, 16, 0.85)";
  ctx.lineWidth = r * 0.075;
  ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.17, -r * 1.34);
    ctx.lineTo(i * r * 0.15, -r * 0.78);
    ctx.stroke();
  }
  // lower gold belt
  ctx.fillStyle = "rgba(198, 158, 88, 0.9)";
  ctx.fillRect(-r * 0.7, r * 0.52, r * 1.4, r * 0.1);
  ctx.restore();

  // nose lamp
  const lampG = ctx.createRadialGradient(0, -r * 1.42, 1, 0, -r * 1.42, r * 0.2);
  lampG.addColorStop(0, "#fff8dc");
  lampG.addColorStop(0.5, "#f3c969");
  lampG.addColorStop(1, "rgba(243, 201, 105, 0)");
  ctx.fillStyle = lampG;
  ctx.beginPath();
  ctx.arc(0, -r * 1.42, r * 0.2, 0, TAU);
  ctx.fill();

  // rivets
  ctx.fillStyle = "#9c783a";
  for (let i = -2; i <= 2; i++) {
    blob(ctx, i * r * 0.24, r * 0.66, r * 0.045, "#9c783a");
  }

  // cockpit gold rim
  const cy = -r * 0.26;
  const R = r * 0.82;
  const rimG = ctx.createLinearGradient(-R, cy - R, R, cy + R);
  rimG.addColorStop(0, "#f3e3b4");
  rimG.addColorStop(0.5, "#c69e58");
  rimG.addColorStop(1, "#7c5c28");
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(0, cy, R + r * 0.1, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#5a4420";
  ctx.lineWidth = r * 0.045;
  ctx.stroke();

  // glass
  const glass = ctx.createRadialGradient(-R * 0.35, cy - R * 0.4, R * 0.1, 0, cy, R);
  glass.addColorStop(0, "rgba(255,255,255,0.6)");
  glass.addColorStop(0.4, "rgba(190, 219, 222, 0.55)");
  glass.addColorStop(1, "rgba(74, 116, 132, 0.92)");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(0, cy, R, 0, TAU);
  ctx.fill();

  // the captain herself
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, cy, R - r * 0.03, 0, TAU);
  ctx.clip();
  drawTortieFace(ctx, 0, cy - r * 0.02, r * 0.58, t, p.blinkSeed);

  // little paws on the control bar
  ctx.fillStyle = "#f3e6c4";
  ctx.strokeStyle = "#6e5a33";
  ctx.lineWidth = r * 0.03;
  roundRect(ctx, -r * 0.34, cy + r * 0.52, r * 0.68, r * 0.1, r * 0.05);
  ctx.fillStyle = "#c69e58";
  ctx.fill();
  for (const side of [-1, 1] as const) {
    ctx.fillStyle = "#f6ecd2";
    ctx.beginPath();
    ctx.arc(side * r * 0.2, cy + r * 0.5, r * 0.12, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // glass reflection
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, cy, R, 0, TAU);
  ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.3)";
  ctx.beginPath();
  ctx.ellipse(-R * 0.38, cy - R * 0.42, R * 0.42, R * 0.2, -0.5, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  // shield ring (unrotated)
  if (p.shield > 0) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const rr = r * 1.85 + Math.sin(t * 4.2) * r * 0.07;
    const sg = ctx.createRadialGradient(0, 0, rr * 0.72, 0, 0, rr);
    sg.addColorStop(0, "rgba(143, 208, 200, 0)");
    sg.addColorStop(0.82, "rgba(143, 208, 200, 0.1)");
    sg.addColorStop(1, "rgba(196, 244, 236, 0.6)");
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(190, 240, 232, 0.85)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = "rgba(231, 209, 153, 0.7)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, rr * 1.06, t * 1.4, t * 1.4 + Math.PI * 1.25);
    ctx.stroke();
    ctx.restore();
  }
}

/* ----------------------------- mouse foes ------------------------- */

function drawMouseFace(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number,
  angry: boolean,
  t: number,
  phase: number
): void {
  // ears
  for (const side of [-1, 1] as const) {
    ctx.fillStyle = "#9aa1b6";
    ctx.beginPath();
    ctx.arc(cx + side * u * 0.36, cy - u * 0.44, u * 0.27, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "#4c5266";
    ctx.lineWidth = u * 0.05;
    ctx.stroke();
    ctx.fillStyle = "#e9b7bd";
    ctx.beginPath();
    ctx.arc(cx + side * u * 0.36, cy - u * 0.44, u * 0.14, 0, TAU);
    ctx.fill();
  }
  // head
  const hg = ctx.createRadialGradient(cx - u * 0.2, cy - u * 0.25, u * 0.1, cx, cy, u * 0.62);
  hg.addColorStop(0, "#c6cbdb");
  hg.addColorStop(1, "#8890a6");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(cx, cy, u * 0.55, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#454b5e";
  ctx.lineWidth = u * 0.055;
  ctx.stroke();

  // eyes
  for (const side of [-1, 1] as const) {
    const ex = cx + side * u * 0.19;
    const ey = cy - u * 0.1;
    ctx.fillStyle = "#1c1f2b";
    ctx.beginPath();
    ctx.arc(ex, ey, u * 0.085, 0, TAU);
    ctx.fill();
    blob(ctx, ex - u * 0.025, ey - u * 0.03, u * 0.028, "#ffffff");
    if (angry) {
      ctx.strokeStyle = "#333849";
      ctx.lineWidth = u * 0.05;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - u * 0.11, ey - u * 0.16);
      ctx.lineTo(ex + u * 0.1, ey - u * 0.09);
      ctx.stroke();
    }
  }

  // nose + mouth
  ctx.fillStyle = "#e79aa6";
  ctx.beginPath();
  ctx.ellipse(cx, cy + u * 0.09, u * 0.085, u * 0.065, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#5a6072";
  ctx.lineWidth = u * 0.03;
  ctx.beginPath();
  ctx.moveTo(cx, cy + u * 0.15);
  ctx.quadraticCurveTo(cx - u * 0.06, cy + u * 0.22, cx - u * 0.12, cy + u * 0.17);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx, cy + u * 0.15);
  ctx.quadraticCurveTo(cx + u * 0.06, cy + u * 0.22, cx + u * 0.12, cy + u * 0.17);
  ctx.stroke();

  // whiskers
  ctx.strokeStyle = "rgba(70, 76, 96, 0.8)";
  ctx.lineWidth = u * 0.02;
  for (const side of [-1, 1] as const) {
    for (let i = 0; i < 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + side * u * 0.1, cy + u * 0.08);
      ctx.lineTo(cx + side * u * 0.52, cy + u * (0.02 + i * 0.12));
      ctx.stroke();
    }
  }

  // buck tooth
  ctx.fillStyle = "#fbf5e6";
  roundRect(ctx, cx - u * 0.045, cy + u * 0.19, u * 0.09, u * 0.1, u * 0.02);
  ctx.fill();

  // occasional nose twitch reference (keeps t/phase used for liveliness hooks)
  void t;
  void phase;
}

function drawPropeller(ctx: CanvasRenderingContext2D, x: number, y: number, u: number, t: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#8a6a34";
  ctx.lineWidth = u * 0.08;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, u * 0.22);
  ctx.stroke();
  ctx.rotate(t * 26);
  ctx.fillStyle = "rgba(231, 209, 153, 0.92)";
  ctx.beginPath();
  ctx.ellipse(0, -u * 0.16, u * 0.07, u * 0.2, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, u * 0.16, u * 0.07, u * 0.2, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawSaucerBase(
  ctx: CanvasRenderingContext2D,
  u: number,
  bodyTop: string,
  bodyBottom: string
): void {
  // disc shadow
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.beginPath();
  ctx.ellipse(0, u * 0.52, u * 1.12, u * 0.34, 0, 0, TAU);
  ctx.fill();

  const dg = ctx.createLinearGradient(0, -u * 0.1, 0, u * 0.62);
  dg.addColorStop(0, bodyTop);
  dg.addColorStop(1, bodyBottom);
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.ellipse(0, u * 0.3, u * 1.16, u * 0.44, 0, 0, TAU);
  ctx.fill();
  ctx.lineWidth = u * 0.06;
  ctx.strokeStyle = "#454b5e";
  ctx.stroke();

  // gold rim
  ctx.strokeStyle = "rgba(222, 196, 140, 0.95)";
  ctx.lineWidth = u * 0.07;
  ctx.beginPath();
  ctx.ellipse(0, u * 0.2, u * 1.05, u * 0.34, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
}

function drawDome(ctx: CanvasRenderingContext2D, u: number, glassTint = "150, 175, 215"): void {
  const dg = ctx.createRadialGradient(-u * 0.2, -u * 0.18, u * 0.08, 0, u * 0.02, u * 0.72);
  dg.addColorStop(0, "rgba(255,255,255,0.6)");
  dg.addColorStop(0.55, `rgba(${glassTint}, 0.4)`);
  dg.addColorStop(1, `rgba(${glassTint}, 0.72)`);
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.arc(0, u * 0.04, u * 0.64, Math.PI, TAU);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(231, 209, 153, 0.95)";
  ctx.lineWidth = u * 0.05;
  ctx.stroke();
}

function drawRimLights(ctx: CanvasRenderingContext2D, u: number, t: number, phase: number): void {
  const spots: Array<[number, number, string]> = [
    [-u * 0.72, u * 0.34, "#ffd98a"],
    [0, u * 0.46, "#ff9db4"],
    [u * 0.72, u * 0.34, "#ffd98a"],
  ];
  spots.forEach(([x, y, c], i) => {
    const on = Math.sin(t * 5 + phase + i * 2) > -0.2;
    blob(ctx, x, y, u * 0.09, on ? c : "rgba(120,120,140,0.6)");
    if (on) {
      ctx.fillStyle = "rgba(255,255,255,0.75)";
      ctx.beginPath();
      ctx.arc(x - u * 0.02, y - u * 0.02, u * 0.03, 0, TAU);
      ctx.fill();
    }
  });
}

function drawScout(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;
  // curly pink tail
  ctx.strokeStyle = "#e79aa6";
  ctx.lineWidth = u * 0.07;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(u * 0.78, u * 0.28);
  ctx.quadraticCurveTo(u * 1.25, u * 0.2, u * 1.12, -u * 0.28);
  ctx.quadraticCurveTo(u * 1.02, -u * 0.58, u * 0.82, -u * 0.42);
  ctx.stroke();

  drawPropeller(ctx, 0, -u * 0.62, u * 0.8, t + e.phase);
  drawSaucerBase(ctx, u, "#dce1ee", "#8b93aa");
  drawDome(ctx, u);
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, u * 0.04, u * 0.6, Math.PI, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.02, u * 0.82, false, t, e.phase);
  ctx.restore();
  drawRimLights(ctx, u, t, e.phase);
}

function drawWeaver(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;
  // swept fins
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    const fg = ctx.createLinearGradient(u, 0, u * 1.5, u * 0.5);
    fg.addColorStop(0, "#b07ab0");
    fg.addColorStop(1, "#5e3a6e");
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(u * 0.9, u * 0.1);
    ctx.lineTo(u * 1.52, u * 0.02);
    ctx.lineTo(u * 1.18, u * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#d9b974";
    ctx.lineWidth = u * 0.045;
    ctx.stroke();
    ctx.restore();
  }
  drawPropeller(ctx, 0, -u * 0.6, u * 0.72, t * 1.2 + e.phase);
  drawSaucerBase(ctx, u, "#e3d7ee", "#9484ad");
  drawDome(ctx, u, "186, 160, 214");
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, u * 0.04, u * 0.6, Math.PI, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.02, u * 0.8, false, t, e.phase);
  // aviator goggles
  ctx.strokeStyle = "#8a6a34";
  ctx.lineWidth = u * 0.05;
  ctx.beginPath();
  ctx.arc(-u * 0.15, -u * 0.12, u * 0.13, 0, TAU);
  ctx.arc(u * 0.15, -u * 0.12, u * 0.13, 0, TAU);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-u * 0.02, -u * 0.12);
  ctx.lineTo(u * 0.02, -u * 0.12);
  ctx.stroke();
  ctx.restore();
  drawRimLights(ctx, u, t, e.phase);
}

function drawGunner(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;
  // twin cannons
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * u * 0.36, u * 0.42);
    ctx.rotate(side * 0.12);
    const cg = ctx.createLinearGradient(0, 0, 0, u * 0.55);
    cg.addColorStop(0, "#5a6178");
    cg.addColorStop(1, "#2c3145");
    ctx.fillStyle = cg;
    roundRect(ctx, -u * 0.1, 0, u * 0.2, u * 0.58, u * 0.06);
    ctx.fill();
    ctx.strokeStyle = "#c69e58";
    ctx.lineWidth = u * 0.04;
    ctx.stroke();
    ctx.fillStyle = "#1c1f2b";
    ctx.beginPath();
    ctx.arc(0, u * 0.58, u * 0.09, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  drawSaucerBase(ctx, u, "#b9c0d2", "#5d647c");
  // armor plate
  ctx.strokeStyle = "rgba(198, 158, 88, 0.8)";
  ctx.lineWidth = u * 0.05;
  ctx.beginPath();
  ctx.ellipse(0, u * 0.28, u * 0.7, u * 0.22, 0, 0, Math.PI);
  ctx.stroke();
  drawDome(ctx, u, "150, 165, 200");
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, u * 0.04, u * 0.6, Math.PI, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.02, u * 0.82, true, t, e.phase);
  // little helmet
  ctx.fillStyle = "rgba(90, 97, 120, 0.85)";
  ctx.beginPath();
  ctx.arc(0, -u * 0.28, u * 0.42, Math.PI, TAU);
  ctx.fill();
  ctx.strokeStyle = "#c69e58";
  ctx.lineWidth = u * 0.045;
  ctx.stroke();
  ctx.restore();
  drawRimLights(ctx, u, t, e.phase);
}

function drawDiver(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;
  const warning = e.state === 1;
  // pointed dive-ship facing down
  const body = new Path2D();
  body.moveTo(0, u * 1.22);
  body.quadraticCurveTo(u * 0.62, u * 0.62, u * 0.66, -u * 0.35);
  body.quadraticCurveTo(u * 0.4, -u * 0.78, 0, -u * 0.82);
  body.quadraticCurveTo(-u * 0.4, -u * 0.78, -u * 0.66, -u * 0.35);
  body.quadraticCurveTo(-u * 0.62, u * 0.62, 0, u * 1.22);
  body.closePath();
  const bg = ctx.createLinearGradient(-u * 0.6, -u * 0.8, u * 0.6, u * 1.2);
  bg.addColorStop(0, "#e2e6f2");
  bg.addColorStop(0.55, "#9aa2ba");
  bg.addColorStop(1, "#565d76");
  ctx.fillStyle = bg;
  ctx.fill(body);
  ctx.lineWidth = u * 0.06;
  ctx.strokeStyle = "#454b5e";
  ctx.stroke(body);
  // gold racing stripe
  ctx.strokeStyle = "#c69e58";
  ctx.lineWidth = u * 0.08;
  ctx.beginPath();
  ctx.moveTo(0, -u * 0.7);
  ctx.lineTo(0, u * 1.05);
  ctx.stroke();
  // side fins
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = "#7c5c28";
    ctx.beginPath();
    ctx.moveTo(u * 0.5, -u * 0.1);
    ctx.lineTo(u * 1.0, u * 0.28);
    ctx.lineTo(u * 0.58, u * 0.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // cockpit
  const cg = ctx.createRadialGradient(-u * 0.15, -u * 0.2, u * 0.05, 0, -u * 0.05, u * 0.5);
  cg.addColorStop(0, "rgba(255,255,255,0.6)");
  cg.addColorStop(1, "rgba(96, 120, 170, 0.85)");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, u * 0.46, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#e7d199";
  ctx.lineWidth = u * 0.05;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, u * 0.43, 0, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.1, u * 0.62, true, t, e.phase);
  ctx.restore();

  if (warning) {
    const pulse = 0.5 + 0.5 * Math.sin(t * 18);
    ctx.strokeStyle = `rgba(229, 130, 155, ${0.5 + pulse * 0.5})`;
    ctx.lineWidth = u * 0.09;
    ctx.beginPath();
    ctx.arc(0, u * 0.1, u * (1.15 + pulse * 0.18), 0, TAU);
    ctx.stroke();
  }
}

function drawBrute(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;
  // rim spikes
  ctx.fillStyle = "#c69e58";
  for (let i = -3; i <= 3; i++) {
    const x = (i / 3.4) * u * 1.1;
    ctx.beginPath();
    ctx.moveTo(x - u * 0.1, u * 0.42);
    ctx.lineTo(x, u * 0.72);
    ctx.lineTo(x + u * 0.1, u * 0.42);
    ctx.closePath();
    ctx.fill();
  }
  drawSaucerBase(ctx, u * 1.02, "#c3c9dc", "#565e78");
  // armor arcs
  ctx.strokeStyle = "rgba(198, 158, 88, 0.9)";
  ctx.lineWidth = u * 0.07;
  for (const yy of [0.12, 0.34] as const) {
    ctx.beginPath();
    ctx.ellipse(0, u * yy, u * 0.92, u * 0.3, 0, Math.PI * 1.08, Math.PI * 1.92);
    ctx.stroke();
  }
  // twin heavy cannons
  for (const side of [-1, 1] as const) {
    ctx.fillStyle = "#2c3145";
    roundRect(ctx, side * u * 0.5 - u * 0.13, u * 0.4, u * 0.26, u * 0.5, u * 0.07);
    ctx.fill();
    ctx.strokeStyle = "#c69e58";
    ctx.lineWidth = u * 0.045;
    ctx.stroke();
  }
  drawDome(ctx, u * 1.05, "165, 175, 205");
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, u * 0.04, u * 0.65, Math.PI, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.02, u * 0.88, true, t, e.phase);
  // viking-ish brass helmet
  ctx.fillStyle = "#8a6a34";
  ctx.beginPath();
  ctx.arc(0, -u * 0.3, u * 0.46, Math.PI, TAU);
  ctx.fill();
  ctx.fillStyle = "#f1e2b8";
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.ellipse(side * u * 0.42, -u * 0.42, u * 0.1, u * 0.24, side * 0.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  drawRimLights(ctx, u * 1.02, t, e.phase);
}

function drawBoss(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  const u = e.r;

  // regal aura
  const aura = ctx.createRadialGradient(0, u * 0.1, u * 0.4, 0, u * 0.1, u * 2.3);
  aura.addColorStop(0, "rgba(198, 158, 88, 0.2)");
  aura.addColorStop(0.6, "rgba(120, 60, 140, 0.16)");
  aura.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, u * 0.1, u * 2.3, 0, TAU);
  ctx.fill();

  // side engine nacelles + propellers
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * u * 1.28, u * 0.2);
    const ng = ctx.createLinearGradient(0, -u * 0.2, 0, u * 0.3);
    ng.addColorStop(0, "#f0d9a4");
    ng.addColorStop(1, "#8a6a34");
    ctx.fillStyle = ng;
    roundRect(ctx, -u * 0.2, -u * 0.18, u * 0.4, u * 0.5, u * 0.16);
    ctx.fill();
    ctx.strokeStyle = "#5a4420";
    ctx.lineWidth = u * 0.05;
    ctx.stroke();
    drawPropeller(ctx, 0, -u * 0.28, u * 0.9, t * 0.8 + e.phase);
    ctx.restore();
  }

  // main royal disc
  const dg = ctx.createLinearGradient(0, -u * 0.3, 0, u * 0.9);
  dg.addColorStop(0, "#5a3572");
  dg.addColorStop(0.55, "#38204c");
  dg.addColorStop(1, "#1d0f2c");
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.ellipse(0, u * 0.36, u * 1.58, u * 0.64, 0, 0, TAU);
  ctx.fill();
  ctx.lineWidth = u * 0.09;
  ctx.strokeStyle = "#c69e58";
  ctx.stroke();
  ctx.lineWidth = u * 0.03;
  ctx.strokeStyle = "rgba(248, 240, 214, 0.5)";
  ctx.beginPath();
  ctx.ellipse(0, u * 0.34, u * 1.42, u * 0.52, 0, 0, TAU);
  ctx.stroke();

  // glowing arch windows
  for (let i = -2; i <= 2; i++) {
    const x = i * u * 0.42;
    const wg = ctx.createLinearGradient(0, u * 0.28, 0, u * 0.52);
    wg.addColorStop(0, "#ffe9b0");
    wg.addColorStop(1, "#d98f3c");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(x, u * 0.42, u * 0.12, u * 0.16, 0, Math.PI, TAU);
    ctx.fill();
    ctx.fillRect(x - u * 0.12, u * 0.42, u * 0.24, u * 0.1);
  }

  // gold rivets
  for (let i = -4; i <= 4; i++) {
    blob(ctx, (i / 4.6) * u * 1.42, u * 0.62, u * 0.045, "#e7d199");
  }

  // dome base
  const rimG = ctx.createLinearGradient(0, -u, 0, u * 0.2);
  rimG.addColorStop(0, "#f3e3b4");
  rimG.addColorStop(0.5, "#c69e58");
  rimG.addColorStop(1, "#7c5c28");
  ctx.fillStyle = rimG;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, u * 0.94, 0, TAU);
  ctx.fill();

  // royal glass dome
  const glass = ctx.createRadialGradient(-u * 0.3, -u * 0.4, u * 0.1, 0, -u * 0.1, u * 0.86);
  glass.addColorStop(0, "rgba(255,255,255,0.55)");
  glass.addColorStop(0.5, "rgba(206, 178, 240, 0.4)");
  glass.addColorStop(1, "rgba(66, 38, 102, 0.85)");
  ctx.fillStyle = glass;
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, u * 0.84, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#e7d199";
  ctx.lineWidth = u * 0.05;
  ctx.stroke();

  // the Mouse Monarch
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, -u * 0.08, u * 0.81, 0, TAU);
  ctx.clip();
  drawMouseFace(ctx, 0, -u * 0.12, u * 0.66, true, t, e.phase);
  // monocle
  ctx.strokeStyle = "#f1e2b8";
  ctx.lineWidth = u * 0.035;
  ctx.beginPath();
  ctx.arc(u * 0.125, -u * 0.185, u * 0.15, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = "rgba(241, 226, 184, 0.7)";
  ctx.lineWidth = u * 0.02;
  ctx.beginPath();
  ctx.moveTo(u * 0.27, -u * 0.12);
  ctx.quadraticCurveTo(u * 0.4, u * 0.05, u * 0.34, u * 0.24);
  ctx.stroke();
  ctx.restore();

  // crown
  const cy = -u * 0.78 + Math.sin(t * 2.2) * u * 0.03;
  ctx.save();
  ctx.translate(0, cy);
  const cg = ctx.createLinearGradient(0, -u * 0.28, 0, u * 0.1);
  cg.addColorStop(0, "#fbeec2");
  cg.addColorStop(0.55, "#e0b95e");
  cg.addColorStop(1, "#9c783a");
  ctx.fillStyle = cg;
  ctx.strokeStyle = "#5a4420";
  ctx.lineWidth = u * 0.035;
  ctx.beginPath();
  ctx.moveTo(-u * 0.3, u * 0.06);
  ctx.lineTo(-u * 0.34, -u * 0.22);
  ctx.lineTo(-u * 0.14, -u * 0.06);
  ctx.lineTo(0, -u * 0.3);
  ctx.lineTo(u * 0.14, -u * 0.06);
  ctx.lineTo(u * 0.34, -u * 0.22);
  ctx.lineTo(u * 0.3, u * 0.06);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  blob(ctx, 0, -u * 0.12, u * 0.06, "#c9547a");
  blob(ctx, -u * 0.24, -u * 0.1, u * 0.04, "#8fd0c8");
  blob(ctx, u * 0.24, -u * 0.1, u * 0.04, "#8fd0c8");
  drawSparkle(ctx, u * 0.42, -u * 0.28, u * 0.1, "#f8f0d6", 0.9);
  ctx.restore();
}

export function drawEnemy(ctx: CanvasRenderingContext2D, e: Enemy, t: number): void {
  ctx.save();
  ctx.translate(e.x, e.y);
  ctx.rotate(e.rot);

  switch (e.kind) {
    case "scout":
      drawScout(ctx, e, t);
      break;
    case "weaver":
      drawWeaver(ctx, e, t);
      break;
    case "gunner":
      drawGunner(ctx, e, t);
      break;
    case "diver":
      drawDiver(ctx, e, t);
      break;
    case "brute":
      drawBrute(ctx, e, t);
      break;
    case "boss":
      drawBoss(ctx, e, t);
      break;
  }

  // hit flash (soft, never washes the artwork out)
  if (e.hitFlash > 0) {
    ctx.globalAlpha = Math.min(0.42, e.hitFlash * 5.2);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#fff3cf";
    ctx.beginPath();
    ctx.arc(0, 0, e.r * 1.12, 0, TAU);
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // mini hp bar for multi-hp foes
  if (e.maxHp > 1 && e.hp < e.maxHp && e.kind !== "boss") {
    const w = e.r * 1.7;
    const x = e.x - w / 2;
    const y = e.y - e.r * 1.28;
    ctx.fillStyle = "rgba(5,8,15,0.6)";
    roundRect(ctx, x - 1, y - 1, w + 2, 5, 3);
    ctx.fill();
    ctx.fillStyle = "#e5829b";
    roundRect(ctx, x, y, Math.max(2, (w * e.hp) / e.maxHp), 3, 2);
    ctx.fill();
  }
}

/* ----------------------------- projectiles ------------------------ */

export function drawBullet(ctx: CanvasRenderingContext2D, b: Bullet): void {
  ctx.save();
  ctx.translate(b.x, b.y);
  if (b.friendly) {
    ctx.rotate(Math.atan2(b.vy, b.vx) + Math.PI / 2);
    const r = b.r;
    // soft golden trail
    const trail = ctx.createLinearGradient(0, r * 3.8, 0, -r * 2.8);
    trail.addColorStop(0, "rgba(243, 201, 105, 0)");
    trail.addColorStop(0.55, "rgba(243, 201, 105, 0.5)");
    trail.addColorStop(1, "rgba(255, 251, 233, 0.95)");
    ctx.strokeStyle = trail;
    ctx.lineWidth = r * 1.55;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, r * 3.8);
    ctx.lineTo(0, -r * 2.7);
    ctx.stroke();
    // bright core dart
    ctx.strokeStyle = "#fffdf4";
    ctx.lineWidth = r * 0.6;
    ctx.beginPath();
    ctx.moveTo(0, r * 2.3);
    ctx.lineTo(0, -r * 2.5);
    ctx.stroke();
    // tip spark
    blob(ctx, 0, -r * 2.9, r * 0.8, "#ffffff");
  } else {
    const r = b.r;
    const g = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.5);
    g.addColorStop(0, "#fff1f4");
    g.addColorStop(0.35, "#ff9db4");
    g.addColorStop(0.72, "rgba(214, 69, 107, 0.85)");
    g.addColorStop(1, "rgba(214, 69, 107, 0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#ffe9ef";
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------ pickups --------------------------- */

export function drawPowerUp(ctx: CanvasRenderingContext2D, pu: PowerUp, t: number): void {
  const bob = Math.sin(t * 3.1 + pu.phase) * 3;
  const r = pu.r;
  ctx.save();
  ctx.translate(pu.x, pu.y + bob);

  const haloColor =
    pu.kind === "shield" ? "143, 208, 200" : pu.kind === "bomb" ? "229, 130, 155" : pu.kind === "fish" ? "241, 201, 105" : "231, 209, 153";
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.1);
  halo.addColorStop(0, `rgba(${haloColor}, 0.35)`);
  halo.addColorStop(1, `rgba(${haloColor}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.1 * (1 + Math.sin(t * 4 + pu.phase) * 0.08), 0, TAU);
  ctx.fill();

  // token
  const tg = ctx.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.15, 0, 0, r);
  tg.addColorStop(0, "#fdf7e3");
  tg.addColorStop(0.7, "#e7d199");
  tg.addColorStop(1, "#a87f3e");
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#6f5426";
  ctx.stroke();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 2.5, 0, TAU);
  ctx.stroke();

  // icon
  ctx.strokeStyle = "#214844";
  ctx.fillStyle = "#214844";
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  if (pu.kind === "weapon") {
    for (const a of [-0.34, 0, 0.34]) {
      ctx.save();
      ctx.rotate(a);
      roundRect(ctx, -r * 0.11, -r * 0.52, r * 0.22, r * 0.74, r * 0.1);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r * 0.16, -r * 0.42);
      ctx.lineTo(0, -r * 0.68);
      ctx.lineTo(r * 0.16, -r * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  } else if (pu.kind === "shield") {
    ctx.lineWidth = r * 0.16;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, TAU);
    ctx.stroke();
    blob(ctx, 0, 0, r * 0.14, "#214844");
  } else if (pu.kind === "bomb") {
    ctx.strokeStyle = "#8c2f52";
    ctx.lineWidth = r * 0.13;
    ctx.beginPath();
    for (let a = 0; a < TAU * 2.4; a += 0.2) {
      const rr = (a / (TAU * 2.4)) * r * 0.5;
      const x = Math.cos(a + t * 0.6) * rr;
      const y = Math.sin(a + t * 0.6) * rr;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.4);
    ctx.quadraticCurveTo(r * 0.42, -r * 0.62, r * 0.5, -r * 0.34);
    ctx.stroke();
  } else {
    // golden fish
    ctx.fillStyle = "#b5762f";
    ctx.beginPath();
    ctx.ellipse(-r * 0.06, 0, r * 0.42, r * 0.26, 0, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(r * 0.3, 0);
    ctx.lineTo(r * 0.58, -r * 0.24);
    ctx.lineTo(r * 0.58, r * 0.24);
    ctx.closePath();
    ctx.fill();
    blob(ctx, -r * 0.24, -r * 0.06, r * 0.06, "#1c1208");
  }

  // orbiting sparkle
  const a = t * 2.4 + pu.phase;
  drawSparkle(ctx, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, 3.2, "#f8f0d6", 0.9);
  ctx.restore();
}

/* ------------------------------ particles ------------------------- */

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle): void {
  const k = Math.max(0, p.life / p.maxLife);
  const progress = 1 - k;
  ctx.save();
  if (p.kind === "spark") {
    ctx.globalAlpha = k;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = p.size * k + 0.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
    ctx.stroke();
  } else if (p.kind === "ring") {
    ctx.globalAlpha = k * 0.9;
    ctx.strokeStyle = p.color;
    ctx.lineWidth = Math.max(0.5, p.size * 0.12 * k + 0.6);
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.15 + progress * 0.95), 0, TAU);
    ctx.stroke();
  } else if (p.kind === "smoke") {
    ctx.globalAlpha = k * 0.28;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size * (0.7 + progress * 1.7), 0, TAU);
    ctx.fill();
  } else if (p.kind === "star") {
    ctx.globalAlpha = k;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    drawSparkle(ctx, 0, 0, p.size * (0.5 + k * 0.7), p.color, k);
  } else {
    ctx.globalAlpha = k * 0.8;
    const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
    g.addColorStop(0, p.color);
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

/* ------------------------------- text ----------------------------- */

export function drawFloater(ctx: CanvasRenderingContext2D, f: Floater): void {
  const a = Math.max(0, Math.min(1, f.life / f.maxLife));
  ctx.save();
  ctx.globalAlpha = a;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = f.display
    ? `600 italic ${f.size}px "Cormorant Garamond", Georgia, serif`
    : `700 ${f.size}px Cinzel, "Times New Roman", serif`;
  ctx.shadowColor = "rgba(2,4,12,0.85)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = f.color;
  ctx.fillText(f.text, f.x, f.y);
  ctx.restore();
}

/* ----------------------------- small util ------------------------- */

export function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
