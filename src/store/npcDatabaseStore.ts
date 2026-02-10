import { create } from 'zustand';
import type { NPCTemplate, ThreatTier } from '../types/npc';
import { npcDB } from '../db/npcDatabase';

interface NPCDatabaseState {
  // NPC collection
  npcs: NPCTemplate[];
  isLoading: boolean;
  isSeeded: boolean;

  // Filters
  searchQuery: string;
  threatFilter: ThreatTier | 'All';
  roleFilter: string;
  tagFilter: string;
  sourceFilter: string;
  categoryFilter: string;

  // Actions
  loadNPCs: () => Promise<void>;
  addNPC: (npc: NPCTemplate) => Promise<void>;
  updateNPC: (id: string, updates: Partial<NPCTemplate>) => Promise<void>;
  deleteNPC: (id: string) => Promise<void>;
  importNPCs: (npcs: NPCTemplate[]) => Promise<void>;
  seedNPCs: (npcs: NPCTemplate[]) => Promise<void>;
  exportNPCs: () => NPCTemplate[];

  // Filter actions
  setSearchQuery: (query: string) => void;
  setThreatFilter: (tier: ThreatTier | 'All') => void;
  setRoleFilter: (role: string) => void;
  setTagFilter: (tag: string) => void;
  setSourceFilter: (source: string) => void;
  setCategoryFilter: (category: string) => void;

  // Computed
  filteredNPCs: () => NPCTemplate[];
  uniqueSources: () => string[];
  uniqueCategories: () => string[];
  uniqueRoles: () => string[];
}

export const useNPCDatabaseStore = create<NPCDatabaseState>((set, get) => ({
  npcs: [],
  isLoading: false,
  isSeeded: false,

  searchQuery: '',
  threatFilter: 'All',
  roleFilter: '',
  tagFilter: '',
  sourceFilter: '',
  categoryFilter: '',

  loadNPCs: async () => {
    set({ isLoading: true });
    try {
      const npcs = await npcDB.npcs.toArray();
      set({ npcs, isLoading: false, isSeeded: npcs.length > 0 });
    } catch {
      set({ isLoading: false });
    }
  },

  addNPC: async (npc) => {
    await npcDB.npcs.add(npc);
    set((state) => ({ npcs: [...state.npcs, npc] }));
  },

  updateNPC: async (id, updates) => {
    await npcDB.npcs.update(id, updates);
    set((state) => ({
      npcs: state.npcs.map((n) => (n.id === id ? { ...n, ...updates } : n)),
    }));
  },

  deleteNPC: async (id) => {
    await npcDB.npcs.delete(id);
    set((state) => ({
      npcs: state.npcs.filter((n) => n.id !== id),
    }));
  },

  importNPCs: async (npcs) => {
    await npcDB.npcs.bulkAdd(npcs);
    const all = await npcDB.npcs.toArray();
    set({ npcs: all });
  },

  seedNPCs: async (npcs) => {
    // Only seed if database is empty
    const count = await npcDB.npcs.count();
    if (count > 0) {
      set({ isSeeded: true });
      return;
    }
    await npcDB.npcs.bulkAdd(npcs);
    const all = await npcDB.npcs.toArray();
    set({ npcs: all, isSeeded: true });
  },

  exportNPCs: () => get().npcs,

  setSearchQuery: (query) => set({ searchQuery: query }),
  setThreatFilter: (tier) => set({ threatFilter: tier }),
  setRoleFilter: (role) => set({ roleFilter: role }),
  setTagFilter: (tag) => set({ tagFilter: tag }),
  setSourceFilter: (source) => set({ sourceFilter: source }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),

  filteredNPCs: () => {
    const { npcs, searchQuery, threatFilter, roleFilter, tagFilter, sourceFilter, categoryFilter } = get();
    return npcs.filter((npc) => {
      if (searchQuery && !npc.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
      if (threatFilter !== 'All' && npc.threatTier !== threatFilter) return false;
      if (roleFilter && npc.role !== roleFilter) return false;
      if (tagFilter && !npc.tags.includes(tagFilter)) return false;
      if (sourceFilter && npc.source !== sourceFilter) return false;
      if (categoryFilter && npc.category !== categoryFilter) return false;
      return true;
    });
  },

  uniqueSources: () => {
    const sources = new Set(get().npcs.map((n) => n.source));
    return Array.from(sources).sort();
  },

  uniqueCategories: () => {
    const cats = new Set(get().npcs.map((n) => n.category));
    return Array.from(cats).sort();
  },

  uniqueRoles: () => {
    const roles = new Set(get().npcs.map((n) => n.role).filter(Boolean));
    return Array.from(roles).sort();
  },
}));
