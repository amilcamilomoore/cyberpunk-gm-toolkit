/**
 * Game constants and preset data for Cyberpunk RED.
 */

import type { WeaponType, Weapon } from '../types/combat';

// Preset weapons for quick selection
export const WEAPON_PRESETS: Omit<Weapon, 'id'>[] = [
  // Pistols
  { name: 'Medium Pistol', type: 'Pi', toHitBonus: 14, damageDice: 2, damageBonus: 0, rof: 2, isAutofire: false, autofireMaxBullets: 0, halveSP: false },
  { name: 'Heavy Pistol', type: 'Pi', toHitBonus: 14, damageDice: 3, damageBonus: 0, rof: 2, isAutofire: false, autofireMaxBullets: 0, halveSP: false },
  { name: 'Very Heavy Pistol', type: 'Pi', toHitBonus: 14, damageDice: 4, damageBonus: 0, rof: 1, isAutofire: false, autofireMaxBullets: 0, halveSP: false },

  // SMGs
  { name: 'SMG', type: 'SM', toHitBonus: 14, damageDice: 2, damageBonus: 0, rof: 1, isAutofire: true, autofireMaxBullets: 3, halveSP: false },
  { name: 'Heavy SMG', type: 'SM', toHitBonus: 14, damageDice: 3, damageBonus: 0, rof: 1, isAutofire: true, autofireMaxBullets: 3, halveSP: false },

  // Assault Rifles
  { name: 'Assault Rifle', type: 'As', toHitBonus: 14, damageDice: 5, damageBonus: 0, rof: 1, isAutofire: true, autofireMaxBullets: 4, halveSP: false },

  // Shotguns
  { name: 'Shotgun (Slug)', type: 'Sh', toHitBonus: 14, damageDice: 5, damageBonus: 0, rof: 1, isAutofire: false, autofireMaxBullets: 0, halveSP: false },

  // Sniper
  { name: 'Sniper Rifle', type: 'Sn', toHitBonus: 14, damageDice: 5, damageBonus: 0, rof: 1, isAutofire: false, autofireMaxBullets: 0, halveSP: false },

  // Bows
  { name: 'Crossbow', type: 'Bo', toHitBonus: 14, damageDice: 4, damageBonus: 0, rof: 1, isAutofire: false, autofireMaxBullets: 0, halveSP: false },

  // Melee
  { name: 'Medium Melee', type: 'Me', toHitBonus: 14, damageDice: 2, damageBonus: 0, rof: 2, isAutofire: false, autofireMaxBullets: 0, halveSP: true },
  { name: 'Heavy Melee', type: 'Me', toHitBonus: 14, damageDice: 3, damageBonus: 0, rof: 2, isAutofire: false, autofireMaxBullets: 0, halveSP: true },
  { name: 'Very Heavy Melee', type: 'Me', toHitBonus: 14, damageDice: 4, damageBonus: 0, rof: 2, isAutofire: false, autofireMaxBullets: 0, halveSP: true },
];

// Default autofire max bullets by weapon type
export const DEFAULT_AUTOFIRE_BULLETS: Partial<Record<WeaponType, number>> = {
  SM: 3,
  As: 4,
};

// Cyberpunk RED skill names relevant to combat
export const COMBAT_SKILLS = [
  'Handgun',
  'Shoulder Arms',
  'Autofire',
  'Martial Arts',
  'Melee Weapon',
  'Brawling',
  'Evasion',
  'Athletics',
  'Archery',
  'Heavy Weapons',
] as const;

// Cyberpunk RED roles
export const ROLES = [
  'Rockerboy',
  'Solo',
  'Netrunner',
  'Tech',
  'Medtech',
  'Media',
  'Exec',
  'Lawman',
  'Fixer',
  'Nomad',
] as const;
