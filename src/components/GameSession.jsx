import React, { useState, useEffect, useContext } from "react";
import { useGamePresenter } from "../presenter/useGamePresenter";
import { GameContext } from "../model/GameContext";
import Card from "./Card.jsx";
import ParticlesBackground from "../assets/Particles.jsx";
import { Zap, Flame } from "lucide-react";
import GameHeader from "./GameHeader";
import GameInventory from "./GameInventory";

export default function GameSession({ config, onEnd }) {
  const { inventory } = useContext(GameContext);
  const { 
    cards, 
    timeLeft, 
    hearts, 
    streak, 
    score, 
    score1,
    score2,
    currentPlayer,
    handleFlip, 
    gridSize, 
    bonusPopup,
    eyeActive,
    isFrozen,
    useItem
  } = useGamePresenter(onEnd);

  const [shake, setShake] = useState(false);
  const [prevHearts, setPrevHearts] = useState(hearts);

  useEffect(() => {
    if (config.mode === "hearts" && hearts !== null && hearts < prevHearts) {
      setShake(true);
      setTimeout(() => setShake(false), 300);
    }
    setPrevHearts(hearts);
  }, [hearts, prevHearts, config.mode]);

  const gridCols = { 4: "grid-cols-4", 5: "grid-cols-5", 6: "grid-cols-6" };
  const maxHearts = config.mode === "hearts" ? (config.diff === "normal" ? 5 : config.diff === "medium" ? 4 : 3) : 5;

  return (
    <div className={`relative min-h-screen w-full flex flex-col items-center overflow-hidden ${shake ? 'animate-shake' : ''} bg-[var(--color-theme-bg)]`}>
      
      <ParticlesBackground />

      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b from-[var(--color-theme-primary)]/10 via-transparent to-transparent -z-10 ${isFrozen ? 'opacity-50 blur-sm' : ''}`} />
      
      {/* Freeze Overlay */}
      {isFrozen && <div className="absolute inset-0 border-8 border-sky-400/30 rounded-xl pointer-events-none z-50 animate-pulse" />}

      <div className="relative z-10 w-full flex flex-col items-center flex-1">
        
        <GameHeader 
          config={config} score={score} score1={score1} score2={score2}
          currentPlayer={currentPlayer} timeLeft={timeLeft} isFrozen={isFrozen}
          hearts={hearts} maxHearts={maxHearts}
        />

        {/* Combo Streak */}
        <div className="h-16 flex flex-col items-center justify-center">
          {streak >= 2 && (
            <div className="flex flex-col items-center animate-in zoom-in duration-300">
              <div className="flex items-center gap-2 px-4 py-1 bg-orange-500/10 border border-orange-500/20 rounded-full">
                <Flame size={16} className="text-orange-500 animate-pulse" />
                <span className="text-sm font-black text-orange-500 uppercase italic tracking-tighter">
                  {streak} Combo!
                </span>
              </div>
            </div>
          )}
        </div>

        <main className="flex-1 flex flex-col items-center justify-center w-full px-4 pb-4">
          {bonusPopup && (
            <div className="absolute top-1/4 left-1/2 -translate-x-1/2 z-50 pointer-events-none animate-bounce-up">
              <div className="text-3xl font-black text-[var(--color-theme-primary)] flex items-center gap-2 drop-shadow-[0_0_15px_rgba(var(--theme-glow),0.8)]">
                <Zap size={24} fill="currentColor" /> {bonusPopup}
              </div>
            </div>
          )}

          <div className={`grid ${gridCols[gridSize] || "grid-cols-4"} gap-2 sm:gap-3 md:gap-4 p-4 rounded-3xl bg-white/[0.02] border border-white/5 backdrop-blur-sm`}>
            {cards.map((card, i) => (
              <Card
                key={card.id}
                card={{...card, flipped: eyeActive || card.flipped}} // Force flip if eye is active
                gridSize={gridSize}
                index={i} // Pass index for dealing animation
                isBurning={streak >= 3 && card.matched}
                onClick={() => handleFlip(i)}
              />
            ))}
          </div>
        </main>
        
        <GameInventory 
          config={config} inventory={inventory} hearts={hearts} maxHearts={maxHearts} useItem={useItem} 
        />
      </div>
    </div>
  );
}