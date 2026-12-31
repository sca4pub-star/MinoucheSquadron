/* ------------------------------------------------------------------ */
/*  Whisker Squadron — framework-agnostic game engine                  */
/*  Owns simulation + canvas rendering; React only mirrors the HUD.    */
/* ------------------------------------------------------------------ */

import { audio } from "./audio";
import {
  type BannerData,
  type Bullet,
  type Enemy,
  type EnemyKind,
  type Floater,
  type GamePhase,
  type HudSnapshot,
  type LevelConfig,
  type Particle,
  type Player,
  type PowerKind,
  type PowerUp,
  type ShootingStar,
  type Star,
  levelConfig,
  levelSubtitle,
  levelTitle,
  loadSave,
  roman,
  writeSave,
} from "./config";
import {
  createBackground,
  drawBullet,
  drawEnemy,
  drawFloater,
  drawParticle,
  drawPlayer,
  drawPowerUp,
  drawShootingStars,
  drawStars,
} from "./sprites";

const TAU = Math.PI * 2;
const rand = (a: number, b: number): number => a + Math.random() * (b - a);
const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

export class GameEngine {
  canvas: HTMLCanvasElement | null = null;
  ctx: CanvasRenderingContext2D | null = null;
  bgCanvas: HTMLCanvasElement | null = null;

  w = 390;
  h = 780;
  dpr = 1;
  S = 1;

  phase: GamePhase = "menu";
  keys = new Set<string>();
  pointer = { x: 195, y: 560, active: false, touch: false, down: false };
  isTouch = false;

  player: Player;
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  ebullets: Bullet[] = [];
  particles: Particle[] = [];
  powerups: PowerUp[] = [];
  floaters: Floater[] = [];
  stars: Star[] = [];
  shootingStars: ShootingStar[] = [];

  score = 0;
  best = 0;
  kills = 0;
  games = 0;
  newBest = false;

  level = 1;
  cfg: LevelConfig = levelConfig(1);
  levelKills = 0;
  combo = 0;
  comboTimer = 0;
  boss: Enemy | null = null;

  spawnTimer = 1;
  menuSpawnTimer = 0.6;
  shootingStarTimer = 2.4;

  transition = false;
  transitionT = 0;
  pendingLevel = 1;

  banner: BannerData | null = null;
  bannerTimer = 0;

  time = 0;
  playTime = 0;
  shake = 0;
  flash = 0;
  flashColor = "255,255,255";
  hitstop = 0;

  private nextId = 1;
  private hudTimer = 0;
  private listeners = new Set<() => void>();
  hud: HudSnapshot;

  constructor() {
    const save = loadSave();
    this.best = save.best;
    this.games = save.games;
    this.player = this.makePlayer(this.w / 2, this.h * 0.82);
    this.initStars();
    if (typeof window !== "undefined" && window.matchMedia) {
      this.isTouch =
        window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
    }
    this.hud = this.buildHud();
  }

  /* --------------------------- store bridge ------------------------ */

  subscribe = (cb: () => void): (() => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };

  getSnapshot = (): HudSnapshot => this.hud;

  emit(): void {
    this.hud = this.buildHud();
    this.listeners.forEach((cb) => cb());
  }

  private buildHud(): HudSnapshot {
    return {
      phase: this.phase,
      score: this.score,
      best: this.best,
      newBest: this.newBest,
      level: this.level,
      levelTitle: levelTitle(this.level),
      lives: this.player.lives,
      maxLives: this.player.maxLives,
      weapon: this.player.weapon,
      maxWeapon: 3,
      bombs: this.player.bombs,
      maxBombs: this.player.maxBombs,
      shield: this.player.shield > 0,
      combo: this.combo,
      mult: 1 + Math.min(4, Math.floor(this.combo / 4)),
      levelKills: this.levelKills,
      levelQuota: this.cfg.quota,
      boss: this.boss ? { name: this.bossName(this.level), hp: Math.max(0, this.boss.hp), maxHp: this.boss.maxHp } : null,
      banner: this.banner,
      muted: audio.muted,
      kills: this.kills,
      timeSec: Math.floor(this.playTime),
      isTouch: this.isTouch,
    };
  }

  private bossName(level: number): string {
    return level % 10 === 0 ? "L'Empereur Souris" : "Le Roi Souris";
  }

  /* ---------------------------- lifecycle --------------------------- */

  attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d", { alpha: false });
  }

  resize(width: number, height: number): void {
    const w = Math.max(280, width);
    const h = Math.max(360, height);
    this.w = w;
    this.h = h;
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    if (this.canvas) {
      this.canvas.width = Math.floor(w * this.dpr);
      this.canvas.height = Math.floor(h * this.dpr);
    }
    this.S = clamp(Math.min(w, h) / 720, 0.6, 1.32);
    this.bgCanvas = createBackground(w, h, this.dpr);
    this.initStars();

    const p = this.player;
    p.r = 20 * this.S;
    p.speed = 352 * this.S;
    p.x = clamp(p.x, 26 * this.S, w - 26 * this.S);
    p.y = clamp(p.y, 66 * this.S, h - 18 * this.S);
    this.pointer.x = clamp(this.pointer.x, 0, w);
    this.pointer.y = clamp(this.pointer.y, 0, h);
  }

  private initStars(): void {
    const count = clamp(Math.floor((this.w * this.h) / 8200), 56, 168);
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h,
      z: rand(0.25, 1),
      r: rand(0.5, 1.7),
      tw: rand(0, TAU),
      speed: rand(5, 26),
    }));
  }

  /* --------------------------- game control ------------------------- */

  startGame(): void {
    audio.ensure();
    audio.play("ui");
    this.resetRun();
    this.phase = "playing";
    this.loadLevel(1);
    this.emit();
  }

  restart(): void {
    this.startGame();
  }

  backToMenu(): void {
    audio.play("ui");
    this.resetRun();
    this.phase = "menu";
    this.banner = null;
    this.emit();
  }

  togglePause(): void {
    if (this.phase === "playing") {
      this.phase = "paused";
      this.keys.clear();
      this.pointer.active = false;
      audio.play("ui");
    } else if (this.phase === "paused") {
      this.phase = "playing";
      audio.play("ui");
    }
    this.emit();
  }

  pauseIfPlaying(): void {
    if (this.phase === "playing") this.togglePause();
  }

  toggleMute(): void {
    audio.toggleMuted();
    this.emit();
  }

  useBomb(): void {
    if (this.phase !== "playing" || !this.player.alive || this.transition) return;
    const p = this.player;
    if (p.bombs <= 0) return;
    p.bombs -= 1;
    this.hitstop = 0.12;
    this.shake = 20;
    this.flash = 0.62;
    this.flashColor = "245, 226, 170";
    audio.play("bomb");

    this.particles.push({
      x: p.x, y: p.y, vx: 0, vy: 0, life: 0.55, maxLife: 0.55,
      size: Math.max(this.w, this.h) * 0.62, color: "#f1e2b8", kind: "ring",
      drag: 0, grav: 0, rot: 0, vrot: 0,
    });
    for (const b of this.ebullets) {
      b.dead = true;
      this.spawnBurst(b.x, b.y, 5 * this.S, "#f4b3c2", 3);
    }
    this.ebullets = [];
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.hp -= 7;
      e.hitFlash = 0.14;
      this.spawnBurst(e.x, e.y, e.r, "#f6d98a", 8);
      if (e.hp <= 0) this.killEnemy(e);
    }
    this.emit();
  }

  private resetRun(): void {
    this.score = 0;
    this.kills = 0;
    this.playTime = 0;
    this.newBest = false;
    this.level = 1;
    this.cfg = levelConfig(1);
    this.levelKills = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.boss = null;
    this.transition = false;
    this.transitionT = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.shake = 0;
    this.flash = 0;
    this.hitstop = 0;
    this.spawnTimer = 1;
    this.enemies = [];
    this.bullets = [];
    this.ebullets = [];
    this.particles = [];
    this.powerups = [];
    this.floaters = [];
    this.shootingStars = [];
    this.player = this.makePlayer(this.w / 2, this.h - Math.max(118, this.h * 0.15));
    this.pointer.x = this.player.x;
    this.pointer.y = this.player.y - 40;
    this.pointer.active = false;
    this.keys.clear();
  }

  private makePlayer(x: number, y: number): Player {
    return {
      x,
      y,
      vx: 0,
      vy: 0,
      r: 20 * this.S,
      speed: 352 * this.S,
      fireCd: 0.22,
      fireRate: 0.115,
      weapon: 1,
      bombs: 2,
      maxBombs: 4,
      shield: 0,
      lives: 3,
      maxLives: 3,
      invuln: 1.2,
      tilt: 0,
      alive: true,
      blinkSeed: rand(0, 4.6),
      muzzle: 0,
    };
  }

  private loadLevel(n: number): void {
    this.level = n;
    this.cfg = levelConfig(n);
    this.levelKills = 0;
    this.transition = false;
    this.transitionT = 0;
    this.boss = null;
    this.spawnTimer = this.cfg.isBoss ? 1.7 : 0.9;
    const boss = this.cfg.isBoss;
    this.banner = {
      nonce: this.nextId++ + Math.floor(Math.random() * 100000),
      kind: boss ? "boss" : "level",
      title: boss ? this.bossName(n).toUpperCase() : `LEVEL ${roman(n)}`,
      subtitle: boss ? levelSubtitle(n) : levelTitle(n),
    };
    this.bannerTimer = 2.8;
    audio.play(boss ? "boss" : "level");
  }

  /* ------------------------------ update ---------------------------- */

  update(rawDt: number): void {
    const dt = Math.min(0.033, Math.max(0, rawDt));
    this.time += dt;

    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 48);
    if (this.flash > 0) this.flash = Math.max(0, this.flash - dt * 1.5);
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0 && this.banner) {
        this.banner = null;
        this.emit();
      }
    }

    this.updateShootingStars(dt);
    this.updateParticles(dt);
    this.updateFloaters(dt);

    if (this.phase === "menu") {
      this.updateMenuAmbient(dt);
      this.hudTimer += dt;
      if (this.hudTimer > 0.5) {
        this.hudTimer = 0;
        this.emit();
      }
      return;
    }
    if (this.phase === "paused") return;
    if (this.phase === "gameover") {
      this.hudTimer += dt;
      if (this.hudTimer > 0.3) {
        this.hudTimer = 0;
        this.emit();
      }
      return;
    }

    // playing
    let simDt = dt;
    if (this.hitstop > 0) {
      this.hitstop -= dt;
      simDt = dt * 0.12;
    }
    this.playTime += dt;

    this.updatePlayer(simDt, dt);
    this.updateDirector(simDt);
    this.updateEnemies(simDt);
    this.updateBullets(simDt);
    this.updatePowerUps(simDt);
    this.handleCollisions();
    this.updateCombo(dt);
    this.cleanup();

    this.hudTimer += dt;
    if (this.hudTimer >= 0.12) {
      this.hudTimer = 0;
      this.emit();
    }
  }

  private updateMenuAmbient(dt: number): void {
    const p = this.player;
    p.tilt = Math.sin(this.time * 0.9) * 0.07;
    this.menuSpawnTimer -= dt;
    if (this.menuSpawnTimer <= 0 && this.enemies.length < 5) {
      this.spawnEnemy("scout");
      this.menuSpawnTimer = rand(1.4, 2.8);
    }
    for (const e of this.enemies) {
      e.age += dt;
      e.y += e.vy * 0.55 * dt;
      e.x = e.baseX + Math.sin(e.age * 1.5 + e.phase) * 22 * this.S;
      e.rot = Math.sin(e.age * 2 + e.phase) * 0.1;
      if (e.y > this.h + 46) {
        e.y = -40;
        e.baseX = rand(40, this.w - 40);
        e.x = e.baseX;
      }
    }
  }

  private updatePlayer(dt: number, rawDt: number): void {
    const p = this.player;
    if (!p.alive) return;
    p.invuln = Math.max(0, p.invuln - rawDt);
    p.muzzle = Math.max(0, p.muzzle - rawDt * 6);
    p.fireCd -= dt;

    let mx = 0;
    let my = 0;
    if (this.keys.has("ArrowLeft") || this.keys.has("KeyA")) mx -= 1;
    if (this.keys.has("ArrowRight") || this.keys.has("KeyD")) mx += 1;
    if (this.keys.has("ArrowUp") || this.keys.has("KeyW")) my -= 1;
    if (this.keys.has("ArrowDown") || this.keys.has("KeyS")) my += 1;

    if (mx !== 0 || my !== 0) {
      const len = Math.hypot(mx, my) || 1;
      mx /= len;
      my /= len;
      p.x += mx * p.speed * dt;
      p.y += my * p.speed * dt;
      p.tilt += (clamp(mx, -1, 1) - p.tilt) * Math.min(1, dt * 12);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
    } else if (this.pointer.active) {
      const tx = this.pointer.x;
      const ty = this.pointer.touch ? this.pointer.y - 74 * this.S : this.pointer.y;
      const k = Math.min(1, dt * 15);
      const dx = tx - p.x;
      const dy = ty - p.y;
      p.x += dx * k;
      p.y += dy * k;
      p.tilt += (clamp(dx / (p.r * 6), -1, 1) - p.tilt) * Math.min(1, dt * 10);
    } else {
      p.tilt += (0 - p.tilt) * Math.min(1, dt * 8);
    }

    const m = 22 * this.S;
    p.x = clamp(p.x, m, this.w - m);
    p.y = clamp(p.y, 62 * this.S, this.h - 16 * this.S);

    if (p.fireCd <= 0) {
      this.firePlayer();
      p.fireCd = p.fireRate;
    }
  }

  private firePlayer(): void {
    const p = this.player;
    const noseY = p.y - p.r * 1.4;
    const patterns: Array<{ dx: number; a: number }> =
      p.weapon === 1
        ? [{ dx: 0, a: 0 }]
        : p.weapon === 2
          ? [
              { dx: -p.r * 0.55, a: 0 },
              { dx: p.r * 0.55, a: 0 },
            ]
          : [
              { dx: 0, a: 0 },
              { dx: -p.r * 0.62, a: -0.17 },
              { dx: p.r * 0.62, a: 0.17 },
              { dx: -p.r * 0.34, a: 0.05 },
              { dx: p.r * 0.34, a: -0.05 },
            ];
    const speed = 780 * this.S;
    for (const pat of patterns) {
      const angle = -Math.PI / 2 + pat.a;
      this.bullets.push({
        x: p.x + pat.dx,
        y: noseY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 3.6 * this.S,
        dmg: 1,
        friendly: true,
        kind: "dart",
        life: 1.5,
        dead: false,
      });
    }
    p.muzzle = 1;
    this.spawnMuzzle(p.x, noseY);
    audio.play("shoot");
  }

  /* ---------------------------- director ---------------------------- */

  private updateDirector(dt: number): void {
    if (this.transition) {
      this.transitionT -= dt;
      if (this.transitionT <= 0) {
        this.transition = false;
        this.loadLevel(this.pendingLevel);
      }
      return;
    }

    if (this.cfg.isBoss) {
      if (!this.boss && this.spawnTimer > 0) {
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) this.spawnBoss();
      }
      return;
    }

    if (this.levelKills >= this.cfg.quota) {
      this.completeLevel();
      return;
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0 && this.enemies.length < this.cfg.maxConcurrent) {
      this.spawnEnemy(this.pickKind());
      this.spawnTimer = this.cfg.spawnInterval * rand(0.72, 1.28);
    }
  }

  private pickKind(): EnemyKind {
    const L = this.level;
    const weights: Array<[EnemyKind, number]> = [
      ["scout", Math.max(3.1, 9 - L * 0.55)],
      ["weaver", 2 + L * 0.55],
    ];
    if (L >= 2) {
      weights.push(["gunner", 1.1 + L * 0.42]);
      weights.push(["diver", 0.9 + L * 0.4]);
    }
    if (L >= 4) weights.push(["brute", 0.6 + Math.floor((L - 2) / 2) * 0.55]);
    const total = weights.reduce((s, [, w]) => s + w, 0);
    let roll = Math.random() * total;
    for (const [kind, w] of weights) {
      roll -= w;
      if (roll <= 0) return kind;
    }
    return "scout";
  }

  private spawnEnemy(kind: EnemyKind, x?: number, y?: number): Enemy {
    const S = this.S;
    const L = this.level;
    const cm = this.cfg.speedMul;
    const hb = this.cfg.hpBonus;
    const e: Enemy = {
      id: this.nextId++,
      kind,
      x: 0,
      y: y ?? -44 - rand(0, 26),
      baseX: 0,
      vx: 0,
      vy: 80 * S,
      r: 16 * S,
      hp: 1,
      maxHp: 1,
      age: rand(0, 3),
      phase: rand(0, TAU),
      score: 100,
      fireCd: rand(1.1, 2.1),
      fireInterval: 2,
      hitFlash: 0,
      state: 0,
      stateT: 0,
      anchorY: 0,
      rot: 0,
      dead: false,
      variant: Math.floor(rand(0, 3)),
    };

    switch (kind) {
      case "scout":
        e.r = 15 * S;
        e.hp = 1 + (L >= 4 ? hb : 0);
        e.vy = rand(74, 104) * S * cm;
        e.score = 100;
        break;
      case "weaver":
        e.r = 15.5 * S;
        e.hp = 1 + hb;
        e.vy = rand(66, 84) * S * cm;
        e.score = 150;
        break;
      case "gunner":
        e.r = 18.5 * S;
        e.hp = 2 + hb;
        e.vy = rand(52, 64) * S * cm;
        e.score = 250;
        e.fireInterval = this.cfg.shooterInterval * rand(0.9, 1.25);
        break;
      case "diver":
        e.r = 16.5 * S;
        e.hp = 1 + hb;
        e.vy = rand(88, 110) * S * cm;
        e.score = 200;
        e.anchorY = rand(this.h * 0.15, this.h * 0.29);
        break;
      case "brute":
        e.r = 27 * S;
        e.hp = 6 + hb * 2;
        e.vy = rand(30, 38) * S * cm;
        e.score = 400;
        e.fireInterval = 2.3 * rand(0.9, 1.2);
        break;
      case "boss":
        break;
    }
    e.maxHp = e.hp;
    e.x = x ?? rand(34 * S, this.w - 34 * S);
    e.baseX = e.x;
    this.enemies.push(e);
    return e;
  }

  private spawnBoss(): void {
    const S = this.S;
    const r = clamp(54 * S, 40, Math.min(this.w * 0.17, 86));
    const hp = 42 + this.level * 12;
    const e = this.spawnEnemy("boss", this.w / 2, -r * 1.5);
    e.r = r;
    e.hp = hp;
    e.maxHp = hp;
    e.vy = 105 * S;
    e.score = 5000 + this.level * 250;
    e.fireInterval = Math.max(1.05, 1.7 - this.level * 0.05);
    e.fireCd = 2.1;
    this.boss = e;
  }

  /* --------------------------- enemy behaviour ---------------------- */

  private updateEnemies(dt: number): void {
    const p = this.player;
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.age += dt;
      e.hitFlash = Math.max(0, e.hitFlash - dt);

      switch (e.kind) {
        case "scout":
          e.y += e.vy * dt;
          e.x = e.baseX + Math.sin(e.age * 1.7 + e.phase) * 16 * this.S;
          e.rot = Math.sin(e.age * 2.1 + e.phase) * 0.12;
          break;
        case "weaver":
          e.y += e.vy * dt;
          e.x = e.baseX + Math.sin(e.age * 2.3 + e.phase) * 78 * this.S;
          e.rot = Math.cos(e.age * 2.3 + e.phase) * 0.22;
          break;
        case "gunner": {
          if (e.anchorY === 0) e.anchorY = rand(this.h * 0.13, this.h * 0.3);
          if (e.y < e.anchorY) {
            e.y += e.vy * dt;
          } else {
            e.y = e.anchorY + Math.sin(e.age * 1.4 + e.phase) * 8 * this.S;
            e.x = e.baseX + Math.sin(e.age * 0.85 + e.phase) * 58 * this.S;
          }
          e.rot = Math.sin(e.age * 1.2) * 0.06;
          e.fireCd -= dt;
          if (e.fireCd <= 0 && e.y > 10 && e.y < this.h * 0.62) {
            this.enemyFire(e);
            e.fireCd = e.fireInterval;
          }
          break;
        }
        case "diver": {
          if (e.state === 0) {
            e.y += e.vy * dt;
            e.x += (e.baseX - e.x) * Math.min(1, dt * 3);
            if (e.y >= e.anchorY) {
              e.state = 1;
              e.stateT = 0.72;
            }
          } else if (e.state === 1) {
            e.stateT -= dt;
            e.x = e.baseX + Math.sin(e.age * 32) * 1.6;
            if (e.stateT <= 0) {
              e.state = 2;
              const dx = p.x - e.x;
              const dy = Math.max(140, p.y - e.y);
              const sp = 445 * this.S * this.cfg.speedMul;
              const d = Math.hypot(dx, dy) || 1;
              e.vx = (dx / d) * sp;
              e.vy = (dy / d) * sp;
              audio.play("eshoot");
            }
          } else {
            e.x += e.vx * dt;
            e.y += e.vy * dt;
            e.rot = Math.atan2(e.vy, e.vx) - Math.PI / 2;
          }
          break;
        }
        case "brute": {
          if (e.anchorY === 0) e.anchorY = rand(this.h * 0.12, this.h * 0.22);
          if (e.y < e.anchorY) {
            e.y += e.vy * dt;
          } else {
            e.y = e.anchorY + Math.sin(e.age * 0.9 + e.phase) * 10 * this.S;
            e.x = e.baseX + Math.sin(e.age * 0.6 + e.phase) * 42 * this.S;
          }
          e.fireCd -= dt;
          if (e.fireCd <= 0 && e.y > 10) {
            this.enemyFire(e);
            e.fireCd = e.fireInterval;
          }
          break;
        }
        case "boss": {
          const targetY = clamp(this.h * 0.27, 118, 252);
          if (e.y < targetY) {
            e.y += e.vy * dt;
          } else {
            e.y = targetY + Math.sin(e.age * 1.1) * 8 * this.S;
            e.x = this.w / 2 + Math.sin(e.age * 0.55) * this.w * 0.3;
          }
          e.rot = Math.sin(e.age * 0.8) * 0.04;
          e.fireCd -= dt;
          if (e.fireCd <= 0 && e.y > 0) {
            this.bossAttack(e);
            e.fireCd = e.fireInterval;
          }
          break;
        }
      }

      if (e.kind === "diver" && e.state === 2 && (e.y > this.h + 60 || e.x < -70 || e.x > this.w + 70)) {
        e.dead = true;
      } else if (e.kind !== "boss" && e.kind !== "diver" && e.y > this.h + 52) {
        e.dead = true;
      }
      e.x = clamp(e.x, -90, this.w + 90);
    }
  }

  private spawnEBullet(x: number, y: number, vx: number, vy: number, r: number): void {
    this.ebullets.push({
      x, y, vx, vy, r, dmg: 1, friendly: false, kind: "orb", life: 7, dead: false,
    });
  }

  private enemyFire(e: Enemy): void {
    const p = this.player;
    const speed = (200 + this.level * 5) * this.S;
    if (e.kind === "gunner") {
      if (this.level >= 4 && Math.random() < 0.55) {
        const a = Math.atan2(p.y - e.y, p.x - e.x) + rand(-0.07, 0.07);
        this.spawnEBullet(e.x, e.y + e.r * 0.42, Math.cos(a) * speed, Math.sin(a) * speed, 6 * this.S);
      } else {
        const a = Math.PI / 2 + rand(-0.1, 0.1);
        this.spawnEBullet(e.x, e.y + e.r * 0.5, Math.cos(a) * speed, Math.sin(a) * speed, 6 * this.S);
      }
      audio.play("eshoot");
    } else if (e.kind === "brute") {
      for (const off of [-0.3, 0, 0.3]) {
        const a = Math.PI / 2 + off;
        this.spawnEBullet(e.x, e.y + e.r * 0.4, Math.cos(a) * speed * 0.92, Math.sin(a) * speed * 0.92, 6.5 * this.S);
      }
      audio.play("eshoot");
    }
  }

  private bossAttack(e: Enemy): void {
    const p = this.player;
    const cycle = e.variant % 3;
    e.variant += 1;
    if (cycle === 0) {
      const n = 9 + Math.floor(this.level / 5) * 2;
      const sp = (150 + this.level * 3) * this.S;
      for (let i = 0; i < n; i++) {
        const a = Math.PI * (0.16 + 0.68 * (n === 1 ? 0.5 : i / (n - 1)));
        this.spawnEBullet(e.x, e.y + e.r * 0.55, Math.cos(a) * sp, Math.sin(a) * sp, 6.5 * this.S);
      }
    } else if (cycle === 1) {
      const base = Math.atan2(p.y - e.y, p.x - e.x);
      const sp = (214 + this.level * 4) * this.S;
      for (let i = -2; i <= 2; i++) {
        const a = base + i * 0.11;
        this.spawnEBullet(e.x, e.y + e.r * 0.5, Math.cos(a) * sp, Math.sin(a) * sp, 6 * this.S);
      }
    } else if (this.enemies.length < this.cfg.maxConcurrent + 3) {
      this.spawnEnemy("scout", e.x - e.r * 0.85, e.y + e.r * 0.35);
      this.spawnEnemy("weaver", e.x + e.r * 0.85, e.y + e.r * 0.35);
    } else {
      const sp = 170 * this.S;
      for (let i = -3; i <= 3; i++) {
        const a = Math.PI / 2 + i * 0.16;
        this.spawnEBullet(e.x, e.y + e.r * 0.5, Math.cos(a) * sp, Math.sin(a) * sp, 6 * this.S);
      }
    }
    audio.play("eshoot");
  }

  /* ----------------------------- bullets ---------------------------- */

  private updateBullets(dt: number): void {
    for (const b of this.bullets) {
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0 || b.y < -40 || b.y > this.h + 40 || b.x < -40 || b.x > this.w + 40) b.dead = true;
    }
    for (const b of this.ebullets) {
      b.life -= dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.life <= 0 || b.y < -40 || b.y > this.h + 40 || b.x < -40 || b.x > this.w + 40) b.dead = true;
    }
  }

  private updatePowerUps(dt: number): void {
    for (const pu of this.powerups) {
      pu.age += dt;
      pu.y += pu.vy * dt;
      pu.x += Math.sin(pu.age * 2.1 + pu.phase) * 20 * dt;
      if (pu.y > this.h + 30) pu.dead = true;
    }
  }

  /* ---------------------------- collisions -------------------------- */

  private handleCollisions(): void {
    const p = this.player;

    for (const b of this.bullets) {
      if (b.dead) continue;
      for (const e of this.enemies) {
        if (e.dead) continue;
        const rr = b.r + e.r * 0.92;
        const dx = b.x - e.x;
        const dy = b.y - e.y;
        if (dx * dx + dy * dy <= rr * rr) {
          b.dead = true;
          e.hp -= b.dmg;
          e.hitFlash = 0.06;
          this.spawnHitSparks(b.x, b.y);
          if (e.hp <= 0) this.killEnemy(e);
          break;
        }
      }
    }

    if (!p.alive || p.invuln > 0) return;

    for (const b of this.ebullets) {
      if (b.dead) continue;
      const rr = b.r + p.r * 0.72;
      const dx = b.x - p.x;
      const dy = b.y - p.y;
      if (dx * dx + dy * dy <= rr * rr) {
        b.dead = true;
        this.damagePlayer();
        break;
      }
    }
    if (!p.alive || p.invuln > 0) return;

    for (const e of this.enemies) {
      if (e.dead) continue;
      const rr = p.r * 0.82 + e.r * 0.82;
      const dx = e.x - p.x;
      const dy = e.y - p.y;
      if (dx * dx + dy * dy <= rr * rr) {
        if (e.kind !== "boss") this.killEnemy(e, true);
        this.damagePlayer();
        break;
      }
    }
    if (!p.alive) return;

    for (const pu of this.powerups) {
      if (pu.dead) continue;
      const rr = p.r + pu.r + 8 * this.S;
      const dx = pu.x - p.x;
      const dy = pu.y - p.y;
      if (dx * dx + dy * dy <= rr * rr) {
        pu.dead = true;
        this.collectPower(pu);
      }
    }
  }

  private damagePlayer(): void {
    const p = this.player;
    if (p.shield > 0) {
      p.shield = 0;
      p.invuln = 1.35;
      this.shake = 10;
      this.spawnRing(p.x, p.y, "#8fd0c8", p.r * 2.6);
      this.addFloater(p.x, p.y - p.r * 1.7, "AEGIS HOLD", "#8fd0c8", 20, false);
      audio.play("power");
      this.emit();
      return;
    }
    p.lives -= 1;
    p.weapon = Math.max(1, p.weapon - 1);
    p.invuln = 2.2;
    this.shake = 17;
    this.flash = 0.55;
    this.flashColor = "224, 72, 104";
    this.hitstop = 0.08;
    this.combo = 0;
    this.comboTimer = 0;
    this.explosion(p.x, p.y, "scout", false);
    audio.play("hit");
    if (p.lives <= 0) {
      p.alive = false;
      this.gameOver();
    }
    this.emit();
  }

  private killEnemy(e: Enemy, crashed = false): void {
    if (e.dead) return;
    e.dead = true;
    this.kills += 1;
    if (!this.cfg.isBoss) this.levelKills += 1;

    this.combo += 1;
    this.comboTimer = 2.6;
    const mult = 1 + Math.min(4, Math.floor(this.combo / 4));
    const pts = e.score * mult;
    this.score += pts;

    this.addFloater(
      e.x,
      e.y - e.r * 0.5,
      `+${pts}`,
      mult > 1 ? "#f6d98a" : "#f1e2b8",
      e.kind === "boss" ? 36 : 17,
      false
    );
    this.explosion(e.x, e.y, e.kind, e.kind === "brute" || e.kind === "boss");
    if (e.kind === "brute" || e.kind === "boss") {
      this.shake = Math.max(this.shake, e.kind === "boss" ? 22 : 10);
      audio.play("bigExplode");
    } else {
      audio.play("explode");
    }

    if (!crashed) this.maybeDrop(e);
    if (e.kind === "boss") {
      this.boss = null;
      this.completeLevel();
    }
    this.emit();
  }

  private maybeDrop(e: Enemy): void {
    if (e.kind === "boss") {
      this.spawnPower("weapon", e.x - e.r * 0.72, e.y);
      this.spawnPower("shield", e.x, e.y + 8);
      this.spawnPower("bomb", e.x + e.r * 0.72, e.y);
      for (let i = 0; i < 3; i++) {
        this.spawnPower("fish", e.x + rand(-46, 46) * this.S, e.y + rand(-16, 26) * this.S);
      }
      return;
    }
    const chance =
      e.kind === "scout" ? 0.07 :
      e.kind === "weaver" ? 0.1 :
      e.kind === "gunner" ? 0.16 :
      e.kind === "diver" ? 0.12 : 0.6;
    if (Math.random() < chance) {
      const roll = Math.random();
      const kind: PowerKind = roll < 0.4 ? "weapon" : roll < 0.64 ? "shield" : roll < 0.86 ? "bomb" : "fish";
      this.spawnPower(kind, e.x, e.y);
    } else if (Math.random() < 0.07) {
      this.spawnPower("fish", e.x, e.y);
    }
  }

  private spawnPower(kind: PowerKind, x: number, y: number): void {
    this.powerups.push({
      id: this.nextId++,
      kind,
      x: clamp(x, 24, this.w - 24),
      y,
      vy: 58 * this.S,
      r: 15 * this.S,
      age: 0,
      phase: rand(0, TAU),
      dead: false,
    });
  }

  private collectPower(pu: PowerUp): void {
    const p = this.player;
    if (pu.kind === "weapon") {
      if (p.weapon < 3) {
        p.weapon += 1;
        this.addFloater(p.x, p.y - p.r * 1.8, p.weapon === 2 ? "TWIN WHISKERS" : "TRIPLE STAR", "#f1e2b8", 22, false);
      } else {
        this.score += 300;
        this.addFloater(p.x, p.y - p.r * 1.6, "+300", "#e7d199", 18, false);
      }
    } else if (pu.kind === "shield") {
      p.shield = 1;
      this.addFloater(p.x, p.y - p.r * 1.8, "AEGIS", "#8fd0c8", 22, false);
    } else if (pu.kind === "bomb") {
      if (p.bombs < p.maxBombs) {
        p.bombs += 1;
        this.addFloater(p.x, p.y - p.r * 1.8, "CATNIP BOMB +1", "#f4b3c2", 20, false);
      } else {
        this.score += 300;
        this.addFloater(p.x, p.y - p.r * 1.6, "+300", "#e7d199", 18, false);
      }
    } else {
      this.score += 500;
      this.addFloater(p.x, p.y - p.r * 1.6, "+500 GOLD FISH", "#f6d98a", 19, false);
    }
    this.spawnRing(pu.x, pu.y, "#f1e2b8", pu.r * 2.3);
    for (let i = 0; i < 10; i++) {
      const a = rand(0, TAU);
      const sp = rand(40, 170) * this.S;
      this.particles.push({
        x: pu.x, y: pu.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.35, 0.7), maxLife: 0.7, size: rand(3, 6) * this.S,
        color: "#f6d98a", kind: "star", drag: 2.4, grav: 0, rot: rand(0, TAU), vrot: rand(-6, 6),
      });
    }
    audio.play("power");
    this.emit();
  }

  private updateCombo(dt: number): void {
    if (this.comboTimer > 0) {
      this.comboTimer -= dt;
      if (this.comboTimer <= 0) this.combo = 0;
    }
  }

  private completeLevel(): void {
    if (this.transition || this.phase !== "playing") return;
    this.transition = true;
    this.transitionT = 2.9;
    this.pendingLevel = this.level + 1;
    const bonus = 250 * this.level + (this.cfg.isBoss ? 2500 : 0);
    this.score += bonus;
    this.addFloater(
      this.w / 2,
      this.h * 0.38,
      this.cfg.isBoss ? "THE MONARCH IS UNSEATED" : "LEVEL CLEARED",
      "#f1e2b8",
      42,
      true
    );
    this.addFloater(this.w / 2, this.h * 0.38 + 46, `+${bonus} BONUS`, "#e7d199", 22, false);
    audio.play("level");

    for (let i = 0; i < 7; i++) {
      this.explosion(rand(this.w * 0.14, this.w * 0.86), rand(this.h * 0.14, this.h * 0.52), i % 2 ? "brute" : "scout", true);
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.dead = true;
      this.spawnBurst(e.x, e.y, e.r * 0.8, "#e7d199", 10);
    }
    this.boss = null;
    for (const b of this.ebullets) {
      b.dead = true;
    }
    this.ebullets = [];
    this.emit();
  }

  private gameOver(): void {
    this.phase = "gameover";
    this.newBest = this.score > this.best;
    if (this.newBest) this.best = this.score;
    this.games += 1;
    writeSave({ best: this.best, games: this.games });
    this.shake = 26;
    this.flash = 0.8;
    this.flashColor = "255, 214, 170";
    this.explosion(this.player.x, this.player.y, "boss", true);
    this.explosion(this.player.x, this.player.y, "brute", true);
    audio.play("bigExplode");
    window.setTimeout(() => audio.play("gameover"), 350);
    this.emit();
  }

  /* ---------------------------- particles --------------------------- */

  private addParticle(p: Particle): void {
    if (this.particles.length < 430) this.particles.push(p);
  }

  private spawnHitSparks(x: number, y: number): void {
    const colors = ["#f6d98a", "#fff3cf", "#e7d199"];
    for (let i = 0; i < 7; i++) {
      const a = rand(0, TAU);
      const sp = rand(60, 260) * this.S;
      this.addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.18, 0.42), maxLife: 0.42, size: rand(1.4, 3) * this.S,
        color: colors[i % colors.length], kind: "spark", drag: 3.2, grav: 60, rot: 0, vrot: 0,
      });
    }
  }

  private spawnMuzzle(x: number, y: number): void {
    for (let i = 0; i < 3; i++) {
      this.addParticle({
        x: x + rand(-4, 4), y, vx: rand(-24, 24), vy: rand(-160, -60) * this.S,
        life: 0.14, maxLife: 0.14, size: rand(1.6, 2.8) * this.S,
        color: "#fff3cf", kind: "spark", drag: 2, grav: 0, rot: 0, vrot: 0,
      });
    }
  }

  private spawnBurst(x: number, y: number, scale: number, color: string, n: number): void {
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const sp = rand(50, 240) * (scale / (20 * this.S || 1)) * this.S;
      this.addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.3, 0.7), maxLife: 0.7, size: rand(1.6, 3.4) * this.S,
        color, kind: "spark", drag: 2.6, grav: 40, rot: 0, vrot: 0,
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, size: number): void {
    this.addParticle({
      x, y, vx: 0, vy: 0, life: 0.5, maxLife: 0.5, size, color,
      kind: "ring", drag: 0, grav: 0, rot: 0, vrot: 0,
    });
  }

  private explosion(x: number, y: number, kind: EnemyKind | "player", big: boolean): void {
    const S = this.S;
    const n = big ? 48 : kind === "brute" ? 30 : 18;
    const palette =
      kind === "boss"
        ? ["#f6d98a", "#f1e2b8", "#e5829b", "#c9547a", "#8fd0c8"]
        : ["#f6d98a", "#e7d199", "#e5829b", "#fff3cf"];
    for (let i = 0; i < n; i++) {
      const a = rand(0, TAU);
      const sp = rand(40, big ? 380 : 260) * S;
      this.addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        life: rand(0.32, big ? 0.95 : 0.62), maxLife: 0.95,
        size: rand(1.6, big ? 4.4 : 3.2) * S,
        color: palette[i % palette.length], kind: "spark", drag: 2.4, grav: 70, rot: 0, vrot: 0,
      });
    }
    for (let i = 0; i < (big ? 14 : 7); i++) {
      const a = rand(0, TAU);
      const sp = rand(20, 110) * S;
      this.addParticle({
        x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30,
        life: rand(0.5, 1.1), maxLife: 1.1, size: rand(8, 18) * S,
        color: "rgba(120, 124, 150, 0.5)", kind: "smoke", drag: 2, grav: -26, rot: 0, vrot: 0,
      });
    }
    this.spawnRing(x, y, big ? "#f1e2b8" : "#f0a8bc", (big ? 120 : 48) * S);
    if (big) this.spawnRing(x, y, "#e5829b", 84 * S);
    for (let i = 0; i < (big ? 10 : 4); i++) {
      const a = rand(0, TAU);
      const d = rand(6, 40) * S;
      this.addParticle({
        x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, vx: rand(-30, 30), vy: rand(-50, -10),
        life: rand(0.5, 1), maxLife: 1, size: rand(4, 8) * S,
        color: "#f6d98a", kind: "star", drag: 1.6, grav: 10, rot: rand(0, TAU), vrot: rand(-5, 5),
      });
    }
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const d = Math.exp(-p.drag * dt);
      p.vx *= d;
      p.vy = p.vy * d + p.grav * dt;
      p.rot += p.vrot * dt;
    }
  }

  private addFloater(x: number, y: number, text: string, color: string, size: number, display: boolean): void {
    this.floaters.push({
      x, y, vy: -34 * this.S, life: display ? 1.9 : 0.95, maxLife: display ? 1.9 : 0.95,
      text, color, size: size * Math.max(0.82, this.S), display,
    });
  }

  private updateFloaters(dt: number): void {
    for (const f of this.floaters) {
      f.life -= dt;
      f.y += f.vy * dt;
      f.vy *= Math.exp(-1.4 * dt);
    }
  }

  private updateShootingStars(dt: number): void {
    this.shootingStarTimer -= dt;
    if (this.shootingStarTimer <= 0) {
      this.shootingStars.push({
        x: rand(this.w * 0.25, this.w * 1.05),
        y: rand(-20, this.h * 0.2),
        vx: rand(-320, -160),
        vy: rand(150, 260),
        life: 0.9,
        maxLife: 0.9,
      });
      this.shootingStarTimer = rand(2.6, 7);
    }
    for (const s of this.shootingStars) {
      s.life -= dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
    }
    this.shootingStars = this.shootingStars.filter((s) => s.life > 0);
  }

  private cleanup(): void {
    this.bullets = this.bullets.filter((b) => !b.dead);
    this.ebullets = this.ebullets.filter((b) => !b.dead);
    this.enemies = this.enemies.filter((e) => !e.dead);
    this.powerups = this.powerups.filter((p) => !p.dead);
    this.particles = this.particles.filter((p) => p.life > 0);
    this.floaters = this.floaters.filter((f) => f.life > 0);
    if (this.boss && this.boss.dead) this.boss = null;
  }

  /* ----------------------------- rendering -------------------------- */

  render(): void {
    const ctx = this.ctx;
    if (!ctx) return;
    const { w, h } = this;
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    if (this.bgCanvas) ctx.drawImage(this.bgCanvas, 0, 0, w, h);
    else {
      ctx.fillStyle = "#0a0e20";
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate(rand(-this.shake, this.shake) * 0.5, rand(-this.shake, this.shake) * 0.5);
    }

    drawStars(ctx, this.stars, this.time);
    drawShootingStars(ctx, this.shootingStars);

    for (const pu of this.powerups) drawPowerUp(ctx, pu, this.time);
    for (const e of this.enemies) drawEnemy(ctx, e, this.time);
    for (const b of this.bullets) drawBullet(ctx, b);
    for (const b of this.ebullets) drawBullet(ctx, b);
    if (this.player.alive && (this.phase === "playing" || this.phase === "paused")) {
      drawPlayer(ctx, this.player, this.time);
    }
    for (const p of this.particles) drawParticle(ctx, p);
    for (const f of this.floaters) drawFloater(ctx, f);

    ctx.restore();

    if (this.flash > 0) {
      ctx.fillStyle = `rgba(${this.flashColor}, ${(this.flash * 0.3).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
