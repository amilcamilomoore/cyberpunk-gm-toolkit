import type { WeaponType, RangeBand, CombatSettings, Weapon, TargetProfile, AttackResult } from '../types/combat';
import { RANGE_BANDS } from '../types/combat';
import { pmf6DiceCached, binomCDF } from './dice';
import { calculateSingleShotHitChance, calculateAutofireHitDistribution } from './hitProbability';
import { canAutofire } from './rangeDV';

/**
 * Calculate expected damage for a single hit (single-shot or single bullet).
 *
 * For each possible damage roll sum, compute:
 *   netDamage = max(sum + damageBonus - effectiveSP, 0) * damageMultiplier * headshotMultiplier
 *
 * Also accounts for critical injury bonus damage (5 damage on 2+ sixes).
 *
 * @param numDice - Number of d6 for damage
 * @param damageBonus - Flat bonus added to damage roll
 * @param targetSP - Target's current stopping power
 * @param halveSP - Whether to halve SP (melee attacks, or manual override)
 * @param isHeadshot - Headshots bypass SP entirely and deal 2x damage
 * @param settings - Combat settings (multiplier, autocrit toggle)
 * @returns Expected damage value
 */
export function calculateExpectedDamage(
  numDice: number,
  damageBonus: number,
  targetSP: number,
  halveSP: boolean,
  isHeadshot: boolean,
  settings: CombatSettings,
): number {
  const minSum = numDice;
  const maxSum = numDice * 6;

  // Effective SP: 0 for headshots, halved (rounded down) for melee, full for ranged
  const effectiveSP = isHeadshot ? 0 : Math.floor(targetSP * (halveSP ? 0.5 : 1));

  const headshotMultiplier = isHeadshot ? 2 : 1;

  let expectedDamage = 0;

  for (let sum = minSum; sum <= maxSum; sum++) {
    const prob = pmf6DiceCached(numDice, sum);
    const rawDamage = sum + damageBonus;
    const netDamage = Math.max(rawDamage - effectiveSP, 0) * settings.damageMultiplier * headshotMultiplier;
    expectedDamage += prob * netDamage;
  }

  // Critical injury bonus: +5 damage when rolling 2 or more 6s
  if (settings.autocritsDealdamage && numDice >= 2) {
    const critProb = 1 - binomCDF(1, numDice, 1 / 6);
    expectedDamage += 5 * critProb;
  }

  return expectedDamage;
}

/**
 * Calculate the expected Damage Per Action (DPA) for a single-shot attack.
 *
 * DPA = P(hit) * E[damage | hit]
 */
export function calculateSingleShotDPA(
  toHitBonus: number,
  evasionBase: number,
  weaponType: WeaponType,
  rangeBand: RangeBand,
  numDice: number,
  damageBonus: number,
  targetSP: number,
  halveSP: boolean,
  isHeadshot: boolean,
  settings: CombatSettings,
): number {
  const hitChance = calculateSingleShotHitChance(toHitBonus, evasionBase, weaponType, rangeBand, isHeadshot);
  const expectedDamage = calculateExpectedDamage(numDice, damageBonus, targetSP, halveSP, isHeadshot, settings);
  return hitChance * expectedDamage;
}

/**
 * Calculate expected DPA for an autofire attack.
 *
 * RAW: Roll 2d6 ONCE for damage, multiply by bullets_hit, subtract SP ONCE.
 * bullets_hit = min(roll - DV + 1, maxBullets)
 *
 * @param toHitBonus - Autofire skill total bonus
 * @param weaponType - Weapon type (SM or As)
 * @param rangeBand - Distance band
 * @param damageBonus - Flat bonus to the 2d6 roll
 * @param targetSP - Target's current stopping power
 * @param halveSP - Whether to halve SP
 * @param maxBullets - Max bullets that can hit (3 SMG, 4 AR)
 * @param isHeadshot - Whether targeting the head
 * @param settings - Combat settings
 * @returns Expected damage per action
 */
export function calculateAutofireDPA(
  toHitBonus: number,
  weaponType: WeaponType,
  rangeBand: RangeBand,
  damageBonus: number,
  targetSP: number,
  halveSP: boolean,
  maxBullets: number,
  isHeadshot: boolean,
  settings: CombatSettings,
): number {
  const bulletDist = calculateAutofireHitDistribution(toHitBonus, weaponType, rangeBand, maxBullets);

  const effectiveSP = isHeadshot ? 0 : Math.floor(targetSP * (halveSP ? 0.5 : 1));
  const headshotMultiplier = isHeadshot ? 2 : 1;

  // Autofire always uses 2d6 for damage
  const autofireDice = 2;
  const minSum = autofireDice;
  const maxSum = autofireDice * 6;

  let totalExpectedDamage = 0;

  for (let k = 1; k <= maxBullets; k++) {
    if (bulletDist[k] <= 0) continue;

    // For k bullets hitting: roll 2d6, multiply by k, subtract SP once
    let expectedDamageForK = 0;

    for (let sum = minSum; sum <= maxSum; sum++) {
      const prob = pmf6DiceCached(autofireDice, sum);
      const rawDamage = (sum + damageBonus) * k;
      const netDamage = Math.max(rawDamage - effectiveSP, 0) * settings.damageMultiplier * headshotMultiplier;
      expectedDamageForK += prob * netDamage;
    }

    totalExpectedDamage += bulletDist[k] * expectedDamageForK;
  }

  return totalExpectedDamage;
}

/**
 * Full analysis of a weapon across all range bands.
 *
 * Returns hit chance + DPA for both single-shot and autofire (if applicable)
 * at every range band.
 */
export function analyzeWeapon(
  weapon: Weapon,
  target: TargetProfile,
  isHeadshot: boolean,
  settings: CombatSettings,
): AttackResult[] {
  return RANGE_BANDS.map((rangeBand) => {
    const hitChance = calculateSingleShotHitChance(
      weapon.toHitBonus, target.evasionBase, weapon.type, rangeBand, isHeadshot,
    );

    const expectedDPA = calculateSingleShotDPA(
      weapon.toHitBonus, target.evasionBase, weapon.type, rangeBand,
      weapon.damageDice, weapon.damageBonus, target.currentSP,
      weapon.halveSP, isHeadshot, settings,
    );

    const result: AttackResult = { rangeBand, hitChance, expectedDPA };

    // Calculate autofire if weapon supports it at this range
    if (weapon.isAutofire && canAutofire(weapon.type, rangeBand)) {
      const afDist = calculateAutofireHitDistribution(
        weapon.toHitBonus, weapon.type, rangeBand, weapon.autofireMaxBullets,
      );
      result.autofireHitChance = 1 - afDist[0];

      result.autofireDPA = calculateAutofireDPA(
        weapon.toHitBonus, weapon.type, rangeBand,
        weapon.damageBonus, target.currentSP, weapon.halveSP,
        weapon.autofireMaxBullets, isHeadshot, settings,
      );
    }

    return result;
  });
}
