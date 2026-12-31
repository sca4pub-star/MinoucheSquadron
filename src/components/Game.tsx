import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GameEngine } from "../game/engine";
import { audio } from "../game/audio";
import Hud from "./Hud";
import { GameOverOverlay, HelpModal, LevelBanner, MenuOverlay, PauseOverlay } from "./Overlays";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const MOVE_CODES = new Set([
  "ArrowLeft",
  "ArrowRight",
  "ArrowUp",
  "ArrowDown",
  "KeyW",
  "KeyA",
  "KeyS",
  "KeyD",
]);

export default function Game() {
  const [engine] = useState(() => new GameEngine());
  const hud = useSyncExternalStore(engine.subscribe, engine.getSnapshot);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const helpOpenRef = useRef(false);
  const hintTimer = useRef<number | null>(null);

  const [helpOpen, setHelpOpen] = useState(false);
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [touchHint, setTouchHint] = useState(false);

  helpOpenRef.current = helpOpen;

  /* --------------------- engine + loop + global wiring --------------------- */
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    engine.attach(canvas);
    (window as unknown as { whiskerSquadron: GameEngine }).whiskerSquadron = engine;

    const doResize = (): void => {
      const rect = wrap.getBoundingClientRect();
      engine.resize(rect.width, rect.height);
    };
    doResize();
    const ro = new ResizeObserver(doResize);
    ro.observe(wrap);

    let raf = 0;
    let last = performance.now();
    const frame = (now: number): void => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      engine.update(dt);
      engine.render();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* ------------------------------ keyboard ------------------------------ */
    const onKeyDown = (e: KeyboardEvent): void => {
      const code = e.code;

      if (code === "KeyM") {
        engine.toggleMute();
        return;
      }
      if (code === "Escape") {
        if (helpOpenRef.current) {
          setHelpOpen(false);
          return;
        }
        if (engine.phase === "playing" || engine.phase === "paused") {
          e.preventDefault();
          engine.togglePause();
        }
        return;
      }
      if (code === "KeyP") {
        if (engine.phase === "playing" || engine.phase === "paused") {
          e.preventDefault();
          engine.togglePause();
        }
        return;
      }
      if (code === "Enter") {
        if (engine.phase === "menu" || engine.phase === "gameover") {
          e.preventDefault();
          engine.startGame();
        }
        return;
      }
      if (code === "Space") {
        e.preventDefault();
        if (engine.phase === "menu" || engine.phase === "gameover") engine.startGame();
        return;
      }
      if (code === "KeyX" || code === "KeyK" || code === "ShiftLeft" || code === "ShiftRight") {
        e.preventDefault();
        engine.useBomb();
        return;
      }
      if (MOVE_CODES.has(code)) {
        e.preventDefault();
        engine.keys.add(code);
      }
    };
    const onKeyUp = (e: KeyboardEvent): void => {
      engine.keys.delete(e.code);
    };
    const onBlur = (): void => {
      engine.keys.clear();
    };
    const onVisibility = (): void => {
      if (document.hidden) engine.pauseIfPlaying();
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("visibilitychange", onVisibility);

    /* -------------------------------- PWA --------------------------------- */
    if ("serviceWorker" in navigator) {
      const swUrl = `${import.meta.env.BASE_URL}sw.js`;
      navigator.serviceWorker.register(swUrl).catch(() => undefined);
    }
    const onBeforeInstall = (e: Event): void => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = (): void => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);

    /* --------------------------- launch shortcut -------------------------- */
    try {
      if (new URLSearchParams(window.location.search).get("action") === "play") {
        window.setTimeout(() => engine.startGame(), 400);
      }
    } catch {
      /* malformed query — ignore */
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
    };
  }, [engine]);

  /* ------------------------------ touch hint ------------------------------ */
  useEffect(() => {
    if (hud.phase === "playing" && hud.isTouch) {
      setTouchHint(true);
      if (hintTimer.current) window.clearTimeout(hintTimer.current);
      hintTimer.current = window.setTimeout(() => setTouchHint(false), 5600);
    } else {
      setTouchHint(false);
    }
  }, [hud.phase, hud.isTouch]);

  /* ------------------------------ pointer input ---------------------------- */
  const updatePointer = (e: React.PointerEvent<HTMLDivElement>): void => {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect) return;
    engine.pointer.x = e.clientX - rect.left;
    engine.pointer.y = e.clientY - rect.top;
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>): void => {
    audio.ensure();
    updatePointer(e);
    engine.pointer.active = true;
    engine.pointer.down = true;
    engine.pointer.touch = e.pointerType !== "mouse";
    if (e.pointerType !== "mouse") engine.isTouch = true;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* pointer capture unsupported */
    }
    setTouchHint(false);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>): void => {
    updatePointer(e);
    if (e.pointerType === "mouse") {
      engine.pointer.active = true;
      engine.pointer.touch = false;
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>): void => {
    engine.pointer.down = false;
    if (e.pointerType !== "mouse") engine.pointer.active = false;
  };

  const onInstall = async (): Promise<void> => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") setInstallEvent(null);
  };

  return (
    <div className="fixed inset-0 overflow-hidden bg-ink-950 text-cream">
      {/* Game surface */}
      <div
        ref={wrapRef}
        className="absolute inset-0 touch-none select-none"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onContextMenu={(e) => e.preventDefault()}
      >
        <canvas ref={canvasRef} className="game-canvas" aria-label="Whisker Squadron game canvas" />
      </div>

      {/* In-game HUD */}
      {(hud.phase === "playing" || hud.phase === "paused") && (
        <Hud hud={hud} engine={engine} touchHint={touchHint} />
      )}

      {/* Level / boss banner */}
      <LevelBanner banner={hud.banner} />

      {/* Screens */}
      {hud.phase === "menu" && (
        <MenuOverlay
          hud={hud}
          engine={engine}
          onHelp={() => setHelpOpen(true)}
          installAvailable={installEvent !== null}
          onInstall={() => void onInstall()}
        />
      )}

      {hud.phase === "paused" && !helpOpen && (
        <PauseOverlay engine={engine} onHelp={() => setHelpOpen(true)} />
      )}

      {hud.phase === "gameover" && <GameOverOverlay hud={hud} engine={engine} />}

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}
    </div>
  );
}
