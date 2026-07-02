import React from "react";

export default function Card({ card, onClick, gridSize, isBurning, index = 0 }) {
  const gridSizes = {
    4: "w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 text-5xl",
    5: "w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 text-4xl",
    6: "w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 text-3xl",
  };

  if (card.removed) return <div className={`${gridSizes[gridSize]} opacity-0 pointer-events-none`} />;

  const isVisible = card.flipped || card.matched;

  return (
    <div 
      className={`${gridSizes[gridSize]} [perspective:1000px] group cursor-pointer animate-deal`}
      style={{ animationDelay: `${index * 0.03}s` }}
      onClick={!isVisible ? onClick : undefined}
    >
      <div className={`
        relative w-full h-full transition-transform duration-300 ease-[cubic-bezier(0.175,0.885,0.32,1.275)] [transform-style:preserve-3d]
        ${isVisible ? "[transform:rotateY(180deg)]" : "hover:scale-105 active:scale-95"}
      `}>
        
        {/* --- CARD BACK (Face Down) --- */}
        <div className="absolute inset-0 [backface-visibility:hidden] z-20">
          <div className="w-full h-full rounded-2xl border-2 bg-white/[0.03] border-white/10 backdrop-blur-md shadow-xl flex items-center justify-center group-hover:bg-white/[0.08] group-hover:border-white/20 transition-colors">
            <div className="relative">
              <span className="text-indigo-500/30 font-black text-2xl">✦</span>
              <div className="absolute -top-4 -left-4 w-2 h-2 border-t border-l border-white/20" />
              <div className="absolute -bottom-4 -right-4 w-2 h-2 border-b border-r border-white/20" />
            </div>
          </div>
        </div>

        {/* --- CARD FRONT (Face Up / Emoji Side) --- */}
        <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)] z-10">
          <div className={`
            w-full h-full rounded-2xl border-2 flex items-center justify-center
            ${card.isWildcard 
              ? "bg-amber-900 border-amber-400/50 shadow-[0_0_20px_rgba(251,191,36,0.5)]"
              : card.matched 
                ? "bg-indigo-500/20 border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.3)]" 
                : "bg-slate-900 border-indigo-500/50 shadow-2xl"}
          `}>
            {/* The Emoji */}
            <span className={`drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] select-none ${card.isWildcard ? 'animate-pulse scale-125' : ''}`}>
              {card.emoji}
            </span>

            {/* Winning Glow Overlay */}
            {card.matched && !card.isWildcard && (
               <div className="absolute inset-2 border border-indigo-400/10 rounded-lg animate-pulse" />
            )}

            {/* 🔥 Burn Effect */}
            {card.matched && isBurning && !card.isWildcard && (
              <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                <div className="absolute inset-0 bg-gradient-to-t from-orange-500/40 via-transparent to-transparent animate-pulse" />
                <div className="absolute inset-0 ring-4 ring-orange-500 ring-inset shadow-[0_0_30px_#f97316] mix-blend-screen" />
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}