import React, { useContext } from "react";
import { ChevronLeft, Medal, Lock, Check } from "lucide-react";
import ParticlesBackground from "../assets/Particles";
import { GameContext } from "../model/GameContext";
import { ACHIEVEMENTS } from "../model/gameLogic";

export default function Achievements({ setGameState }) {
  const { achievements } = useContext(GameContext);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden bg-[var(--color-theme-bg)]">
      <ParticlesBackground />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--theme-glow),0.15),transparent_70%)] z-1" />

      <div className="relative z-10 w-full max-w-lg flex flex-col items-center animate-in fade-in zoom-in-95 duration-500">
        
        <header className="mb-6 flex flex-col items-center gap-1 w-full relative">
          <button 
            onClick={() => setGameState("menu")}
            className="absolute left-0 top-0 p-2 text-slate-400 hover:text-white transition-colors"
          >
            <ChevronLeft size={24} />
          </button>
          <Medal className="mb-2 text-emerald-400" size={32} />
          <h1 className="text-3xl font-black text-white tracking-widest uppercase">Medals</h1>
          <p className="text-emerald-400/80 text-[10px] tracking-widest uppercase font-bold mt-1">
             Unlocked: {achievements.length} / {ACHIEVEMENTS.length}
          </p>
        </header>

        <div className="w-full grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto pb-8 pr-2 custom-scrollbar">
          {ACHIEVEMENTS.map(ach => {
            const isUnlocked = achievements.includes(ach.id);
            
            return (
              <div key={ach.id} className={`border rounded-2xl p-4 flex items-center gap-4 backdrop-blur-md transition-all ${
                isUnlocked 
                ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                : 'bg-white/[0.02] border-white/5 opacity-50 grayscale'
              }`}>
                 <div className={`p-3 rounded-xl bg-black/40 ${isUnlocked ? 'text-emerald-400' : 'text-slate-500'}`}>
                   {isUnlocked ? <Check size={24} /> : <Lock size={24} />}
                 </div>
                 <div className="flex-1 text-left">
                   <h3 className={`font-bold ${isUnlocked ? 'text-white' : 'text-slate-400'}`}>{ach.title}</h3>
                   <p className="text-slate-500 text-[10px] uppercase tracking-wider mt-1">{ach.desc}</p>
                 </div>
                 
                 <div className="flex flex-col items-end justify-center">
                    <span className="text-[10px] text-yellow-500/70 font-black uppercase tracking-widest">Reward</span>
                    <span className={`font-black ${isUnlocked ? 'text-yellow-400' : 'text-slate-600'}`}>{ach.reward} ⭐</span>
                 </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
