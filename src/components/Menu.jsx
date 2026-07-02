import React, { useContext } from "react";
import { Trophy, Play, Timer, Heart, Target, Sparkles, Users, Volume2, VolumeX, Palette, ShoppingBag, Medal } from "lucide-react";
import ParticlesBackground from "../assets/Particles"; 
import { GameContext } from "../model/GameContext";
import { playSound } from "../utils/audio";
import MenuSettings from "./MenuSettings";

export default function Menu({ setGameState }) {
  const { config, setConfig, volume, setVolume, unlockedThemes, coins } = useContext(GameContext);

  const handleStart = () => {
    playSound("flip", volume);
    setGameState("playing");
  };

  const handleThemeChange = (t) => {
    if (unlockedThemes.includes(t)) {
      setConfig({ ...config, theme: t });
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden bg-[var(--color-theme-bg)] transition-colors duration-500">
      <div className="absolute inset-0 z-0">
        <ParticlesBackground />
      </div>
      
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(var(--theme-glow),0.15),transparent_70%)] z-1" />

      {/* Top Header info (Coins & Volume) */}
      <div className="absolute top-6 w-full max-w-md px-8 flex items-center justify-between z-30">
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 px-4 py-2 rounded-full">
           <span className="text-yellow-400 font-black">⭐</span>
           <span className="text-white font-bold">{coins} Coins</span>
        </div>

        <button 
          onClick={() => {
             const newVol = volume > 0 ? 0 : 1;
             setVolume(newVol);
             if (newVol > 0) playSound("match", newVol);
          }}
          className="p-3 bg-white/5 border border-white/10 rounded-full text-slate-400 hover:text-white transition-colors"
        >
          {volume > 0 ? <Volume2 size={20} /> : <VolumeX size={20} />}
        </button>
      </div>

      <div className="relative z-20 w-full max-w-md px-8 flex flex-col items-center mt-12">
        <div className="mb-8 flex flex-col items-center gap-2 text-center animate-in fade-in zoom-in-95 duration-700">
            <h1 className="text-7xl font-black tracking-tighter text-white drop-shadow-[0_0_40px_rgba(255,255,255,0.25)] italic">
                FLIPMATCH
            </h1>
            <div className="flex items-center gap-3 opacity-30 mt-2">
                <div className="h-[1px] w-8 bg-white" />
                <span className="text-[10px] uppercase tracking-[0.6em] font-bold text-white">Challenge yourself</span>
                <div className="h-[1px] w-8 bg-white" />
            </div>
        </div>

        <div className="w-full space-y-4 mb-6">
          <button 
            onClick={handleStart}
            className="group relative w-full py-5 bg-[var(--color-theme-primary)] text-white rounded-3xl font-black text-xl transition-all hover:scale-[1.05] active:scale-95 flex items-center justify-center gap-4 shadow-[0_0_60px_rgba(var(--theme-glow),0.4)]"
          >
            <Play size={24} fill="currentColor" />
            START
          </button>

          <div className="grid grid-cols-3 gap-3">
             <button 
               onClick={() => setGameState("shop")}
               className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-xl rounded-2xl font-bold text-slate-300 transition-all flex flex-col items-center justify-center gap-1"
             >
               <ShoppingBag size={18} className="text-yellow-400" />
               <span className="text-[10px] uppercase tracking-widest">Shop</span>
             </button>
             
             <button 
               onClick={() => setGameState("achievements")}
               className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-xl rounded-2xl font-bold text-slate-300 transition-all flex flex-col items-center justify-center gap-1"
             >
               <Medal size={18} className="text-emerald-400" />
               <span className="text-[10px] uppercase tracking-widest">Medals</span>
             </button>

             <button 
               onClick={() => setGameState("leaderboard")}
               className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-xl rounded-2xl font-bold text-slate-300 transition-all flex flex-col items-center justify-center gap-1"
             >
               <Trophy size={18} className="text-sky-400" />
               <span className="text-[10px] uppercase tracking-widest">Ranks</span>
             </button>
          </div>
        </div>

        {/* Console Settings Panel */}
        <div className="w-full p-6 bg-white/[0.02] border border-white/[0.08] rounded-[2rem] backdrop-blur-3xl shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[var(--color-theme-glow)] blur-3xl pointer-events-none opacity-20" />
          
            <MenuSettings handleThemeChange={handleThemeChange} />
        </div> 
      </div>
    </div>
  );
}