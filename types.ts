
export type BlockType = 'grass' | 'dirt' | 'stone' | 'wood' | 'leaf' | 'glass' | 'sand' | 'bedrock' | 'planks';
export type ToolType = 'sword' | 'pickaxe' | 'axe' | 'shovel';
export type ArmorType = 'helmet' | 'chestplate' | 'leggings' | 'boots';
export type FoodType = 'apple' | 'bread' | 'meat';
export type MiscType = 'stick' | 'coal' | 'iron_ingot';
export type ItemType = BlockType | ToolType | ArmorType | FoodType | MiscType;

export interface InventoryItem {
  type: ItemType;
  count: number;
}

export type ArmorSlot = 'head' | 'chest' | 'legs' | 'feet';

export type MobType = 'zombie' | 'skeleton' | 'spider' | 'cow' | 'pig' | 'chicken';

export interface Mob {
  id: string;
  type: MobType;
  pos: [number, number, number];
  health: number;
  maxHealth: number;
}

export interface Voxel {
  pos: [number, number, number];
  type: BlockType;
}

export interface AppState {
  // Selection
  activeSlot: number;
  hotbar: (InventoryItem | null)[];
  inventory: (InventoryItem | null)[];
  armor: Record<ArmorSlot, ItemType | null>;
  craftingGrid: (InventoryItem | null)[]; // 2x2 = 4 slots
  isInventoryOpen: boolean;
  
  // World
  voxels: Voxel[];
  mobs: Mob[];
  time: number;
  
  // Stats
  health: number;
  hunger: number;
  xp: number;

  // Actions
  addVoxel: (x: number, y: number, z: number) => void;
  removeVoxel: (x: number, y: number, z: number) => void;
  attackMob: (id: string, damage: number) => void;
  saveWorld: () => void;
  resetWorld: () => void;
  updateStats: (deltaHealth: number, deltaHunger: number) => void;
  tickTime: (delta: number) => void;
  updateMobPos: (id: string, pos: [number, number, number]) => void;
  removeMob: (id: string) => void;
  
  // Inventory Actions
  setInventoryOpen: (open: boolean) => void;
  setActiveSlot: (slot: number) => void;
  equipArmor: (slot: ArmorSlot, item: ItemType | null) => void;
  moveItem: (from: { type: 'hotbar' | 'inventory' | 'crafting' | 'output', index: number }, to: { type: 'hotbar' | 'inventory' | 'crafting', index: number }) => void;
  craft: () => void;
  eat: () => void;
}

export const BLOCK_COLORS: Record<BlockType, string> = {
  grass: '#4ade80',
  dirt: '#92400e',
  stone: '#64748b',
  wood: '#78350f',
  leaf: '#166534',
  glass: '#cbd5e1',
  sand: '#fde047',
  bedrock: '#111827',
  planks: '#b45309'
};

export const ITEM_NAMES: Record<ItemType, string> = {
  grass: "Grass Block",
  dirt: "Dirt",
  stone: "Stone",
  wood: "Oak Log",
  leaf: "Oak Leaves",
  glass: "Glass",
  sand: "Sand",
  bedrock: "Bedrock",
  planks: "Oak Planks",
  sword: "Iron Sword",
  pickaxe: "Iron Pickaxe",
  axe: "Iron Axe",
  shovel: "Iron Shovel",
  helmet: "Iron Helmet",
  chestplate: "Iron Chestplate",
  leggings: "Iron Leggings",
  boots: "Iron Boots",
  apple: "Apple",
  bread: "Bread",
  meat: "Raw Meat",
  stick: "Stick",
  coal: "Coal",
  iron_ingot: "Iron Ingot"
};
