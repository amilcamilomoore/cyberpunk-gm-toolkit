import type { Weapon } from './combat';

export interface StatBlock {
  INT: number;
  REF: number;
  DEX: number;
  TECH: number;
  COOL: number;
  WILL: number;
  MOVE: number;
  BODY: number;
  EMP: number;
  LUCK: number;
}

export type ThreatTier =
  | 'Mook'
  | 'Hardened Mook'
  | 'Lieutenant'
  | 'Hardened Lieutenant'
  | 'Mini Boss'
  | 'Hardened Mini Boss'
  | 'Boss';

export const THREAT_TIERS: ThreatTier[] = [
  'Mook',
  'Hardened Mook',
  'Lieutenant',
  'Hardened Lieutenant',
  'Mini Boss',
  'Hardened Mini Boss',
  'Boss',
];

export interface NPCTemplate {
  id: string;
  name: string;
  role: string;
  stats: StatBlock;
  hp: number;
  spHead: number;
  spBody: number;
  weapons: Weapon[];
  skills: Record<string, number>;
  specialAbilities: string[];
  threatTier: ThreatTier;
  source: string;
  tags: string[];

  // Combat-critical derived values
  seriouslyWoundedThreshold: number;  // Usually floor(HP/2)
  deathSave: number;
  combatNumber: number;               // CN = average(highest to-hit bonus, evasion base)

  // Encounter balancing
  recShareOfPlayers: number;          // Recommended ratio per player (e.g., 1.0 = 1 per player)
  difficultyRating: number;           // 0, 0.5, or 1 based on CN thresholds

  // Tactical capabilities
  ignoresSeriouslyWounded: boolean;
  hasMartialArts: boolean;
  canAutofire: boolean;
  canDodge: boolean;
  hasShield: boolean;
  shieldSDP: number;

  // Equipment details
  armorType: string;
  cyberware: string[];
  equipment: string[];
  cyberdeckPrograms: string[];

  // Role ability
  roleAbility: string;

  // Data completeness flag
  isPartialData: boolean;

  // Category refinement (finer than ThreatTier)
  category: string;
}

export interface EncounterTemplate {
  id: string;
  name: string;
  description: string;
  npcs: { templateId: string; count: number }[];
  environment: string;
  threatLevel: ThreatTier;
}

export const STAT_NAMES = ['INT', 'REF', 'DEX', 'TECH', 'COOL', 'WILL', 'MOVE', 'BODY', 'EMP', 'LUCK'] as const;

export const NPC_SOURCES = [
  'Corebook',
  'Hardened Mooks DLC',
  'Hardened Lieutenants DLC',
  'Hardened Mini Bosses DLC',
  'Neon Future',
  'Blaze of Glory',
  'Custom',
] as const;

export const NPC_CATEGORIES = [
  'Mook',
  'Hardened Mook',
  'Lieutenant',
  'Hardened Lieutenant',
  'Mini Boss',
  'Hardened Mini Boss',
  'Boss',
  'Daytime Encounter',
  'Evening Encounter',
  'Midnight Encounter',
  'Trauma Team',
  'Custom',
] as const;

export function createDefaultStatBlock(): StatBlock {
  return { INT: 5, REF: 5, DEX: 5, TECH: 5, COOL: 5, WILL: 5, MOVE: 5, BODY: 5, EMP: 5, LUCK: 5 };
}

export function calculateHP(body: number, will: number): number {
  return 10 + Math.ceil((body + will) / 2) * 5;
}

export function calculateSWThreshold(hp: number): number {
  return Math.floor(hp / 2);
}

/** Compute CN = average(highest to-hit bonus across all weapons, evasion base) */
export function calculateCN(npc: { weapons: Weapon[]; stats: StatBlock; skills: Record<string, number> }): number {
  const evasionBase = (npc.stats.DEX ?? 0) + (npc.skills['Evasion'] ?? 0);
  const maxToHit = npc.weapons.reduce((max, w) => Math.max(max, w.toHitBonus), 0);
  if (maxToHit === 0 && evasionBase === 0) return 0;
  return Math.round((maxToHit + evasionBase) / 2);
}

export function createDefaultNPCTemplate(): NPCTemplate {
  const stats = createDefaultStatBlock();
  const hp = calculateHP(stats.BODY, stats.WILL);
  return {
    id: crypto.randomUUID(),
    name: 'New NPC',
    role: '',
    stats,
    hp,
    spHead: 11,
    spBody: 11,
    weapons: [],
    skills: {},
    specialAbilities: [],
    threatTier: 'Mook',
    source: 'Custom',
    tags: [],
    seriouslyWoundedThreshold: calculateSWThreshold(hp),
    deathSave: stats.BODY,
    combatNumber: 0,
    recShareOfPlayers: 1,
    difficultyRating: 0,
    ignoresSeriouslyWounded: false,
    hasMartialArts: false,
    canAutofire: false,
    canDodge: false,
    hasShield: false,
    shieldSDP: 0,
    armorType: '',
    cyberware: [],
    equipment: [],
    cyberdeckPrograms: [],
    roleAbility: '',
    isPartialData: false,
    category: 'Mook',
  };
}
