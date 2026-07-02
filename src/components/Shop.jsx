import React, { useContext } from "react";
import { ChevronLeft, ShoppingBag, Eye, Snowflake, Heart, Sparkles, Palette } from "lucide-react";
import ParticlesBackground from "../assets/Particles";
import { GameContext } from "../model/GameContext";
import { playSound } from "../utils/audio";

const SHOP_ITEMS = [
  { id: 'eye', type: 'consumable', name: 'All-Seeing Eye', desc: 'Briefly reveals all cards. (Equip in game)', price: 50, icon: Eye, color: 'text-indigo-400' },
  { id: 'freeze', type: 'consumable', name: 'Time Freeze', desc: 'Stops the clock for 5 seconds in Timed mode.', price: 50, icon: Snowflake, color: 'text-sky-400' },
  { id: 'heart', type: 'consumable', name: 'Extra Heart', desc: 'Restores 1 Heart in Survival mode.', price: 50, icon: Heart, color: 'text-rose-400' },
  { id: 'food', type: 'theme', name: 'Food Theme', desc: 'Unlock the delicious Food deck.', price: 500, icon: Palette, color: 'text-amber-400' },
  { id: 'animals', type: 'theme', name: 'Animals Theme', desc: 'Unlock the wild Animals deck.', price: 1000, icon: Palette, color: 'text-emerald-400' },
  { id: 'space', type: 'theme', name: 'Space Theme', desc: 'Unlock the cosmic Space deck.', price: 2000, icon: Palette, color: 'text-fuchsia-400' },
];

export default function Shop({ setGameState }) {
  const { coins, setCoins, inventory, setInventory, unlockedThemes, setUnlockedThemes, volume } = useContext(GameContext);

  const buyItem = (item) => {
    if (coins >= item.price) {
      if (item.type === 'theme' && unlockedThemes.includes(item.id)) return;
      
      setCoins(prev => prev - item.price);
      playSound("match", volume);

      if (item.type === 'consumable') {
        setInventory(prev => ({ ...prev, [item.id]: (prev[item.id] || 0) + 1 }));
      } else if (item.type === 'theme') {
        setUnlockedThemes(prev => [...prev, item.id]);
      }
    } else {
      playSound("mismatch", volume);
    }
  };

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
          <ShoppingBag className="mb-2 text-yellow-400" size={32} />
          <h1 className="text-3xl font-black text-white tracking-widest uppercase">Item Shop</h1>
          
          <div className="mt-2 flex items-center gap-2 bg-yellow-400/10 border border-yellow-400/20 px-6 py-2 rounded-full">
            <span className="text-yellow-400 font-black">⭐</span>
            <span className="text-white font-bold text-lg">{coins} Coins</span>
          </div>
        </header>

        <div className="w-full grid grid-cols-1 gap-4 max-h-[60vh] overflow-y-auto pb-8 pr-2 custom-scrollbar">
          {SHOP_ITEMS.map(item => {
            const isTheme = item.type === 'theme';
            const isOwned = isTheme && unlockedThemes.includes(item.id);
            const canAfford = coins >= item.price;
            
            return (
              <div key={item.id} className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-4 backdrop-blur-md">
                 <div className={`p-3 rounded-xl bg-black/40 ${item.color}`}>
                   <item.icon size={24} />
                 </div>
                 <div className="flex-1 text-left">
                   <h3 className="text-white font-bold">{item.name}</h3>
                   <p className="text-slate-400 text-[10px] uppercase tracking-wider">{item.desc}</p>
                   {!isTheme && <p className="text-slate-500 text-xs mt-1 font-bold">Owned: {inventory[item.id] || 0}</p>}
                 </div>
                 
                 <button
                   onClick={() => buyItem(item)}
                   disabled={isOwned || !canAfford}
                   className={`px-4 py-2 rounded-xl font-black text-sm flex items-center gap-1 transition-all ${
                     isOwned 
                     ? 'bg-emerald-500/20 text-emerald-400 opacity-50 cursor-not-allowed'
                     : canAfford
                       ? 'bg-yellow-400 text-black hover:bg-yellow-300 hover:scale-105 shadow-[0_0_15px_rgba(250,204,21,0.3)]'
                       : 'bg-white/5 text-slate-500 cursor-not-allowed'
                   }`}
                 >
                   {isOwned ? 'OWNED' : (
                     <>
                       {item.price} ⭐
                     </>
                   )}
                 </button>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
