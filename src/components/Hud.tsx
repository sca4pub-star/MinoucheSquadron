import type { GameEngine } from "../game/engine";
import type { HudSnapshot } from "../game/config";
import {
  BombIcon,
  PauseIcon,
  PawIcon,
  ShieldIcon,
  SoundOffIcon,
  SoundOnIcon,
  WeaponIcon,
} from "./Icon";

interface HudProps {
  hud: HudSnapshot;
  engine: GameEngine;
  touchHint: boolean;
}

function LifePaws({ lives, max }: { lives: number; max: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${lives} lives remaining`}>
      {Array.from({ length: max }).map((_, i) => (
        <PawIcon
          key={i}
          className={`h-4 w-4 transition-all duration-300 sm:h-[1.15rem] sm:w-[1.15rem] ${
            i < lives
              ? "text-gold-300 drop-shadow-[0_0_6px_rgba(231,209,153,0.55)]"
              : "scale-90 text-gold-700/40"
          }`}
        />
      ))}
    </div>
  );
}

function LevelChip({ hud }: { hud: HudSnapshot }) {
  const pct = Math.min(100, Math.round((hud.levelKills / Math.max(1, hud.levelQuota)) * 100));
  return (
    <div className="w-full max-w-[15rem]">
      <div className="hud-panel flex items-center gap-2.5 px-3 py-1.5">
        <span className="font-display text-[0.62rem] font-bold tracking-[0.28em] text-gold-300">
          LV.{hud.level}
        </span>
        <div className="h-[5px] flex-1 overflow-hidden rounded-full bg-ink-950/70">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-600 via-gold-400 to-gold-200 transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <span className="font-display text-[0.58rem] tracking-[0.14em] text-gold-200/75 tabular-nums">
          {hud.levelKills}/{hud.levelQuota}
        </span>
      </div>
      {hud.combo >= 3 && (
        <div
          key={hud.combo}
          className="animate-pop-in mt-1 text-center font-display text-[0.66rem] font-bold tracking-[0.3em] text-gold-200"
        >
          <span className="text-gold-gradient">{hud.mult > 1 ? `×${hud.mult} ` : ""}COMBO {hud.combo}</span>
        </div>
      )}
    </div>
  );
}

function BossBar({ hud }: { hud: HudSnapshot }) {
  if (!hud.boss) return null;
  const pct = Math.max(0, Math.min(100, (hud.boss.hp / hud.boss.maxHp) * 100));
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[4.9rem] z-20 flex justify-center px-4 sm:top-24">
      <div className="w-full max-w-[26rem] animate-fade-in">
        <div className="mb-1 flex items-center justify-center gap-2">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-rose-400/80" />
          <span className="font-display text-[0.62rem] font-bold tracking-[0.34em] text-rose-300 sm:text-[0.7rem]">
            {hud.boss.name.toUpperCase()}
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-rose-400/80" />
        </div>
        <div className="h-[9px] overflow-hidden rounded-full border border-gold-400/40 bg-ink-950/75 shadow-[0_0_24px_-6px_rgba(201,84,122,0.8)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-rose-500 via-rose-400 to-gold-300 transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Hud({ hud, engine, touchHint }: HudProps) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20">
      {/* ---------------- top bar ---------------- */}
      <div className="absolute inset-x-0 top-0 pt-safe">
        <div className="flex items-start justify-between gap-2 px-3 pt-3 sm:px-5 sm:pt-4">
          {/* score + lives */}
          <div className="hud-panel min-w-[7.8rem] px-3.5 py-2 sm:min-w-[10.5rem] sm:px-4">
            <div className="font-display text-[0.56rem] font-bold tracking-[0.34em] text-gold-500 sm:text-[0.62rem]">
              SCORE
            </div>
            <div className="font-display text-[1.35rem] font-extrabold leading-tight text-gold-100 tabular-nums sm:text-3xl">
              {hud.score.toLocaleString()}
            </div>
            <div className="mt-1 flex items-center gap-2">
              <LifePaws lives={hud.lives} max={hud.maxLives} />
              <span className="ml-auto hidden font-display text-[0.58rem] font-semibold tracking-[0.18em] text-gold-400/75 tabular-nums sm:inline">
                BEST {hud.best.toLocaleString()}
              </span>
            </div>
          </div>

          {/* center level (desktop) */}
          <div className="hidden flex-1 justify-center pt-1.5 sm:flex">
            {hud.boss ? <div className="h-10" /> : <LevelChip hud={hud} />}
          </div>

          {/* system buttons */}
          <div className="pointer-events-auto flex items-center gap-2">
            <button
              type="button"
              className="icon-btn"
              onClick={() => engine.toggleMute()}
              aria-label={hud.muted ? "Unmute sound" : "Mute sound"}
              aria-pressed={hud.muted}
            >
              {hud.muted ? <SoundOffIcon className="h-5 w-5" /> : <SoundOnIcon className="h-5 w-5" />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => engine.togglePause()}
              aria-label="Pause game"
            >
              <PauseIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* mobile level row */}
        <div className="mt-2 flex justify-center px-3 sm:hidden">
          {!hud.boss && <LevelChip hud={hud} />}
        </div>
      </div>

      <BossBar hud={hud} />

      {/* ---------------- touch drag hint ---------------- */}
      {touchHint && hud.phase === "playing" && (
        <div className="absolute inset-x-0 bottom-[8.5rem] flex justify-center px-6 md:bottom-[7.5rem]">
          <div className="hud-panel animate-hint flex items-center gap-2.5 px-4 py-2">
            <span className="text-gold-300">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11.5V6a1.8 1.8 0 0 1 3.6 0v4.2" />
                <path d="M12.6 10.2a1.7 1.7 0 0 1 3.4.3v2.9c0 3.6-2.2 6.6-5.6 6.6-2.2 0-3.6-1-4.8-2.9l-1.9-3a1.6 1.6 0 0 1 2.6-1.8L9 14" />
              </svg>
            </span>
            <span className="font-elegant text-lg font-semibold italic text-gold-100">
              Drag anywhere to steer — the cannons fire themselves
            </span>
          </div>
        </div>
      )}

      {/* ---------------- bottom bar ---------------- */}
      <div className="absolute inset-x-0 bottom-0 pb-safe pl-safe pr-safe">
        <div className="flex items-end justify-between gap-3 px-4 pb-4 sm:px-6 sm:pb-6">
          <div className="flex flex-col gap-2.5">
            {/* arsenal status */}
            <div className="hud-panel pointer-events-auto flex self-start items-center gap-2.5 px-3.5 py-2">
              <WeaponIcon className="h-4 w-4 text-gold-400" />
              <div className="flex items-center gap-1.5" aria-label={`Weapon level ${hud.weapon} of ${hud.maxWeapon}`}>
                {Array.from({ length: hud.maxWeapon }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-2.5 rotate-45 rounded-[3px] border transition-all duration-300 ${
                      i < hud.weapon
                        ? "border-gold-200 bg-gradient-to-br from-gold-200 to-gold-500 shadow-[0_0_8px_rgba(231,209,153,0.7)]"
                        : "border-gold-600/50 bg-ink-950/60"
                    }`}
                  />
                ))}
              </div>
              {hud.shield && (
                <ShieldIcon className="h-4 w-4 animate-glow-pulse text-teal-300" />
              )}
            </div>
            {/* keyboard hints (wide desktop) */}
            <div className="hidden items-center gap-2 px-1 text-gold-200/65 xl:flex">
              <span className="key-cap">←↑↓→</span>
              <span className="font-elegant text-base italic">or</span>
              <span className="key-cap">WASD</span>
              <span className="mr-2 font-elegant text-[1.02rem]">steer</span>
              <span className="key-cap">X</span>
              <span className="mr-2 font-elegant text-[1.02rem]">catnip bomb</span>
              <span className="key-cap">P</span>
              <span className="font-elegant text-[1.02rem]">pause</span>
            </div>
          </div>

          {/* bomb button */}
          <button
            type="button"
            onClick={() => engine.useBomb()}
            disabled={hud.bombs <= 0}
            className={`bomb-fab pointer-events-auto ${hud.bombs <= 0 ? "is-empty" : "animate-glow-pulse"}`}
            aria-label={`Fire catnip bomb, ${hud.bombs} remaining`}
          >
            <BombIcon className="h-8 w-8" />
            <span className="absolute -right-1.5 -top-1.5 grid h-6 min-w-[1.5rem] place-items-center rounded-full border border-gold-100/70 bg-ink-900 px-1 font-display text-[0.72rem] font-extrabold text-gold-200 shadow-lg">
              {hud.bombs}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
