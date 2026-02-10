import type { Weapon } from './combat';

export type ConditionType =
  | 'Seriously Wounded'
  | 'Mortally Wounded'
  | 'On Fire'
  | 'Prone'
  | 'Stunned'
  | 'Blinded'
  | 'Deafened'
  | 'Grappled'
  | 'Custom';

export const STANDARD_CONDITIONS: ConditionType[] = [
  'Seriously Wounded',
  'Mortally Wounded',
  'On Fire',
  'Prone',
  'Stunned',
  'Blinded',
  'Deafened',
  'Grappled',
];

export interface Condition {
  id: string;
  type: ConditionType;
  customName?: string;
  duration?: number;          // Rounds remaining; undefined = permanent until removed
}

export interface Combatant {
  id: string;
  name: string;
  initiative: number;
  isPlayer: boolean;
  currentHP: number;
  maxHP: number;
  spHead: number;
  spHeadCurrent: number;
  spBody: number;
  spBodyCurrent: number;
  weapons: Weapon[];
  conditions: Condition[];
  evasionBase: number;
  notes: string;
  npcTemplateId?: string;     // Link back to NPC database if spawned from generator

  // New fields from Phase 5
  seriouslyWoundedThreshold: number;
  deathSave: number;
  deathSavesCurrent: number;  // Accumulated death save penalties (increases each time)
  combatNumber: number;
  ignoresSeriouslyWounded: boolean;
  canDodge: boolean;
  hasShield: boolean;
  shieldHP: number;
  shieldHPMax: number;
  armorType: string;
  roleAbility: string;
}

export interface EncounterState {
  id: string;
  name: string;
  combatants: Combatant[];
  currentRound: number;
  activeCombatantIndex: number;
  isActive: boolean;
}

export function createCombatant(overrides: Partial<Combatant> = {}): Combatant {
  return {
    id: crypto.randomUUID(),
    name: 'New Combatant',
    initiative: 0,
    isPlayer: false,
    currentHP: 25,
    maxHP: 25,
    spHead: 11,
    spHeadCurrent: 11,
    spBody: 11,
    spBodyCurrent: 11,
    weapons: [],
    conditions: [],
    evasionBase: 10,
    notes: '',
    seriouslyWoundedThreshold: 12,
    deathSave: 5,
    deathSavesCurrent: 0,
    combatNumber: 0,
    ignoresSeriouslyWounded: false,
    canDodge: false,
    hasShield: false,
    shieldHP: 0,
    shieldHPMax: 0,
    armorType: '',
    roleAbility: '',
    ...overrides,
  };
}
