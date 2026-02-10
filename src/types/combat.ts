export type WeaponType = 'Pi' | 'SM' | 'Sh' | 'As' | 'Sn' | 'Bo' | 'GL' | 'Ro' | 'Me';

export type RangeBand = '0-6' | '7-12' | '13-25' | '26-50' | '51-100' | '101-200' | '201-400' | '401-800';

export const RANGE_BANDS: RangeBand[] = ['0-6', '7-12', '13-25', '26-50', '51-100', '101-200', '201-400', '401-800'];

export const WEAPON_TYPE_LABELS: Record<WeaponType, string> = {
  Pi: 'Pistol',
  SM: 'SMG',
  Sh: 'Shotgun (Slug)',
  As: 'Assault Rifle',
  Sn: 'Sniper Rifle',
  Bo: 'Bow / Crossbow',
  GL: 'Grenade Launcher',
  Ro: 'Rocket Launcher',
  Me: 'Melee',
};

export const AUTOFIRE_WEAPON_TYPES: WeaponType[] = ['SM', 'As'];

export interface Weapon {
  id: string;
  name: string;
  type: WeaponType;
  toHitBonus: number;
  damageDice: number;
  damageBonus: number;
  rof: number;
  isAutofire: boolean;
  autofireMaxBullets: number;  // Default 3 for SMG, 4 for AR
  halveSP: boolean;            // Auto-ON for melee, auto-OFF for ranged; always overridable
}

export interface TargetProfile {
  currentSP: number;
  evasionBase: number;
}

export interface CombatSettings {
  damageMultiplier: number;     // 1 for standard RED, 2 for lethal homebrew
  autocritsDealdamage: boolean;
}

export interface AttackResult {
  rangeBand: RangeBand;
  hitChance: number;            // 0-1 probability
  expectedDPA: number;          // Expected damage per action
  autofireHitChance?: number;   // If weapon supports autofire
  autofireDPA?: number;
}

export interface WeaponAnalysis {
  weapon: Weapon;
  isHeadshot: boolean;
  results: AttackResult[];
}

export function createDefaultWeapon(type: WeaponType = 'Pi'): Weapon {
  return {
    id: crypto.randomUUID(),
    name: '',
    type,
    toHitBonus: 14,
    damageDice: 2,
    damageBonus: 0,
    rof: 1,
    isAutofire: AUTOFIRE_WEAPON_TYPES.includes(type),
    autofireMaxBullets: type === 'SM' ? 3 : type === 'As' ? 4 : 3,
    halveSP: type === 'Me',
  };
}
