import React from "react";
import { Timer, Heart, Trophy, Users, Snowflake } from "lucide-react";

export default function GameHeader({ config, score, score1, score2, currentPlayer, timeLeft, isFrozen, hearts, maxHearts }) {
  return (
    <header className="w-full max-w-3xl px-6 pt-8 pb-4 flex justify-between items-center">
      <div className="space-y-1">
        <h1 className="text-xl font-black tracking-tighter text-white drop-shadow-[0_0_10px_rgba(var(--theme-glow),0.5)]">FLIPMATCH</h1>
        
        <div className="flex items-center gap-3">
          {config.mode !== "multiplayer" ? (
             <div className="flex items-center gap-1.5 bg-[var(--color-theme-primary)]/20 border border-[var(--color-theme-primary)]/30 px-2 py-0.5 rounded-lg">
              <Trophy size={10} className="text-white" />
              <span className="text-[10px] font-black text-white font-mono tracking-wider">
                {score.toString().padStart(3, '0')} PTS
              </span>
            </div>
          ) : (
             <div className="flex items-center gap-3">
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border ${currentPlayer === 1 ? 'bg-indigo-500/40 border-indigo-400' : 'bg-white/5 border-white/10'}`}>
                  <span className="text-[10px] font-black text-white font-mono">P1: {score1}</span>
                </div>
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-lg border ${currentPlayer === 2 ? 'bg-rose-500/40 border-rose-400' : 'bg-white/5 border-white/10'}`}>
                  <span className="text-[10px] font-black text-white font-mono">P2: {score2}</span>
                </div>
             </div>
          )}
          
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-widest">
              {config.mode === 'timeTrial' ? 'TIMED' : config.mode === 'hearts' ? 'SURVIVAL' : 'VERSUS'}
            </span>
            <span className="px-2 py-0.5 rounded-md bg-[var(--color-theme-primary)]/10 border border-[var(--color-theme-primary)]/20 text-[9px] font-bold text-white uppercase tracking-widest">
              {config.diff}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col items-end gap-2">
        {config.mode === "timeTrial" && (
          <div className="flex flex-col items-end">
            <div className={`flex items-center gap-2 ${isFrozen ? 'text-sky-300' : 'text-yellow-400'}`}>
              {isFrozen ? <Snowflake size={16} className="animate-spin-slow" /> : <Timer size={16} className={timeLeft < 5 ? "animate-pulse text-red-500" : ""} />}
              <span className={`text-3xl font-mono font-black ${timeLeft < 5 && !isFrozen ? "text-red-500" : "text-white"}`}>
                {timeLeft}s
              </span>
            </div>
          </div>
        )}
        
        {config.mode === "hearts" && (
          <div className="flex items-center gap-1.5 bg-white/5 p-2 rounded-2xl border border-white/10">
            {Array.from({ length: maxHearts }).map((_, i) => (
              <Heart 
                key={i} 
                size={18} 
                fill={i < hearts ? "#f43f5e" : "transparent"} 
                className={`transition-all duration-500 ${i < hearts ? "text-rose-500" : "text-white/10"}`}
              />
            ))}
          </div>
        )}

        {config.mode === "multiplayer" && (
           <div className="flex items-center gap-2 text-white">
              <Users size={16} className={currentPlayer === 1 ? 'text-indigo-400' : 'text-rose-400'} />
              <span className="text-sm font-black uppercase tracking-widest">
                P{currentPlayer} Turn
              </span>
           </div>
        )}
      </div>
    </header>
  );
}
