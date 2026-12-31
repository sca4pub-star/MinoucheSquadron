import type { GameEngine } from "../game/engine";
import { roman, type BannerData, type HudSnapshot } from "../game/config";
import {
  BombIcon,
  CloseIcon,
  CrownIcon,
  DownloadIcon,
  FishIcon,
  HelpIcon,
  HomeIcon,
  KeyboardIcon,
  PauseIcon,
  PlayIcon,
  RestartIcon,
  ShieldIcon,
  StarOrnament,
  TouchIcon,
  TrophyIcon,
  WeaponIcon,
} from "./Icon";

const HERO_SRC = `${import.meta.env.BASE_URL}images/hero-cat.jpg`;

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

/* ------------------------------ Level banner ---------------------- */

export function LevelBanner({ banner }: { banner: BannerData | null }) {
  if (!banner) return null;
  const boss = banner.kind === "boss";
  return (
    <div
      key={banner.nonce}
      className="pointer-events-none absolute inset-x-0 top-[20%] z-30 flex justify-center px-4 sm:top-[22%]"
      aria-live="polite"
    >
      <div className="animate-banner text-center">
        <div className="mb-2 flex items-center justify-center gap-3 sm:mb-3">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-gold-400/90 sm:w-20" />
          {boss ? (
            <CrownIcon className="h-6 w-6 text-rose-300 sm:h-8 sm:w-8" />
          ) : (
            <StarOrnament className="h-4 w-4 text-gold-400 sm:h-5 sm:w-5" />
          )}
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-gold-400/90 sm:w-20" />
        </div>
        <h2
          className={`font-display text-[1.9rem] font-black leading-tight tracking-[0.22em] sm:text-6xl sm:tracking-[0.3em] ${
            boss ? "text-rose-gradient" : "text-gold-gradient"
          }`}
        >
          {banner.title}
        </h2>
        <p className="mx-auto mt-2 max-w-xl font-elegant text-lg italic text-gold-100/90 sm:mt-3 sm:text-2xl">
          {banner.subtitle}
        </p>
      </div>
    </div>
  );
}

/* -------------------------------- Menu ----------------------------- */

interface MenuProps {
  hud: HudSnapshot;
  engine: GameEngine;
  onHelp: () => void;
  installAvailable: boolean;
  onInstall: () => void;
}

export function MenuOverlay({ hud, engine, onHelp, installAvailable, onInstall }: MenuProps) {
  return (
    <div className="elegant-scroll absolute inset-0 z-30 bg-gradient-to-b from-ink-950/78 via-ink-950/52 to-ink-950/90">
      <div className="flex min-h-full items-center justify-center px-4 py-10 sm:px-8">
        <div className="grid w-full max-w-6xl items-center gap-9 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
          {/* ------- words & actions ------- */}
          <div className="order-2 text-center lg:order-1 lg:text-left">
            <div className="animate-fade-up mb-5 flex items-center justify-center gap-3 lg:justify-start">
              <span className="gold-hairline w-10 sm:w-14" />
              <StarOrnament className="h-3.5 w-3.5 text-gold-400" />
              <span className="font-display text-[0.62rem] font-bold tracking-[0.42em] text-gold-300 sm:text-[0.72rem]">
                A PWA SPACE TALE
              </span>
              <StarOrnament className="h-3.5 w-3.5 text-gold-400" />
              <span className="gold-hairline w-10 sm:w-14" />
            </div>

            <h1 className="animate-fade-up delay-1 font-display text-[clamp(2.7rem,8.4vw,5.9rem)] font-black leading-[0.95] tracking-[0.08em]">
              <span className="block text-gold-gradient">WHISKER</span>
              <span className="block text-gold-gradient">SQUADRON</span>
            </h1>

            <p className="animate-fade-up delay-2 mx-auto mt-5 max-w-xl font-elegant text-[1.28rem] font-medium leading-snug text-gold-100/85 sm:text-2xl lg:mx-0">
              Captain Tortie takes the helm of her brass-and-ivory rocket to hunt the{" "}
              <span className="italic text-gold-200">Mouse Marauders</span> across the velvet void —
              an elegant little shooter of claws, courage and cascading combos.
            </p>

            <div className="animate-fade-up delay-3 mt-8 flex flex-col items-center gap-3.5 sm:flex-row sm:flex-wrap sm:justify-center lg:justify-start">
              <button type="button" className="btn-gold w-full px-10 py-4 text-[0.9rem] sm:w-auto" onClick={() => engine.startGame()}>
                <PlayIcon className="h-5 w-5" />
                Begin the Hunt
              </button>
              <button type="button" className="btn-ghost w-full sm:w-auto" onClick={onHelp}>
                <HelpIcon className="h-4.5 w-4.5" />
                How to Play
              </button>
            </div>

            {hud.best > 0 && (
              <div className="animate-fade-up delay-4 mt-6 inline-flex items-center gap-2.5 rounded-full border border-gold-400/35 bg-ink-900/55 px-5 py-2 backdrop-blur">
                <TrophyIcon className="h-4.5 w-4.5 text-gold-400" />
                <span className="font-display text-[0.68rem] font-bold tracking-[0.26em] text-gold-200">
                  FINEST HUNT · {hud.best.toLocaleString()}
                </span>
              </div>
            )}

            <div className="animate-fade-up delay-5 mt-7 flex flex-wrap items-center justify-center gap-2.5 lg:justify-start">
              <span className="chip-elegant">
                <CrownIcon className="h-4 w-4 text-gold-400" />
                Levels that grow fiercer
              </span>
              <span className="chip-elegant">
                <TouchIcon className="h-4 w-4 text-gold-400" />
                Keyboard &amp; touch
              </span>
              {installAvailable ? (
                <button type="button" className="chip-elegant" onClick={onInstall}>
                  <DownloadIcon className="h-4 w-4 text-gold-400" />
                  Install the App
                </button>
              ) : (
                <span className="chip-elegant">
                  <DownloadIcon className="h-4 w-4 text-gold-400" />
                  Offline-ready PWA
                </span>
              )}
            </div>

            <p className="animate-fade-in delay-5 mt-6 hidden items-center gap-2 font-elegant text-lg italic text-gold-200/55 sm:flex lg:justify-start">
              Press
              <span className="key-cap">Enter</span>
              to begin the chase
            </p>
          </div>

          {/* ------- portrait ------- */}
          <div className="animate-fade-up delay-2 order-1 mx-auto w-full max-w-[30rem] lg:order-2 lg:max-w-none">
            <div className="animate-float-y">
              <div className="ornate-frame aspect-[3/2] w-full">
                <img src={HERO_SRC} alt="Captain Tortie, a tortoiseshell cat, piloting an elegant brass rocket after mice in tiny saucers among gold stars" />
              </div>
            </div>
            <p className="mx-auto mt-5 max-w-md text-center font-elegant text-lg italic leading-snug text-gold-200/75 sm:text-xl">
              “Captain Tortie, lately of the windowsill — Commander of the Whisker Squadron.”
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Help ------------------------------ */

export function HelpModal({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="How to play">
      <button type="button" aria-label="Close manual" className="absolute inset-0 cursor-default bg-ink-950/78 backdrop-blur-sm" onClick={onClose} />
      <div className="panel-elegant elegant-scroll animate-pop-in relative max-h-[90vh] w-full max-w-xl p-6 sm:p-9">
        <button type="button" className="icon-btn absolute right-4 top-4 z-10" onClick={onClose} aria-label="Close">
          <CloseIcon className="h-5 w-5" />
        </button>

        <p className="font-display text-[0.6rem] font-bold tracking-[0.42em] text-gold-500">THE CAPTAIN&rsquo;S MANUAL</p>
        <h2 className="text-gold-gradient mt-1 font-display text-3xl font-black tracking-[0.12em] sm:text-4xl">
          HOW TO PLAY
        </h2>
        <div className="gold-hairline my-5" />

        <section className="space-y-2">
          <h3 className="font-display text-[0.72rem] font-bold tracking-[0.3em] text-gold-300">THE MISSION</h3>
          <p className="font-elegant text-[1.15rem] leading-snug text-cream/85">
            Each level demands a quota of mouse saucers. The further you voyage, the swifter,
            sturdier and better-armed the Marauders become — and every fifth level summons{" "}
            <span className="italic text-rose-300">Le Roi Souris</span>, a crowned Mouse Monarch with
            a royal fleet. Clear the quota (or unseat the monarch) to advance.
          </p>
        </section>

        <section className="mt-6 space-y-2.5">
          <h3 className="font-display text-[0.72rem] font-bold tracking-[0.3em] text-gold-300">CONTROLS</h3>
          <div className="space-y-2 rounded-2xl border border-gold-400/18 bg-ink-950/35 p-4">
            <div className="flex items-center gap-3">
              <KeyboardIcon className="h-5 w-5 shrink-0 text-gold-400" />
              <p className="font-elegant text-[1.12rem] text-cream/85">
                <span className="key-cap mr-1">← ↑ ↓ →</span> or <span className="key-cap mx-1">WASD</span> to steer
              </p>
            </div>
            <div className="flex items-center gap-3">
              <TouchIcon className="h-5 w-5 shrink-0 text-gold-400" />
              <p className="font-elegant text-[1.12rem] text-cream/85">
                Touch &amp; drag anywhere to fly — or simply move the mouse
              </p>
            </div>
            <div className="flex items-center gap-3">
              <WeaponIcon className="h-5 w-5 shrink-0 text-gold-400" />
              <p className="font-elegant text-[1.12rem] text-cream/85">
                Cannons fire <span className="italic text-gold-200">automatically</span> — keep moving and aim true
              </p>
            </div>
            <div className="flex items-center gap-3">
              <BombIcon className="h-5 w-5 shrink-0 text-rose-400" />
              <p className="font-elegant text-[1.12rem] text-cream/85">
                <span className="key-cap mr-1">X</span><span className="key-cap mr-1">K</span>or the bomb button — Catnip Bomb clears shots and damages the fleet
              </p>
            </div>
            <div className="flex items-center gap-3">
              <PauseIcon className="h-5 w-5 shrink-0 text-gold-400" />
              <p className="font-elegant text-[1.12rem] text-cream/85">
                <span className="key-cap mr-1">P</span> / <span className="key-cap mx-1">Esc</span> pause · <span className="key-cap mx-1">M</span> mute · <span className="key-cap mx-1">Enter</span> start
              </p>
            </div>
          </div>
        </section>

        <section className="mt-6 space-y-2.5">
          <h3 className="font-display text-[0.72rem] font-bold tracking-[0.3em] text-gold-300">RELICS &amp; ARSENAL</h3>
          <ul className="space-y-2">
            {[
              { icon: <WeaponIcon className="h-5 w-5" />, name: "Golden Bolts", text: "Raise cannon rank: one dart → twin fangs → a five-star volley." },
              { icon: <ShieldIcon className="h-5 w-5" />, name: "Aegis Ring", text: "A teal ward that absorbs a single hit." },
              { icon: <BombIcon className="h-5 w-5" />, name: "Catnip Bomb", text: "+1 bomb (carry up to four) for a screen-clearing burst." },
              { icon: <FishIcon className="h-5 w-5" />, name: "Gold Fish", text: "A glittering treasure worth 500 points." },
            ].map((row) => (
              <li key={row.name} className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gold-400/35 bg-gold-400/10 text-gold-300">
                  {row.icon}
                </span>
                <p className="font-elegant text-[1.12rem] leading-snug text-cream/85">
                  <span className="font-bold text-gold-100">{row.name}.</span> {row.text}
                </p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-6">
          <p className="rounded-2xl border border-gold-400/18 bg-gold-400/[0.07] p-4 font-elegant text-[1.12rem] italic leading-snug text-gold-100/85">
            Chain defeats within 2.6 seconds to raise your combo multiplier up to ×5. Level-clearing
            grants a bonus, and the monarch pays a royal bounty.
          </p>
        </section>

        <button type="button" className="btn-gold mt-7 w-full py-4" onClick={onClose}>
          <StarOrnament className="h-4 w-4" />
          Understood — to the stars
        </button>
      </div>
    </div>
  );
}

/* ------------------------------- Pause ---------------------------- */

export function PauseOverlay({ engine, onHelp }: { engine: GameEngine; onHelp: () => void }) {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-ink-950/62 p-4 backdrop-blur-[5px]">
      <div className="panel-elegant animate-pop-in w-full max-w-md p-8 text-center sm:p-10">
        <p className="font-display text-[0.62rem] font-bold tracking-[0.42em] text-gold-500">THE HUNT HOLDS ITS BREATH</p>
        <h2 className="text-gold-gradient mt-2 font-display text-5xl font-black tracking-[0.24em]">PAUSED</h2>
        <div className="gold-hairline mx-auto my-6 w-40" />
        <div className="flex flex-col gap-3">
          <button type="button" className="btn-gold w-full py-4" onClick={() => engine.togglePause()}>
            <PlayIcon className="h-5 w-5" />
            Resume the Hunt
          </button>
          <button type="button" className="btn-ghost w-full" onClick={onHelp}>
            <HelpIcon className="h-4.5 w-4.5" />
            Captain&rsquo;s Manual
          </button>
          <button type="button" className="btn-ghost w-full" onClick={() => engine.startGame()}>
            <RestartIcon className="h-4.5 w-4.5" />
            Restart Hunt
          </button>
          <button type="button" className="btn-ghost w-full" onClick={() => engine.backToMenu()}>
            <HomeIcon className="h-4.5 w-4.5" />
            Return to Hangar
          </button>
        </div>
        <p className="mt-6 font-elegant text-lg italic text-gold-200/55">
          Press <span className="key-cap">P</span> or <span className="key-cap">Esc</span> to resume
        </p>
      </div>
    </div>
  );
}

/* ----------------------------- Game over -------------------------- */

export function GameOverOverlay({ hud, engine }: { hud: HudSnapshot; engine: GameEngine }) {
  const stats: Array<{ label: string; value: string; accent?: boolean }> = [
    { label: "Level Reached", value: `LEVEL ${roman(hud.level)}` },
    { label: "Mice Defeated", value: hud.kills.toLocaleString() },
    { label: "Time Survived", value: formatTime(hud.timeSec) },
    { label: "Best Hunt", value: hud.best.toLocaleString() },
  ];
  return (
    <div className="elegant-scroll absolute inset-0 z-40 flex items-center justify-center bg-ink-950/68 p-4 backdrop-blur-[5px]">
      <div className="panel-elegant animate-pop-in w-full max-w-lg p-7 text-center sm:p-10">
        <p className="font-display text-[0.62rem] font-bold tracking-[0.42em] text-rose-300/90">THE HUNT IS ENDED</p>
        <h2 className="text-gold-gradient mt-2 font-display text-[2.6rem] font-black leading-none tracking-[0.14em] sm:text-6xl">
          GAME OVER
        </h2>

        {hud.newBest && (
          <div className="animate-glow-pulse mx-auto mt-5 inline-flex items-center gap-2 rounded-full border border-gold-300/70 bg-gradient-to-r from-gold-600/30 via-gold-400/25 to-gold-600/30 px-5 py-2">
            <TrophyIcon className="h-4.5 w-4.5 text-gold-300" />
            <span className="font-display text-[0.68rem] font-extrabold tracking-[0.28em] text-gold-100">
              A NEW PERSONAL BEST
            </span>
          </div>
        )}

        <div className="mt-6 rounded-3xl border border-gold-400/22 bg-ink-950/45 px-6 py-5">
          <p className="font-display text-[0.6rem] font-bold tracking-[0.4em] text-gold-500">FINAL SCORE</p>
          <p className="text-gold-gradient mt-1 font-display text-5xl font-black tabular-nums sm:text-6xl">
            {hud.score.toLocaleString()}
          </p>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border border-gold-400/16 bg-ink-900/50 px-3 py-3">
              <p className="font-display text-[0.56rem] font-bold tracking-[0.26em] text-gold-500">{s.label.toUpperCase()}</p>
              <p className="mt-1 font-display text-lg font-extrabold text-gold-100 tabular-nums sm:text-xl">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <button type="button" className="btn-gold flex-1 py-4" onClick={() => engine.startGame()}>
            <RestartIcon className="h-5 w-5" />
            Fly Again
          </button>
          <button type="button" className="btn-ghost flex-1 py-4" onClick={() => engine.backToMenu()}>
            <HomeIcon className="h-4.5 w-4.5" />
            Return to Hangar
          </button>
        </div>
        <p className="mt-5 font-elegant text-lg italic text-gold-200/55">
          Press <span className="key-cap">Enter</span> to fly again
        </p>
      </div>
    </div>
  );
}
