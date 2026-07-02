import React from "react";
import { getRank, calculateScore } from "../model/gameLogic";
import ParticlesBackground from "../assets/Particles.jsx";
import { Award, Flame, Target, ChevronRight, Users } from "lucide-react";

export default function ResultScreen({ lastResult, config, setGameState }) {
  const isMultiplayer = config.mode === "multiplayer";
  
  let rankStr = "C";
  let finalScore = 0;
  
  if (!isMultiplayer) {
    finalScore = calculateScore(lastResult.stats, config.mode);
    rankStr = getRank(finalScore, config.mode, config.diff);
  }

  const getRankColor = (r) => {
    switch(r) {
      case 'S': return 'text-yellow-400';
      case 'A': return 'text-emerald-400';
      case 'B': return 'text-sky-400';
      default: return 'text-indigo-400';
    }
  };

  const activeColor = isMultiplayer 
    ? (lastResult.stats.winner === 1 ? 'text-indigo-400' : lastResult.stats.winner === 2 ? 'text-rose-400' : 'text-slate-400')
    : getRankColor(rankStr);
    
  const glowColor = activeColor.replace('text-', 'bg-');

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      <ParticlesBackground />
      
      <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full blur-[120px] opacity-20 -z-10 animate-pulse ${glowColor}`} />

      <div className="relative z-10 w-full max-w-sm flex flex-col items-center animate-in fade-in zoom-in-95 duration-1000">
        
        <header className="mb-4 flex flex-col items-center gap-1">
          {isMultiplayer ? <Users className={`mb-2 ${activeColor}`} size={28} /> : <Award className={`mb-2 ${activeColor}`} size={28} />}
          <p className="text-slate-500 font-bold uppercase tracking-[0.4em] text-[10px]">
            {isMultiplayer ? "Versus Results" : "Performance Review"}
          </p>
        </header>

        {/* Hero Rank Display */}
        <div className="relative mb-12 group transition-transform hover:scale-105 duration-500">
          <h1 className={`text-[8rem] sm:text-[10rem] font-black leading-none tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.1)] ${activeColor}`}>
            {isMultiplayer ? (lastResult.stats.winner === 0 ? "TIE" : `P${lastResult.stats.winner}`) : rankStr}
          </h1>
          <p className="absolute bottom-6 left-1/2 -translate-x-1/2 font-black text-white/10 text-xl tracking-[0.8em] uppercase select-none">
            {isMultiplayer ? (lastResult.stats.winner === 0 ? "DRAW" : "WINS") : "RANK"}
          </p>
        </div>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-10 w-full">
          {isMultiplayer ? (
             <>
               <div className={`bg-white/[0.03] backdrop-blur-xl p-5 rounded-[2rem] border ${lastResult.stats.winner === 1 ? 'border-indigo-500/50' : 'border-white/5'} flex flex-col items-center justify-center`}>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Player 1</p>
                  <p className="font-black text-2xl text-indigo-400">{lastResult.stats.score1}</p>
               </div>
               <div className={`bg-white/[0.03] backdrop-blur-xl p-5 rounded-[2rem] border ${lastResult.stats.winner === 2 ? 'border-rose-500/50' : 'border-white/5'} flex flex-col items-center justify-center`}>
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Player 2</p>
                  <p className="font-black text-2xl text-rose-400">{lastResult.stats.score2}</p>
               </div>
             </>
          ) : (
             <>
                <div className="bg-white/[0.03] backdrop-blur-xl p-5 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center group transition-colors hover:bg-white/[0.06]">
                  <Flame size={16} className="text-orange-500 mb-2 opacity-50" />
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Max Streak</p>
                  <p className="font-black text-2xl text-orange-500 italic">
                    {lastResult.stats.maxStreak}
                  </p>
                </div>

                <div className="bg-white/[0.03] backdrop-blur-xl p-5 rounded-[2rem] border border-white/5 flex flex-col items-center justify-center group transition-colors hover:bg-white/[0.06]">
                  <Target size={16} className="text-indigo-400 mb-2 opacity-50" />
                  <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Score</p>
                  <p className="font-black text-2xl text-white">
                    {finalScore}
                  </p>
                </div>
             </>
          )}
        </div>
        
        {/* Earned Coins */}
        <div className="w-full flex items-center justify-center gap-2 mb-6 p-4 rounded-2xl bg-yellow-400/10 border border-yellow-400/20">
           <span className="text-yellow-400 font-black">⭐</span>
           <span className="text-yellow-400 font-bold">+{lastResult.stats.earnedCoins || 0} Coins Earned</span>
        </div>

        {/* Call to Action */}
        <div className="w-full space-y-4">
          <button 
            onClick={() => setGameState("menu")} 
            className="group w-full py-5 bg-white text-black rounded-2xl font-black text-sm tracking-[0.2em] uppercase transition-all hover:bg-slate-200 active:scale-95 flex items-center justify-center gap-2 shadow-[0_20px_40px_rgba(255,255,255,0.1)]"
          >
            Confirm & Exit
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>
    </div>
  );
}