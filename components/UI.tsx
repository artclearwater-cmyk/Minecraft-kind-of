
import React from 'react';
import { useStore } from '../store';
import { ItemType, ITEM_NAMES, ArmorSlot, BLOCK_COLORS } from '../types';
import { 
  Trash2, Save, Mountain, Home, Heart, Coffee, 
  Sword, Pickaxe, Axe, Shovel, Shield, User, X, Zap
} from 'lucide-react';

const ITEM_ICONS: Record<ItemType, React.ReactNode> = {
  grass: <div className="w-8 h-8 bg-[#4ade80] rounded-sm" />,
  dirt: <div className="w-8 h-8 bg-[#92400e] rounded-sm" />,
  stone: <div className="w-8 h-8 bg-[#64748b] rounded-sm" />,
  wood: <div className="w-8 h-8 bg-[#78350f] rounded-sm" />,
  leaf: <div className="w-8 h-8 bg-[#166534] rounded-sm" />,
  glass: <div className="w-8 h-8 bg-[#cbd5e1] opacity-40 rounded-sm" />,
  sand: <div className="w-8 h-8 bg-[#fde047] rounded-sm" />,
  bedrock: <div className="w-8 h-8 bg-[#111827] rounded-sm" />,
  planks: <div className="w-8 h-8 bg-[#b45309] rounded-sm" />,
  sword: <Sword className="w-8 h-8 text-slate-300" />,
  pickaxe: <Pickaxe className="w-8 h-8 text-slate-300" />,
  axe: <Axe className="w-8 h-8 text-slate-300" />,
  shovel: <Shovel className="w-8 h-8 text-slate-300" />,
  helmet: <div className="w-8 h-6 bg-slate-400 rounded-t-lg border-2 border-slate-300" />,
  chestplate: <Shield className="w-8 h-8 text-slate-400" />,
  leggings: <div className="w-8 h-8 border-x-4 border-slate-400" />,
  boots: <div className="w-8 h-4 flex gap-1"><div className="w-3 h-full bg-slate-500"/><div className="w-3 h-full bg-slate-500"/></div>,
  apple: <div className="w-6 h-6 bg-red-600 rounded-full" />,
  bread: <div className="w-8 h-4 bg-yellow-700 rounded-md" />,
  meat: <div className="w-8 h-6 bg-red-400 rounded-sm" />,
  stick: <div className="w-1 h-8 bg-amber-900 rotate-45" />,
  coal: <div className="w-6 h-6 bg-gray-900 rounded-full" />,
  iron_ingot: <div className="w-8 h-4 bg-slate-200 rounded-sm border" />
};

const Slot = ({ item, onClick, active = false, label }: { item: any, onClick?: () => void, active?: boolean, label?: string }) => (
  <div 
    onClick={onClick}
    className={`group w-14 h-14 bg-[#8b8b8b] border-2 rounded-sm flex items-center justify-center cursor-pointer transition-all relative
      ${active ? 'border-white scale-105 z-10 shadow-xl' : 'border-[#373737] hover:bg-[#a0a0a0]'}`}
  >
    {item ? ITEM_ICONS[item.type as ItemType] : label && <span className="text-black/20 text-[8px] font-bold uppercase">{label}</span>}
    {item && item.count > 1 && (
      <span className="absolute bottom-0.5 right-1 text-[10px] font-bold text-white drop-shadow-md pixel-font">
        {item.count}
      </span>
    )}
    {item && (
      <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-black/90 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-50">
        {ITEM_NAMES[item.type as ItemType]}
      </div>
    )}
  </div>
);

const InventoryOverlay = () => {
  const { inventory, hotbar, armor, craftingGrid, setInventoryOpen, moveItem, equipArmor } = useStore();
  const [selected, setSelected] = React.useState<{ type: 'hotbar' | 'inventory' | 'crafting', index: number } | null>(null);

  const handleSlotClick = (type: 'hotbar' | 'inventory' | 'crafting', index: number) => {
    if (!selected) {
      const arr = type === 'hotbar' ? hotbar : type === 'inventory' ? inventory : craftingGrid;
      if (arr[index]) setSelected({ type, index });
    } else {
      moveItem(selected, { type, index });
      setSelected(null);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 pointer-events-auto">
      <div className="bg-[#c6c6c6] border-4 border-t-white border-l-white border-r-[#555] border-b-[#555] p-6 shadow-2xl relative">
        <button onClick={() => setInventoryOpen(false)} className="absolute -top-10 -right-10 text-white hover:text-red-400 transition-colors">
          <X className="w-8 h-8" />
        </button>
        
        <div className="flex gap-12">
          {/* Player & Armor */}
          <div className="flex flex-col gap-1">
             <h3 className="text-black text-[10px] font-bold mb-2 uppercase">Armor</h3>
             {(['head', 'chest', 'legs', 'feet'] as ArmorSlot[]).map(slot => (
               <Slot key={slot} item={armor[slot] ? { type: armor[slot], count: 1 } : null} label={slot} onClick={() => equipArmor(slot, null)} />
             ))}
          </div>

          <div className="w-32 h-56 bg-black/10 border-2 border-[#555] rounded flex items-center justify-center">
             <User className="w-20 h-20 text-[#555]" />
          </div>

          {/* 2x2 Crafting */}
          <div className="flex flex-col items-center gap-2">
            <h3 className="text-black text-[10px] font-bold mb-2 uppercase">Crafting</h3>
            <div className="grid grid-cols-2 gap-1 bg-black/5 p-2 rounded">
              {craftingGrid.map((item, i) => (
                <Slot key={i} item={item} onClick={() => handleSlotClick('crafting', i)} />
              ))}
            </div>
            <div className="w-1 h-4 bg-[#555]" />
            <Slot item={null} label="Out" />
          </div>
        </div>

        {/* Main Inventory */}
        <div className="mt-8">
          <h3 className="text-black text-[10px] font-bold mb-2 uppercase">Inventory</h3>
          <div className="grid grid-cols-9 gap-1">
            {inventory.map((item, i) => (
              <Slot key={i} item={item} onClick={() => handleSlotClick('inventory', i)} active={selected?.type === 'inventory' && selected.index === i} />
            ))}
          </div>
        </div>

        {/* Hotbar */}
        <div className="mt-4 border-t-2 border-[#555] pt-4 grid grid-cols-9 gap-1">
          {hotbar.map((item, i) => (
            <Slot key={i} item={item} onClick={() => handleSlotClick('hotbar', i)} active={selected?.type === 'hotbar' && selected.index === i} />
          ))}
        </div>
      </div>
    </div>
  );
};

export const UI: React.FC = () => {
  const { activeSlot, hotbar, health, hunger, xp, time, isInventoryOpen, saveWorld, generateTerrain, eat } = useStore();

  const hours = Math.floor(time / 1000);
  const minutes = Math.floor((time % 1000) / 1000 * 60);
  const currentItem = hotbar[activeSlot];

  return (
    <div className="fixed inset-0 pointer-events-none flex flex-col justify-between p-6 select-none font-sans">
      {isInventoryOpen && <InventoryOverlay />}

      {/* Top HUD */}
      <div className="flex justify-between items-start w-full">
        <div className="bg-black/60 p-3 rounded-lg border border-white/10 pointer-events-auto flex items-center gap-4">
           <div className="flex flex-col">
              <span className="text-white font-bold text-xs uppercase tracking-tighter">Day {Math.floor(time / 24000) + 1}</span>
              <span className="text-white/40 text-[9px] font-mono">{hours.toString().padStart(2,'0')}:{minutes.toString().padStart(2,'0')}</span>
           </div>
           <div className="flex gap-2">
              <button onClick={saveWorld} className="p-1.5 hover:bg-white/10 rounded transition-colors"><Save className="w-4 h-4 text-blue-400" /></button>
              <button onClick={generateTerrain} className="p-1.5 hover:bg-white/10 rounded transition-colors"><Mountain className="w-4 h-4 text-emerald-400" /></button>
           </div>
        </div>

        <div className="flex flex-col items-end gap-1">
           <div className="flex gap-2">
              {Array.from({length: 10}).map((_, i) => (
                <Heart key={i} className={`w-4 h-4 ${i * 10 < health ? 'text-red-500 fill-red-500' : 'text-gray-600'}`} />
              ))}
           </div>
           <div className="flex gap-2">
              {Array.from({length: 10}).map((_, i) => (
                <Coffee key={i} className={`w-4 h-4 ${i * 10 < hunger ? 'text-[#92400e] fill-[#92400e]' : 'text-gray-600'}`} />
              ))}
           </div>
        </div>
      </div>

      {/* Crosshair */}
      {!isInventoryOpen && (
        <div className="absolute inset-0 flex items-center justify-center opacity-40">
           <div className="absolute w-4 h-0.5 bg-white"></div>
           <div className="absolute h-4 w-0.5 bg-white"></div>
        </div>
      )}

      {/* Bottom Center UI */}
      <div className="w-full flex flex-col items-center gap-2 mb-2 pointer-events-auto">
        {currentItem && (
          <div className="bg-black/80 px-4 py-1 rounded text-white text-[10px] font-bold uppercase tracking-widest border border-white/10 animate-fade-in">
             {ITEM_NAMES[currentItem.type]}
          </div>
        )}
        
        {/* XP Bar */}
        <div className="w-full max-w-sm h-1.5 bg-black/40 rounded-full border border-white/5 overflow-hidden">
           <div className="h-full bg-lime-400 transition-all duration-500" style={{ width: `${(xp % 1000) / 10}%` }}></div>
        </div>

        {/* Main Hotbar */}
        <div className="flex items-end gap-1 bg-black/80 p-1 rounded-sm border-2 border-white/10 shadow-2xl">
          {hotbar.map((item, i) => (
            <Slot key={i} item={item} active={activeSlot === i} onClick={() => useStore.getState().setActiveSlot(i)} />
          ))}
          <div className="w-px h-10 bg-white/10 mx-2" />
          <button 
            onClick={eat}
            className="w-14 h-14 bg-amber-600/20 hover:bg-amber-600/40 border-2 border-amber-600/40 rounded flex items-center justify-center text-amber-400 transition-colors"
          >
            <Zap className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};
