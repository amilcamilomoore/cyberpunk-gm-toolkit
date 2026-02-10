import { create } from 'zustand';
import type { Weapon, TargetProfile, CombatSettings, WeaponAnalysis } from '../types/combat';
import { createDefaultWeapon } from '../types/combat';
import { analyzeWeapon } from '../engine/damageCalc';

interface WeaponSlot {
  weapon: Weapon;
  isHeadshot: boolean;
}

interface CalculatorState {
  // Weapon slots (unlimited)
  weaponSlots: WeaponSlot[];

  // Target configuration
  target: TargetProfile;

  // Combat settings
  settings: CombatSettings;

  // Computed results (updated when inputs change)
  results: WeaponAnalysis[];

  // Actions
  addWeapon: (weapon?: Partial<Weapon>) => void;
  removeWeapon: (index: number) => void;
  updateWeapon: (index: number, updates: Partial<Weapon>) => void;
  setHeadshot: (index: number, isHeadshot: boolean) => void;
  setTarget: (updates: Partial<TargetProfile>) => void;
  setSettings: (updates: Partial<CombatSettings>) => void;
  recalculate: () => void;

  // Integration: populate from encounter manager
  loadFromCombatant: (toHitBonus: number, evasionBase: number, sp: number, weapons: Weapon[]) => void;
}

export const useCalculatorStore = create<CalculatorState>((set, get) => ({
  weaponSlots: [{ weapon: createDefaultWeapon('Pi'), isHeadshot: false }],

  target: {
    currentSP: 11,
    evasionBase: 10,
  },

  settings: {
    damageMultiplier: 1,
    autocritsDealdamage: false,
  },

  results: [],

  addWeapon: (overrides) => {
    const weapon = { ...createDefaultWeapon(), ...overrides };
    set((state) => ({
      weaponSlots: [...state.weaponSlots, { weapon, isHeadshot: false }],
    }));
    get().recalculate();
  },

  removeWeapon: (index) => {
    set((state) => ({
      weaponSlots: state.weaponSlots.filter((_, i) => i !== index),
    }));
    get().recalculate();
  },

  updateWeapon: (index, updates) => {
    set((state) => {
      const newSlots = [...state.weaponSlots];
      const oldWeapon = newSlots[index].weapon;
      const newWeapon = { ...oldWeapon, ...updates };

      // Auto-toggle halveSP when weapon type changes
      if (updates.type !== undefined && updates.halveSP === undefined) {
        newWeapon.halveSP = updates.type === 'Me';
      }

      // Auto-set autofire defaults when type changes
      if (updates.type !== undefined) {
        newWeapon.isAutofire = ['SM', 'As'].includes(updates.type);
        newWeapon.autofireMaxBullets = updates.type === 'SM' ? 3 : updates.type === 'As' ? 4 : 0;
      }

      newSlots[index] = { ...newSlots[index], weapon: newWeapon };
      return { weaponSlots: newSlots };
    });
    get().recalculate();
  },

  setHeadshot: (index, isHeadshot) => {
    set((state) => {
      const newSlots = [...state.weaponSlots];
      newSlots[index] = { ...newSlots[index], isHeadshot };
      return { weaponSlots: newSlots };
    });
    get().recalculate();
  },

  setTarget: (updates) => {
    set((state) => ({
      target: { ...state.target, ...updates },
    }));
    get().recalculate();
  },

  setSettings: (updates) => {
    set((state) => ({
      settings: { ...state.settings, ...updates },
    }));
    get().recalculate();
  },

  recalculate: () => {
    const { weaponSlots, target, settings } = get();
    const results: WeaponAnalysis[] = weaponSlots.map(({ weapon, isHeadshot }) => ({
      weapon,
      isHeadshot,
      results: analyzeWeapon(weapon, target, isHeadshot, settings),
    }));
    set({ results });
  },

  loadFromCombatant: (toHitBonus, evasionBase, sp, weapons) => {
    const slots: WeaponSlot[] = weapons.length > 0
      ? weapons.map((w) => ({ weapon: { ...w, toHitBonus }, isHeadshot: false }))
      : [{ weapon: { ...createDefaultWeapon(), toHitBonus }, isHeadshot: false }];

    set({
      weaponSlots: slots,
      target: { currentSP: sp, evasionBase },
    });
    get().recalculate();
  },
}));
