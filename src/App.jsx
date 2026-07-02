import React, { useState, useRef, useContext, useCallback } from "react";
import { saveHighScore, checkAchievements, ACHIEVEMENTS } from "./model/gameLogic";
import { GameContext } from "./model/GameContext";
import GameSession from "./components/GameSession";
import Menu from "./components/Menu";
import Leaderboard from "./components/Leaderboard";
import ResultScreen from "./components/ResultScreen";
import Shop from "./components/Shop";
import Achievements from "./components/Achievements";
import { Medal } from "lucide-react";

const TOAST_LIFETIME = 4200;

export default function App() {
  const [gameState, setGameState] = useState("menu");
  const [lastResult, setLastResult] = useState(null);
  const [toasts, setToasts] = useState([]);

  const { config, username, scores, refreshScores, setCoins, achievements, setAchievements } = useContext(GameContext);
  const hasSavedRef = useRef(false);
  const toastIdRef = useRef(0);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const queueToast = useCallback((achInfo) => {
    const id = ++toastIdRef.current;
    setToasts(prev => [...prev, { ...achInfo, id }]);
    setTimeout(() => dismissToast(id), TOAST_LIFETIME);
  }, [dismissToast]);

  const goToState = (newState) => {
    if (newState === "menu" || newState === "leaderboard") {
      refreshScores();
      hasSavedRef.current = false;
    }
    setGameState(newState);
  };

  const handleGameEnd = (res) => {
    if (!hasSavedRef.current && (res.won || res.stats.matchFlips > 0)) {
      saveHighScore(config.mode, config.diff, config.theme, { ...res.stats, username });
      refreshScores();

      // Calculate Coins (10 per match + 5 per max streak)
      const earnedCoins = (res.stats.matchFlips * 10) + (res.stats.maxStreak * 5);
      res.stats.earnedCoins = earnedCoins;
      let totalCoins = earnedCoins;

      // Check achievements
      const newUnlocks = checkAchievements(res.stats, config, achievements);
      if (newUnlocks.length > 0) {
        setAchievements(prev => [...prev, ...newUnlocks]);
        res.stats.unlockedAchievements = newUnlocks;

        // Queue a toast (and award its reward) for every achievement earned this run
        newUnlocks.forEach(unlockId => {
          const achInfo = ACHIEVEMENTS.find(a => a.id === unlockId);
          if (achInfo) {
            totalCoins += achInfo.reward;
            queueToast(achInfo);
          }
        });
      }

      setCoins(prev => prev + totalCoins);
      hasSavedRef.current = true;
    }
    setLastResult(res);
    setGameState("result");
  };

  return (
    <div className="relative min-h-screen w-full bg-[var(--color-theme-bg)] transition-colors duration-500 font-sans overflow-hidden">

      {/* --- AMBIENT DEPTH LAYER --- */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        {/* Drifting glow orbs give the flat blueprint bg a sense of depth */}
        <div
          className="absolute w-[60vh] h-[60vh] rounded-full blur-[120px] opacity-[0.18] motion-safe:animate-[drift-a_22s_ease-in-out_infinite]"
          style={{ background: 'rgb(var(--theme-primary))', top: '-10%', left: '-10%' }}
        />
        <div
          className="absolute w-[50vh] h-[50vh] rounded-full blur-[110px] opacity-[0.14] motion-safe:animate-[drift-b_26s_ease-in-out_infinite]"
          style={{ background: 'rgb(var(--theme-glow))', bottom: '-12%', right: '-8%' }}
        />

        {/* Blueprint Grid */}
        <div
          className="absolute inset-0 opacity-40 mix-blend-screen"
          style={{
            backgroundImage: `
              linear-gradient(to right, rgba(var(--theme-primary), 0.2) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(var(--theme-primary), 0.2) 1px, transparent 1px),
              linear-gradient(to right, rgba(var(--theme-primary), 0.05) 1px, transparent 1px),
              linear-gradient(to bottom, rgba(var(--theme-primary), 0.05) 1px, transparent 1px)
            `,
            backgroundSize: '100px 100px, 100px 100px, 20px 20px, 20px 20px',
            backgroundPosition: '50% 50%',
            maskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 80%)',
            WebkitMaskImage: 'radial-gradient(ellipse at center, rgba(0,0,0,1) 10%, rgba(0,0,0,0) 80%)'
          }}
        />

        {/* Fine scanline texture for HUD feel */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: 'linear-gradient(transparent 50%, rgba(255,255,255,0.4) 50%)',
            backgroundSize: '100% 3px'
          }}
        />

        {/* Vignette to seat the content and hide grid hard edges */}
        <div
          className="absolute inset-0"
          style={{ boxShadow: 'inset 0 0 18vw rgba(0,0,0,0.55)' }}
        />

        {/* Blueprint Accents (Corner Brackets & Reticles) */}
        <div className="absolute inset-6 border border-[var(--color-theme-primary)]/20 rounded-3xl z-50 pointer-events-none shadow-[inset_0_0_100px_rgba(var(--theme-glow),0.1)]">
           {/* Corners */}
           <div className="absolute -top-1 -left-1 w-12 h-12 border-t-2 border-l-2 border-[var(--color-theme-primary)]/60 rounded-tl-3xl motion-safe:animate-[corner-pulse_5s_ease-in-out_infinite]" />
           <div className="absolute -top-1 -right-1 w-12 h-12 border-t-2 border-r-2 border-[var(--color-theme-primary)]/60 rounded-tr-3xl motion-safe:animate-[corner-pulse_5s_ease-in-out_infinite_1.25s]" />
           <div className="absolute -bottom-1 -left-1 w-12 h-12 border-b-2 border-l-2 border-[var(--color-theme-primary)]/60 rounded-bl-3xl motion-safe:animate-[corner-pulse_5s_ease-in-out_infinite_2.5s]" />
           <div className="absolute -bottom-1 -right-1 w-12 h-12 border-b-2 border-r-2 border-[var(--color-theme-primary)]/60 rounded-br-3xl motion-safe:animate-[corner-pulse_5s_ease-in-out_infinite_3.75s]" />

           {/* Crosshairs */}
           <div className="absolute top-1/2 -left-3 w-6 h-[2px] bg-[var(--color-theme-primary)]/40" />
           <div className="absolute top-1/2 -right-3 w-6 h-[2px] bg-[var(--color-theme-primary)]/40" />
           <div className="absolute -top-3 left-1/2 w-[2px] h-6 bg-[var(--color-theme-primary)]/40" />
           <div className="absolute -bottom-3 left-1/2 w-[2px] h-6 bg-[var(--color-theme-primary)]/40" />

           {/* Center Reticle (subtle) */}
           <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vh] h-[120vh] border border-[var(--color-theme-primary)]/5 rounded-full pointer-events-none border-dashed" />
        </div>
      </div>

      <div className="relative z-10 w-full h-full">
        {gameState === "menu" && <Menu setGameState={goToState} />}
        {gameState === "leaderboard" && <Leaderboard scores={scores} setGameState={goToState} setScores={refreshScores} />}
        {gameState === "result" && <ResultScreen lastResult={lastResult} config={config} setGameState={goToState} />}
        {gameState === "shop" && <Shop setGameState={goToState} />}
        {gameState === "achievements" && <Achievements setGameState={goToState} />}
        {gameState === "playing" && <GameSession config={config} onEnd={handleGameEnd} />}
      </div>

      {/* Achievement Toast Stack */}
      <div className="fixed top-8 left-1/2 -translate-x-1/2 z-[100] flex flex-col items-center gap-3 pointer-events-none">
        {toasts.map((t, i) => (
          <div
            key={t.id}
            className="pointer-events-auto motion-safe:animate-[toast-in_0.5s_cubic-bezier(0.16,1,0.3,1)_both]"
            style={{ animationDelay: `${i * 90}ms` }}
          >
            <div className="relative bg-black/60 backdrop-blur-2xl border border-[var(--color-theme-primary)]/50 shadow-[0_10px_40px_rgba(var(--theme-glow),0.35)] p-4 pr-6 rounded-2xl flex items-center gap-4 overflow-hidden min-w-[280px]">
              {/* scanline texture */}
              <div className="absolute inset-0 bg-[linear-gradient(transparent_50%,rgba(0,0,0,0.1)_50%)] bg-[length:100%_4px] pointer-events-none" />
              {/* shimmer sweep */}
              <div className="absolute inset-0 -translate-x-full motion-safe:animate-[toast-shimmer_1.8s_ease-out_0.3s] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

              <div className="p-3 bg-[var(--color-theme-primary)]/20 text-[var(--color-theme-primary)] rounded-full relative z-10 shrink-0 ring-1 ring-[var(--color-theme-primary)]/40 shadow-[0_0_18px_rgba(var(--theme-glow),0.5)]">
                 <Medal size={22} />
              </div>
              <div className="relative z-10 min-w-0">
                 <p className="text-[10px] text-[var(--color-theme-primary)] font-bold uppercase tracking-widest flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-theme-primary)] animate-ping" />
                    Achievement Unlocked
                 </p>
                 <h4 className="text-white font-black text-lg mt-0.5 truncate">{t.title}</h4>
                 <p className="text-yellow-400 font-bold text-xs">+{t.reward} ⭐</p>
              </div>

              {/* auto-dismiss progress rail */}
              <div className="absolute bottom-0 left-0 h-[3px] bg-[var(--color-theme-primary)]/70 motion-safe:animate-[toast-timer_4.2s_linear_forwards] w-full origin-left" />
            </div>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes drift-a {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(6vw, 5vh); }
        }
        @keyframes drift-b {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-5vw, -4vh); }
        }
        @keyframes corner-pulse {
          0%, 85%, 100% { opacity: 0.6; }
          92% { opacity: 1; }
        }
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(-16px) scale(0.94); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes toast-shimmer {
          to { transform: translateX(100%); }
        }
        @keyframes toast-timer {
          from { transform: scaleX(1); }
          to { transform: scaleX(0); }
        }
      `}</style>
    </div>
  );
}