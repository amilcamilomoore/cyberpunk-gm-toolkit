import type { WeaponType, RangeBand } from '../types/combat';
import { getJointD10Distribution, getD10Distribution } from './dice';
import { getSingleShotDV, getAutofireDV } from './rangeDV';

/**
 * Calculate the probability of hitting with a single-shot attack.
 *
 * In Cyberpunk RED, a single-shot attack hits if:
 *   attackerRoll + toHitBonus - headshotPenalty > max(defenderRoll + evasionBase, rangeDV)
 *
 * For melee (type 'Me'), the attacker contests evasion directly (rangeDV = 0 at 0-6m).
 * For ranged attacks, the target number is the higher of the defender's evasion or the range DV.
 *
 * Headshot penalty: -8 to hit (but headshots bypass SP and deal 2x damage).
 *
 * @param toHitBonus - Attacker's total bonus (STAT + Skill + weapon mods)
 * @param evasionBase - Defender's evasion total (REF/DEX + Evasion skill)
 * @param weaponType - Weapon category for DV lookup
 * @param rangeBand - Distance band
 * @param isHeadshot - Whether this is an aimed headshot (-8 penalty)
 * @returns Probability of hitting (0 to 1)
 */
export function calculateSingleShotHitChance(
  toHitBonus: number,
  evasionBase: number,
  weaponType: WeaponType,
  rangeBand: RangeBand,
  isHeadshot: boolean = false,
): number {
  const rangeDV = getSingleShotDV(weaponType, rangeBand);
  if (rangeDV >= 99) return 0; // Impossible at this range

  const headshotPenalty = isHeadshot ? 8 : 0;
  const jointDist = getJointD10Distribution();

  let hitProbability = 0;

  for (const entry of jointDist) {
    const attackerTotal = entry.attackerRoll + toHitBonus - headshotPenalty;
    const defenderTotal = Math.max(entry.defenderRoll + evasionBase, rangeDV);

    if (attackerTotal > defenderTotal) {
      hitProbability += entry.probability;
    }
  }

  return hitProbability;
}

/**
 * Calculate the distribution of bullets hitting with autofire.
 *
 * RAW Autofire:
 * - Roll: STAT + Autofire Skill + d10(exploding) vs. flat Autofire DV
 * - If roll >= DV: bullets_hit = min(roll - DV + 1, maxBullets)
 * - No evasion contest — it's a flat check against the DV
 *
 * @param toHitBonus - Attacker's autofire total bonus
 * @param weaponType - Must be 'SM' or 'As' (or custom)
 * @param rangeBand - Distance band
 * @param maxBullets - Maximum bullets that can hit (3 for SMG, 4 for AR)
 * @returns Array of length (maxBullets + 1) where index k = P(exactly k bullets hit)
 */
export function calculateAutofireHitDistribution(
  toHitBonus: number,
  weaponType: WeaponType,
  rangeBand: RangeBand,
  maxBullets: number,
): number[] {
  const dv = getAutofireDV(weaponType, rangeBand);
  if (dv === undefined) {
    // Can't autofire at this range/weapon combo
    const result = new Array(maxBullets + 1).fill(0);
    result[0] = 1; // 100% chance of 0 bullets hitting
    return result;
  }

  const d10Dist = getD10Distribution();
  const result = new Array(maxBullets + 1).fill(0);

  for (let i = 0; i < d10Dist.values.length; i++) {
    const rollValue = d10Dist.values[i];
    const prob = d10Dist.probs[i];
    const total = rollValue + toHitBonus;

    if (total < dv) {
      result[0] += prob; // Miss
    } else {
      const bulletsHit = Math.min(total - dv + 1, maxBullets);
      result[bulletsHit] += prob;
    }
  }

  return result;
}

/**
 * Get the overall autofire hit chance (probability of hitting with at least 1 bullet).
 */
export function calculateAutofireHitChance(
  toHitBonus: number,
  weaponType: WeaponType,
  rangeBand: RangeBand,
  maxBullets: number,
): number {
  const dist = calculateAutofireHitDistribution(toHitBonus, weaponType, rangeBand, maxBullets);
  return 1 - dist[0];
}
