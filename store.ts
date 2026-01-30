
import { create } from 'zustand';
import { nanoid } from 'nanoid';
import { AppState, BlockType, Voxel, Mob, MobType, InventoryItem, ItemType, ArmorSlot } from './types';

const getLocalStorage = (key: string) => JSON.parse(window.localStorage.getItem(key) || 'null');
const setLocalStorage = (key: string, value: any) => window.localStorage.setItem(key, JSON.stringify(value));

const generateTerrainData = (size: number = 48): Voxel[] => {
  const newVoxels: Voxel[] = [];
  const treeChance = 0.01;

  for (let x = -size / 2; x < size / 2; x++) {
    for (let z = -size / 2; z < size / 2; z++) {
      // Biome calculation
      const noise = Math.sin(x / 10) * Math.cos(z / 10);
      const isDesert = noise > 0.6;
      
      const height = Math.floor(Math.sin(x / 8) * 3 + Math.cos(z / 8) * 3);
      
      // Surface layer
      const surfaceType: BlockType = isDesert ? 'sand' : 'grass';
      newVoxels.push({ pos: [x, height, z], type: surfaceType });

      // Sub-surface
      newVoxels.push({ pos: [x, height - 1, z], type: isDesert ? 'sand' : 'dirt' });
      newVoxels.push({ pos: [x, height - 2, z], type: 'dirt' });

      // Stone and Bedrock
      for (let y = height - 3; y >= -10; y--) {
        if (y === -10) {
          newVoxels.push({ pos: [x, y, z], type: 'bedrock' });
        } else {
          newVoxels.push({ pos: [x, y, z], type: 'stone' });
        }
      }

      // Trees
      if (!isDesert && Math.random() < treeChance) {
        for (let ty = 1; ty <= 4; ty++) newVoxels.push({ pos: [x, height + ty, z], type: 'wood' });
        for (let lx = -2; lx <= 2; lx++) {
          for (let lz = -2; lz <= 2; lz++) {
            for (let ly = 0; ly <= 2; ly++) {
              if (Math.sqrt(lx * lx + ly * ly + lz * lz) < 2.2) {
                newVoxels.push({ pos: [x + lx, height + 4 + ly, z + lz], type: 'leaf' });
              }
            }
          }
        }
      }
    }
  }
  return newVoxels;
};

const defaultHotbar = (): (InventoryItem | null)[] => {
  const arr = new Array(9).fill(null);
  arr[0] = { type: 'sword', count: 1 };
  arr[1] = { type: 'pickaxe', count: 1 };
  arr[2] = { type: 'grass', count: 64 };
  arr[3] = { type: 'apple', count: 16 };
  return arr;
};

const CRAFTING_RECIPES: Record<string, InventoryItem> = {
  'wood,,': { type: 'planks', count: 4 },
  'planks,,planks,': { type: 'stick', count: 4 },
  'planks,planks,planks,planks': { type: 'stick', count: 4 }, // Placeholder for actual grid layout logic
};

export const useStore = create<AppState & { generateTerrain: () => void; spawnVillage: () => void }>((set) => ({
  activeSlot: 0,
  hotbar: defaultHotbar(),
  inventory: new Array(27).fill(null),
  armor: { head: null, chest: null, legs: null, feet: null },
  craftingGrid: new Array(4).fill(null),
  isInventoryOpen: false,
  voxels: getLocalStorage('voxels') || generateTerrainData(),
  mobs: [],
  time: 6000,
  health: 100,
  hunger: 100,
  xp: 0,

  setInventoryOpen: (open) => set({ isInventoryOpen: open }),
  setActiveSlot: (slot) => set({ activeSlot: slot }),
  equipArmor: (slot, item) => set((state) => ({ armor: { ...state.armor, [slot]: item } })),

  moveItem: (from, to) => set((state) => {
    const nextState: any = { hotbar: [...state.hotbar], inventory: [...state.inventory], craftingGrid: [...state.craftingGrid] };
    const getArr = (t: string) => t === 'hotbar' ? nextState.hotbar : t === 'inventory' ? nextState.inventory : nextState.craftingGrid;
    
    const sourceArr = getArr(from.type);
    const destArr = getArr(to.type);
    
    const temp = sourceArr[from.index];
    sourceArr[from.index] = destArr[to.index];
    destArr[to.index] = temp;
    
    return nextState;
  }),

  addVoxel: (x, y, z) => set((state) => {
    const item = state.hotbar[state.activeSlot];
    if (!item || !['grass', 'dirt', 'stone', 'wood', 'leaf', 'glass', 'sand', 'bedrock', 'planks'].includes(item.type)) return state;
    if (item.type === 'bedrock') return state;
    
    const newHotbar = [...state.hotbar];
    newHotbar[state.activeSlot] = { ...item, count: item.count - 1 };
    if (newHotbar[state.activeSlot]!.count <= 0) newHotbar[state.activeSlot] = null;

    return { voxels: [...state.voxels, { pos: [x, y, z], type: item.type as BlockType }], hotbar: newHotbar };
  }),

  removeVoxel: (x, y, z) => set((state) => {
    const voxel = state.voxels.find(v => v.pos[0] === x && v.pos[1] === y && v.pos[2] === z);
    if (!voxel || voxel.type === 'bedrock') return state;
    return { voxels: state.voxels.filter(v => v !== voxel) };
  }),

  attackMob: (id, damage) => set((state) => {
    const newMobs = state.mobs.map(m => {
      if (m.id === id) {
        const newHealth = m.health - damage;
        return { ...m, health: newHealth };
      }
      return m;
    }).filter(m => m.health > 0);
    
    const xpGain = state.mobs.length > newMobs.length ? 50 : 0;
    return { mobs: newMobs, xp: state.xp + xpGain };
  }),

  saveWorld: () => set((state) => { setLocalStorage('voxels', state.voxels); return state; }),
  resetWorld: () => set(() => ({ voxels: [] })),
  generateTerrain: () => set(() => ({ voxels: generateTerrainData() })),
  spawnVillage: () => set(state => state),

  updateStats: (deltaHealth, deltaHunger) => set((state) => {
    let finalDmg = deltaHealth;
    if (deltaHealth < 0) {
      const armorVal = Object.values(state.armor).filter(v => v !== null).length * 0.15;
      finalDmg = deltaHealth * (1 - armorVal);
    }
    return {
      health: Math.min(100, Math.max(0, state.health + finalDmg)),
      hunger: Math.min(100, Math.max(0, state.hunger + deltaHunger))
    };
  }),

  tickTime: (delta) => set((state) => {
    const nextTime = (state.time + delta * 150) % 24000;
    
    // Mob spawning logic
    let nextMobs = [...state.mobs];
    const isNight = nextTime > 13000 && nextTime < 23000;
    
    if (Math.random() < 0.01 && nextMobs.length < 20) {
      const pos: [number, number, number] = [(Math.random() - 0.5) * 80, 5, (Math.random() - 0.5) * 80];
      const type: MobType = isNight ? (Math.random() > 0.5 ? 'zombie' : 'skeleton') : 'cow';
      nextMobs.push({ id: nanoid(), type, pos, health: 20, maxHealth: 20 });
    }

    return { time: nextTime, mobs: nextMobs };
  }),

  updateMobPos: (id, pos) => set((state) => ({
    mobs: state.mobs.map(m => m.id === id ? { ...m, pos } : m)
  })),

  removeMob: (id) => set((state) => ({ mobs: state.mobs.filter(m => m.id !== id) })),

  craft: () => set((state) => {
     // Simple crafting logic placeholder
     return state;
  }),

  eat: () => set((state) => {
    const item = state.hotbar[state.activeSlot];
    if (item && ['apple', 'bread', 'meat'].includes(item.type)) {
      const newHotbar = [...state.hotbar];
      newHotbar[state.activeSlot] = { ...item, count: item.count - 1 };
      if (newHotbar[state.activeSlot]!.count <= 0) newHotbar[state.activeSlot] = null;
      return { hunger: Math.min(100, state.hunger + 20), hotbar: newHotbar };
    }
    return state;
  }),
}));
