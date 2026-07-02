import React from "react";
import { Eye, Snowflake, Heart } from "lucide-react";

export default function GameInventory({ config, inventory, hearts, maxHearts, useItem }) {
  if (config.mode === "multiplayer") return null;

  return (
    <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-center gap-4 bg-black/40 p-3 rounded-2xl border border-white/10 backdrop-blur-md animate-in slide-in-from-right-10 fade-in duration-500">
       <InventorySlot 
         icon={Eye} color="text-indigo-400" count={inventory.eye || 0} 
         onClick={() => useItem('eye')} 
       />
       <InventorySlot 
         icon={Snowflake} color="text-sky-400" count={inventory.freeze || 0} 
         disabled={config.mode !== 'timeTrial'}
         onClick={() => useItem('freeze')} 
       />
       <InventorySlot 
         icon={Heart} color="text-rose-400" count={inventory.heart || 0} 
         disabled={config.mode !== 'hearts' || hearts >= maxHearts}
         onClick={() => useItem('heart')} 
       />
    </div>
  );
}

function InventorySlot({ icon: Icon, color, count, onClick, disabled }) {
  return (
    <button 
      onClick={onClick}
      disabled={count <= 0 || disabled}
      className={`relative p-3 rounded-xl transition-all ${
        count > 0 && !disabled
        ? `bg-white/10 hover:bg-white/20 active:scale-95 ${color}` 
        : 'bg-white/5 text-slate-600 cursor-not-allowed opacity-50'
      }`}
    >
      <Icon size={24} />
      <div className="absolute -top-2 -right-2 bg-slate-800 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border border-slate-600">
        {count}
      </div>
    </button>
  );
}
