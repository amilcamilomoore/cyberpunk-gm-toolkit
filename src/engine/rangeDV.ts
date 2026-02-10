import type { WeaponType, RangeBand } from '../types/combat';

/**
 * Range Difficulty Values (DVs) for single-shot attacks.
 * Extracted from the Cyberpunk RED core rulebook and your Google Sheet (AR68:AZ77).
 *
 * A value of 99 means "impossible at this range" (e.g., melee beyond 0-6m).
 */
export const SINGLE_SHOT_DV: Record<WeaponType, Record<RangeBand, number>> = {
  Pi: {
    '0-6': 13, '7-12': 15, '13-25': 20, '26-50': 25,
    '51-100': 30, '101-200': 30, '201-400': 99, '401-800': 99,
  },
  SM: {
    '0-6': 15, '7-12': 13, '13-25': 15, '26-50': 20,
    '51-100': 25, '101-200': 25, '201-400': 99, '401-800': 99,
  },
  Sh: {
    '0-6': 13, '7-12': 15, '13-25': 20, '26-50': 25,
    '51-100': 30, '101-200': 35, '201-400': 99, '401-800': 99,
  },
  As: {
    '0-6': 17, '7-12': 16, '13-25': 15, '26-50': 20,
    '51-100': 25, '101-200': 30, '201-400': 30, '401-800': 99,
  },
  Sn: {
    '0-6': 30, '7-12': 25, '13-25': 25, '26-50': 20,
    '51-100': 15, '101-200': 16, '201-400': 20, '401-800': 20,
  },
  Bo: {
    '0-6': 15, '7-12': 13, '13-25': 15, '26-50': 17,
    '51-100': 20, '101-200': 22, '201-400': 99, '401-800': 99,
  },
  GL: {
    '0-6': 16, '7-12': 15, '13-25': 15, '26-50': 17,
    '51-100': 20, '101-200': 20, '201-400': 99, '401-800': 99,
  },
  Ro: {
    '0-6': 17, '7-12': 16, '13-25': 15, '26-50': 20,
    '51-100': 25, '101-200': 25, '201-400': 30, '401-800': 99,
  },
  Me: {
    '0-6': 0, '7-12': 99, '13-25': 99, '26-50': 99,
    '51-100': 99, '101-200': 99, '201-400': 99, '401-800': 99,
  },
};

/**
 * Autofire DVs — only SMG and Assault Rifle can autofire in RAW.
 * Range extends only to 51-100m for autofire.
 */
export const AUTOFIRE_DV: Partial<Record<WeaponType, Partial<Record<RangeBand, number>>>> = {
  SM: {
    '0-6': 20, '7-12': 17, '13-25': 20, '26-50': 25, '51-100': 30,
  },
  As: {
    '0-6': 22, '7-12': 20, '13-25': 17, '26-50': 20, '51-100': 25,
  },
};

/**
 * Get the single-shot DV for a weapon type at a given range.
 * Returns 99 if the range is impossible for that weapon.
 */
export function getSingleShotDV(type: WeaponType, range: RangeBand): number {
  return SINGLE_SHOT_DV[type]?.[range] ?? 99;
}

/**
 * Get the autofire DV for a weapon type at a given range.
 * Returns undefined if the weapon can't autofire at that range.
 */
export function getAutofireDV(type: WeaponType, range: RangeBand): number | undefined {
  return AUTOFIRE_DV[type]?.[range];
}

/**
 * Check if a weapon type supports autofire at a given range.
 */
export function canAutofire(type: WeaponType, range: RangeBand): boolean {
  return getAutofireDV(type, range) !== undefined;
}
