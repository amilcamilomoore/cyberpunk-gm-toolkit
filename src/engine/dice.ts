/**
 * Core dice probability functions for Cyberpunk RED combat calculations.
 *
 * PMF_6DICE: Probability mass function for the sum of N d6 dice.
 * d10 exploding/imploding distribution for attack/defense rolls.
 */

// ─── Combinatorics helpers ───────────────────────────────────────────

// factorial removed — binomial() uses its own iterative approach

function binomial(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  if (k === 0 || k === n) return 1;
  // Use the smaller k for efficiency
  if (k > n - k) k = n - k;
  let result = 1;
  for (let i = 0; i < k; i++) {
    result = (result * (n - i)) / (i + 1);
  }
  return Math.round(result);
}

// ─── PMF_6DICE ───────────────────────────────────────────────────────

/**
 * Probability of rolling exactly `targetSum` on `numDice` six-sided dice.
 *
 * Uses the inclusion-exclusion formula:
 * P(S=k | n dice) = (1/6^n) * Σ_{j=0}^{floor((k-n)/6)} (-1)^j * C(n,j) * C(k-6j-1, n-1)
 */
export function pmf6Dice(numDice: number, targetSum: number): number {
  if (numDice <= 0 || targetSum < numDice || targetSum > numDice * 6) return 0;

  const n = numDice;
  const k = targetSum;
  const sixPowerN = Math.pow(6, n);

  let total = 0;
  const maxJ = Math.floor((k - n) / 6);

  for (let j = 0; j <= maxJ; j++) {
    const sign = j % 2 === 0 ? 1 : -1;
    total += sign * binomial(n, j) * binomial(k - 6 * j - 1, n - 1);
  }

  return total / sixPowerN;
}

// Pre-computed PMF table: pmfTable[numDice][sum] = probability
// numDice: 1-12, sum: 1-72
const _pmfCache = new Map<string, number>();

export function pmf6DiceCached(numDice: number, targetSum: number): number {
  const key = `${numDice},${targetSum}`;
  let result = _pmfCache.get(key);
  if (result === undefined) {
    result = pmf6Dice(numDice, targetSum);
    _pmfCache.set(key, result);
  }
  return result;
}

/**
 * Get the full PMF distribution for numDice d6.
 * Returns an array where index i = probability of rolling sum (i + numDice).
 * So result[0] = P(sum = numDice), result[1] = P(sum = numDice+1), etc.
 */
export function pmf6DiceDistribution(numDice: number): number[] {
  const min = numDice;
  const max = numDice * 6;
  const result: number[] = [];
  for (let sum = min; sum <= max; sum++) {
    result.push(pmf6DiceCached(numDice, sum));
  }
  return result;
}

// ─── d10 Exploding / Imploding Distribution ──────────────────────────

/**
 * In Cyberpunk RED:
 * - Rolling a natural 10 "explodes": roll again and add (can chain)
 * - Rolling a natural 1 "implodes": roll again and subtract (can chain)
 * - Practical range: -9 to 20 (allowing for one level of explosion/implosion)
 *
 * We model this as a distribution over integer values from -9 to 20,
 * skipping 0 (since the second roll is 1-10, added to 10 gives 11-20,
 * or subtracted from 1 gives -9 to 0, but 1-0=1 so min is -9).
 *
 * Actually, the exact distribution:
 * - P(2..9)   = 1/10 each  (rolled 2-9, no explosion)
 * - P(11..19) = 1/100 each (rolled 10, then 1-9 on second roll)
 * - P(20)     = 1/100 + higher chain terms ≈ 1/90 (rolled 10, then 10, then 1-10...)
 * - P(-8..-1) = 1/100 each (rolled 1, then 2-9 on second roll, result = 1 - second)
 *   Wait, actually: rolled 1, then roll again and subtract. So 1 - secondRoll.
 *   If secondRoll = 1, chain again. If secondRoll = 10, result = 1-10 = -9.
 *   P(result = 1 - k for k=2..9) = 1/100 → P(-1) through P(-8)
 *   P(result = -9 or worse) chains like the positive side
 *
 * For practical purposes, we truncate at ±9 extra (values -9 through 20),
 * which captures 99.9%+ of probability mass.
 */

export interface D10Distribution {
  values: number[];      // The possible roll values
  probs: number[];       // Corresponding probabilities (same length)
}

export function buildD10ExplodingDistribution(maxDepth: number = 2): D10Distribution {
  // We'll compute recursively but with a depth limit
  const dist = new Map<number, number>();

  function addRoll(currentValue: number, probability: number, depth: number) {
    if (depth > maxDepth) {
      // At max depth, just add the current value
      dist.set(currentValue, (dist.get(currentValue) ?? 0) + probability);
      return;
    }

    for (let face = 1; face <= 10; face++) {
      const p = probability / 10;

      if (face === 10) {
        // Explode: add 10 and roll again
        addRoll(currentValue + 10, p, depth + 1);
      } else if (face === 1 && depth === 0) {
        // Implode on first roll: subtract and roll again
        // Result = 1 - secondRoll (where secondRoll follows same explosion rules on 10)
        addImplodeRoll(1, p, depth + 1);
      } else {
        // Normal face
        const total = currentValue + face;
        dist.set(total, (dist.get(total) ?? 0) + p);
      }
    }
  }

  function addImplodeRoll(currentValue: number, probability: number, depth: number) {
    if (depth > maxDepth) {
      dist.set(currentValue, (dist.get(currentValue) ?? 0) + probability);
      return;
    }

    for (let face = 1; face <= 10; face++) {
      const p = probability / 10;

      if (face === 10) {
        // Chain implosion: subtract 10 more
        addImplodeRoll(currentValue - 10, p, depth + 1);
      } else {
        // Subtract this face
        const total = currentValue - face;
        dist.set(total, (dist.get(total) ?? 0) + p);
      }
    }
  }

  addRoll(0, 1, 0);

  // Sort by value
  const entries = [...dist.entries()].sort((a, b) => a[0] - b[0]);

  return {
    values: entries.map(([v]) => v),
    probs: entries.map(([, p]) => p),
  };
}

// Pre-built distribution singleton
let _d10Dist: D10Distribution | null = null;

export function getD10Distribution(): D10Distribution {
  if (!_d10Dist) {
    _d10Dist = buildD10ExplodingDistribution(2);
  }
  return _d10Dist;
}

/**
 * Joint distribution for two independent d10 exploding rolls (attacker + defender).
 * Returns pairs of (attackerValue, defenderValue, probability).
 */
export interface JointD10Entry {
  attackerRoll: number;
  defenderRoll: number;
  probability: number;
}

let _jointDist: JointD10Entry[] | null = null;

export function getJointD10Distribution(): JointD10Entry[] {
  if (!_jointDist) {
    const d = getD10Distribution();
    _jointDist = [];
    for (let i = 0; i < d.values.length; i++) {
      for (let j = 0; j < d.values.length; j++) {
        _jointDist.push({
          attackerRoll: d.values[i],
          defenderRoll: d.values[j],
          probability: d.probs[i] * d.probs[j],
        });
      }
    }
  }
  return _jointDist;
}

// ─── Binomial CDF (for critical injury calculations) ────────────────

/**
 * Cumulative distribution function for the binomial distribution.
 * P(X <= k) where X ~ Binomial(n, p)
 */
export function binomCDF(k: number, n: number, p: number): number {
  let total = 0;
  for (let i = 0; i <= Math.min(k, n); i++) {
    total += binomial(n, i) * Math.pow(p, i) * Math.pow(1 - p, n - i);
  }
  return total;
}
