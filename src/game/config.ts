/* ------------------------------------------------------------------ */
/*  Whisker Squadron — shared types, tuning & elegant level flavour    */
/* ------------------------------------------------------------------ */

export type GamePhase = "menu" | "playing" | "paused" | "gameover";

export type EnemyKind = "scout" | "weaver" | "gunner" | "diver" | "brute" | "boss";

export type PowerKind = "weapon" | "shield" | "bomb" | "fish";

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  speed: number;
  fireCd: number;
  fireRate: number;
  weapon: number;
  bombs: number;
  maxBombs: number;
  shield: number;
  lives: number;
  maxLives: number;
  invuln: number;
  tilt: number;
  alive: boolean;
  blinkSeed: number;
  muzzle: number;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  baseX: number;
  vx: number;
  vy: number;
  r: number;
  hp: number;
  maxHp: number;
  age: number;
  phase: number;
  score: number;
  fireCd: number;
  fireInterval: number;
  hitFlash: number;
  state: number;
  stateT: number;
  anchorY: number;
  rot: number;
  dead: boolean;
  variant: number;
}

export interface Bullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  dmg: number;
  friendly: boolean;
  kind: "dart" | "orb";
  life: number;
  dead: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: "spark" | "ring" | "smoke" | "star" | "glow";
  drag: number;
  grav: number;
  rot: number;
  vrot: number;
}

export interface PowerUp {
  id: number;
  kind: PowerKind;
  x: number;
  y: number;
  vy: number;
  r: number;
  age: number;
  phase: number;
  dead: boolean;
}

export interface Floater {
  x: number;
  y: number;
  vy: number;
  life: number;
  maxLife: number;
  text: string;
  color: string;
  size: number;
  display: boolean;
}

export interface Star {
  x: number;
  y: number;
  z: number;
  r: number;
  tw: number;
  speed: number;
}

export interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface BannerData {
  nonce: number;
  kind: "level" | "boss";
  title: string;
  subtitle: string;
}

export interface BossHud {
  name: string;
  hp: number;
  maxHp: number;
}

export interface HudSnapshot {
  phase: GamePhase;
  score: number;
  best: number;
  newBest: boolean;
  level: number;
  levelTitle: string;
  lives: number;
  maxLives: number;
  weapon: number;
  maxWeapon: number;
  bombs: number;
  maxBombs: number;
  shield: boolean;
  combo: number;
  mult: number;
  levelKills: number;
  levelQuota: number;
  boss: BossHud | null;
  banner: BannerData | null;
  muted: boolean;
  kills: number;
  timeSec: number;
  isTouch: boolean;
}

/* ----------------------------- palette ---------------------------- */

export const PALETTE = {
  ink950: "#05080f",
  ink900: "#0a0e20",
  ink800: "#121a3e",
  gold100: "#f8f0d6",
  gold200: "#f1e2b8",
  gold300: "#e7d199",
  gold400: "#d9b974",
  gold500: "#c69e58",
  gold600: "#9c783a",
  teal300: "#8fd0c8",
  teal400: "#57a29a",
  teal500: "#3a7d77",
  rose300: "#f4b3c2",
  rose400: "#e5829b",
  rose500: "#c9547a",
  cream: "#f7f0dd",
};

export const STORAGE_KEY = "whisker-squadron-v1";
export const MUTE_KEY = "whisker-squadron-muted";

/* -------------------------- level tuning -------------------------- */

export interface LevelConfig {
  level: number;
  quota: number;
  spawnInterval: number;
  speedMul: number;
  hpBonus: number;
  shooterInterval: number;
  maxConcurrent: number;
  isBoss: boolean;
}

export function levelConfig(level: number): LevelConfig {
  return {
    level,
    quota: 6 + level * 3,
    spawnInterval: Math.max(0.32, 1.02 - level * 0.06),
    speedMul: 1 + (level - 1) * 0.072,
    hpBonus: Math.floor((level - 1) / 3),
    shooterInterval: Math.max(0.82, 2.05 - level * 0.11),
    maxConcurrent: Math.min(15, 5 + level),
    isBoss: level % 5 === 0,
  };
}

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];

export function roman(n: number): string {
  if (n <= 12) return ROMAN[n];
  // generic fallback
  const table: Array<[number, string]> = [
    [1000, "M"], [900, "CM"], [500, "D"], [400, "CD"],
    [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
    [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"],
  ];
  let out = "";
  let v = n;
  for (const [value, sym] of table) {
    while (v >= value) {
      out += sym;
      v -= value;
    }
  }
  return out;
}

const LEVEL_TITLES: Record<number, string> = {
  1: "The Mouse Marauders",
  2: "Whiskers Akimbo",
  3: "A Flurry of Paws",
  4: "The Cheese Brigade",
  5: "Le Roi Souris",
  6: "Through the Teal Nebula",
  7: "The Asteroid Pursuit",
  8: "Nine Lives, One Fleet",
  9: "The Velvet Void",
  10: "L'Empereur Souris",
  11: "Comet-Tail Chase",
  12: "The Golden Galaxy",
};

export function levelTitle(level: number): string {
  return LEVEL_TITLES[level] ?? `Tale No. ${roman(level)}`;
}

export function levelSubtitle(level: number): string {
  if (level % 5 === 0) return "A crowned monarch of mischief bars the way";
  const subs = [
    "The marauders gather among the stars",
    "Their saucers grow swifter",
    "Beware the gunners' cheese-shot",
    "The hunt quickens",
    "Steady paw, sharp eye",
    "The void grows crowded",
    "They come in bolder numbers",
    "A storm of whiskers and brass",
  ];
  return subs[(level - 1) % subs.length];
}

/* --------------------------- persistence -------------------------- */

export interface SaveData {
  best: number;
  games: number;
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SaveData>;
      return { best: Number(parsed.best) || 0, games: Number(parsed.games) || 0 };
    }
  } catch {
    /* storage unavailable */
  }
  return { best: 0, games: 0 };
}

export function writeSave(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* ignore */
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

export function writeMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    /* ignore */
  }
}
