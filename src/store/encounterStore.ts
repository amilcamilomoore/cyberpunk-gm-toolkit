import { create } from 'zustand';
import type { Combatant, Condition, EncounterState } from '../types/tracker';
import { createCombatant } from '../types/tracker';
import type { NPCTemplate } from '../types/npc';

interface EncounterStoreState {
  // Current encounter
  encounter: EncounterState;

  // Actions - Encounter management
  newEncounter: (name?: string) => void;
  setEncounterName: (name: string) => void;

  // Actions - Combatant management
  addCombatant: (combatant?: Partial<Combatant>) => void;
  removeCombatant: (id: string) => void;
  updateCombatant: (id: string, updates: Partial<Combatant>) => void;
  duplicateCombatant: (id: string) => void;

  // Actions - Combat operations
  dealDamage: (id: string, amount: number, toHead?: boolean) => void;
  healHP: (id: string, amount: number) => void;
  ablateSP: (id: string, amount: number, isHead?: boolean) => void;
  repairSP: (id: string, amount: number, isHead?: boolean) => void;

  // Actions - Initiative / Turn tracking
  sortByInitiative: () => void;
  nextTurn: () => void;
  prevTurn: () => void;
  setActiveCombatant: (index: number) => void;

  // Actions - Conditions
  addCondition: (combatantId: string, condition: Condition) => void;
  removeCondition: (combatantId: string, conditionId: string) => void;
  tickConditions: () => void;

  // Actions - Integration with generator
  addFromNPCTemplate: (template: NPCTemplate, rollInitiative?: boolean) => void;
  addMultipleFromTemplates: (templates: { template: NPCTemplate; count: number }[]) => void;
}

export const useEncounterStore = create<EncounterStoreState>((set, get) => ({
  encounter: {
    id: crypto.randomUUID(),
    name: 'New Encounter',
    combatants: [],
    currentRound: 1,
    activeCombatantIndex: 0,
    isActive: false,
  },

  newEncounter: (name = 'New Encounter') => {
    set({
      encounter: {
        id: crypto.randomUUID(),
        name,
        combatants: [],
        currentRound: 1,
        activeCombatantIndex: 0,
        isActive: false,
      },
    });
  },

  setEncounterName: (name) => {
    set((state) => ({
      encounter: { ...state.encounter, name },
    }));
  },

  addCombatant: (overrides) => {
    const combatant = createCombatant(overrides);
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: [...state.encounter.combatants, combatant],
      },
    }));
  },

  removeCombatant: (id) => {
    set((state) => {
      const combatants = state.encounter.combatants.filter((c) => c.id !== id);
      const activeIndex = Math.min(state.encounter.activeCombatantIndex, Math.max(0, combatants.length - 1));
      return {
        encounter: { ...state.encounter, combatants, activeCombatantIndex: activeIndex },
      };
    });
  },

  updateCombatant: (id, updates) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) =>
          c.id === id ? { ...c, ...updates } : c
        ),
      },
    }));
  },

  duplicateCombatant: (id) => {
    const original = get().encounter.combatants.find((c) => c.id === id);
    if (!original) return;

    const copy = createCombatant({
      ...original,
      name: `${original.name} (copy)`,
      conditions: [],
    });

    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: [...state.encounter.combatants, copy],
      },
    }));
  },

  dealDamage: (id, amount, toHead = false) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) => {
          if (c.id !== id) return c;

          // Ablate SP by 1 when hit
          const spField = toHead ? 'spHeadCurrent' : 'spBodyCurrent';
          const newSP = Math.max(0, c[spField] - 1);

          // Apply damage (damage has already been calculated net of SP by the user)
          const newHP = Math.max(0, c.currentHP - amount);

          // Auto-apply wound conditions
          const conditions = [...c.conditions];
          const halfHP = Math.floor(c.maxHP / 2);

          if (newHP <= 0 && !conditions.some((cond) => cond.type === 'Mortally Wounded')) {
            conditions.push({
              id: crypto.randomUUID(),
              type: 'Mortally Wounded',
            });
          } else if (newHP <= halfHP && newHP > 0 && !conditions.some((cond) => cond.type === 'Seriously Wounded')) {
            conditions.push({
              id: crypto.randomUUID(),
              type: 'Seriously Wounded',
            });
          }

          return {
            ...c,
            currentHP: newHP,
            [spField]: newSP,
            conditions,
          };
        }),
      },
    }));
  },

  healHP: (id, amount) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) =>
          c.id === id ? { ...c, currentHP: Math.min(c.maxHP, c.currentHP + amount) } : c
        ),
      },
    }));
  },

  ablateSP: (id, amount, isHead = false) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) => {
          if (c.id !== id) return c;
          const field = isHead ? 'spHeadCurrent' : 'spBodyCurrent';
          return { ...c, [field]: Math.max(0, c[field] - amount) };
        }),
      },
    }));
  },

  repairSP: (id, amount, isHead = false) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) => {
          if (c.id !== id) return c;
          const currentField = isHead ? 'spHeadCurrent' : 'spBodyCurrent';
          const maxField = isHead ? 'spHead' : 'spBody';
          return { ...c, [currentField]: Math.min(c[maxField], c[currentField] + amount) };
        }),
      },
    }));
  },

  sortByInitiative: () => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: [...state.encounter.combatants].sort((a, b) => b.initiative - a.initiative),
        activeCombatantIndex: 0,
        isActive: true,
      },
    }));
  },

  nextTurn: () => {
    set((state) => {
      const { combatants, activeCombatantIndex, currentRound } = state.encounter;
      if (combatants.length === 0) return state;

      const nextIndex = activeCombatantIndex + 1;
      if (nextIndex >= combatants.length) {
        // New round
        return {
          encounter: {
            ...state.encounter,
            activeCombatantIndex: 0,
            currentRound: currentRound + 1,
          },
        };
      }

      return {
        encounter: { ...state.encounter, activeCombatantIndex: nextIndex },
      };
    });

    // Tick condition durations at end of each combatant's turn
    get().tickConditions();
  },

  prevTurn: () => {
    set((state) => {
      const { combatants, activeCombatantIndex, currentRound } = state.encounter;
      if (combatants.length === 0) return state;

      if (activeCombatantIndex === 0) {
        if (currentRound > 1) {
          return {
            encounter: {
              ...state.encounter,
              activeCombatantIndex: combatants.length - 1,
              currentRound: currentRound - 1,
            },
          };
        }
        return state;
      }

      return {
        encounter: { ...state.encounter, activeCombatantIndex: activeCombatantIndex - 1 },
      };
    });
  },

  setActiveCombatant: (index) => {
    set((state) => ({
      encounter: { ...state.encounter, activeCombatantIndex: index },
    }));
  },

  addCondition: (combatantId, condition) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) =>
          c.id === combatantId
            ? { ...c, conditions: [...c.conditions, { ...condition, id: crypto.randomUUID() }] }
            : c
        ),
      },
    }));
  },

  removeCondition: (combatantId, conditionId) => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) =>
          c.id === combatantId
            ? { ...c, conditions: c.conditions.filter((cond) => cond.id !== conditionId) }
            : c
        ),
      },
    }));
  },

  tickConditions: () => {
    set((state) => ({
      encounter: {
        ...state.encounter,
        combatants: state.encounter.combatants.map((c) => ({
          ...c,
          conditions: c.conditions
            .map((cond) => {
              if (cond.duration === undefined) return cond;
              return { ...cond, duration: cond.duration - 1 };
            })
            .filter((cond) => cond.duration === undefined || cond.duration > 0),
        })),
      },
    }));
  },

  addFromNPCTemplate: (template, rollInitiative = true) => {
    const initiative = rollInitiative ? Math.floor(Math.random() * 10) + 1 : 0;
    const combatant = createCombatant({
      name: template.name,
      initiative,
      isPlayer: false,
      currentHP: template.hp,
      maxHP: template.hp,
      spHead: template.spHead,
      spHeadCurrent: template.spHead,
      spBody: template.spBody,
      spBodyCurrent: template.spBody,
      weapons: template.weapons,
      evasionBase: (template.stats.DEX ?? 5) + (template.skills['Evasion'] ?? 0),
      npcTemplateId: template.id,
      seriouslyWoundedThreshold: template.seriouslyWoundedThreshold ?? Math.floor(template.hp / 2),
      deathSave: template.deathSave ?? template.stats.BODY,
      deathSavesCurrent: 0,
      combatNumber: template.combatNumber ?? 0,
      ignoresSeriouslyWounded: template.ignoresSeriouslyWounded ?? false,
      canDodge: template.canDodge ?? false,
      hasShield: template.hasShield ?? false,
      shieldHP: template.shieldSDP ?? 0,
      shieldHPMax: template.shieldSDP ?? 0,
      armorType: template.armorType ?? '',
      roleAbility: template.roleAbility ?? '',
    });

    get().addCombatant(combatant);
  },

  addMultipleFromTemplates: (entries) => {
    for (const { template, count } of entries) {
      for (let i = 0; i < count; i++) {
        get().addFromNPCTemplate({
          ...template,
          name: count > 1 ? `${template.name} ${i + 1}` : template.name,
        });
      }
    }
    get().sortByInitiative();
  },
}));
