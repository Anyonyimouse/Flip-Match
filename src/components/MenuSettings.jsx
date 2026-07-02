import React, { useContext } from "react";
import { Timer, Heart, Users, Palette } from "lucide-react";
import { GameContext } from "../model/GameContext";

export default function MenuSettings({ handleThemeChange }) {
  const { config, setConfig, unlockedThemes } = useContext(GameContext);

  return (
    <div className="space-y-6">
      {/* Mode Toggle */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-2">Game Mode</span>
        <div className="flex p-1.5 bg-black/60 rounded-xl border border-white/5 shadow-inner">
          {['timeTrial', 'hearts', 'multiplayer'].map((m) => (
            <button
              key={m}
              onClick={() => setConfig({...config, mode: m})}
              className={`flex-1 flex flex-col items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-black transition-all ${
                config.mode === m 
                ? 'bg-[var(--color-theme-primary)] text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)]' 
                : 'text-slate-600 hover:text-slate-400'
              }`}
            >
              {m === 'timeTrial' && <Timer size={14}/>}
              {m === 'hearts' && <Heart size={14}/>}
              {m === 'multiplayer' && <Users size={14}/>}
              <span className="mt-1">{m === 'timeTrial' ? 'TIMED' : m === 'hearts' ? 'SURVIVAL' : 'VERSUS'}</span>
            </button>
          ))}
        </div>
      </div>

      {/* VS CPU Toggle */}
      {config.mode === 'multiplayer' && (
        <div className="space-y-2 animate-in fade-in zoom-in slide-in-from-top-2 duration-300">
           <div 
             onClick={() => setConfig({...config, vsCpu: !config.vsCpu})}
             className={`flex items-center justify-between p-3 rounded-xl border-2 cursor-pointer transition-all ${
               config.vsCpu 
               ? 'border-[var(--color-theme-primary)] bg-[var(--color-theme-primary)]/10' 
               : 'border-white/5 bg-black/40'
             }`}
           >
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-300">Play vs CPU</span>
             <div className={`w-8 h-4 rounded-full p-0.5 transition-colors ${config.vsCpu ? 'bg-[var(--color-theme-primary)]' : 'bg-slate-700'}`}>
               <div className={`w-3 h-3 rounded-full bg-white transition-transform ${config.vsCpu ? 'translate-x-4' : 'translate-x-0'}`} />
             </div>
           </div>
        </div>
      )}

      {/* Difficulty Grid */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-2">Grid / Difficulty</span>
        <div className="grid grid-cols-4 gap-2">
          {['normal', 'medium', 'hard', 'expert'].map((d) => (
            <button
              key={d}
              onClick={() => setConfig({...config, diff: d})}
              className={`py-2 rounded-lg text-[10px] font-black uppercase transition-all border-2 ${
                config.diff === d 
                ? 'border-[var(--color-theme-primary)] bg-[var(--color-theme-primary)]/20 text-white shadow-[0_0_20px_rgba(var(--theme-glow),0.2)]' 
                : 'border-white/5 bg-white/5 text-slate-500 hover:border-white/10'
              }`}
            >
              {d === 'normal' && '4x4'}
              {d === 'medium' && '5x5'}
              {(d === 'hard' || d === 'expert') && '6x6'}
              <br/>
              <span className="text-[8px] opacity-70">{d}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Selector */}
      <div className="space-y-2">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest pl-2 flex items-center gap-2">
          <Palette size={12} /> Deck Theme
        </span>
        <div className="grid grid-cols-4 gap-2">
          {['emojis', 'food', 'animals', 'space'].map((t) => {
            const isUnlocked = unlockedThemes.includes(t);
            const isSelected = config.theme === t;
            return (
              <button
                key={t}
                onClick={() => handleThemeChange(t)}
                disabled={!isUnlocked}
                className={`py-2 rounded-lg text-[10px] font-black uppercase transition-all border ${
                  isSelected 
                  ? 'border-[var(--color-theme-primary)] bg-[var(--color-theme-primary)]/20 text-white' 
                  : isUnlocked 
                    ? 'border-white/5 bg-white/5 text-slate-400 hover:bg-white/10' 
                    : 'border-transparent bg-black/50 text-slate-800 cursor-not-allowed'
                }`}
              >
                {t}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
