/**
 * Average-price (Asian) options: the standard OTC energy option.
 *
 * Swaps settle on monthly averages, so the options hedging them do too: an
 * "APO" pays max(A − K, 0) where A is the average of daily prices.
 * Averaging smooths the price, so an APO is CHEAPER than a plain option.
 *
 * No exact formula exists for an arithmetic average of lognormal prices.
 * Turnbull–Wakeman / Levy's trick: match the first two moments of A to a
 * lognormal, then use Black-76.
 *   M1 = E[A]  = (1/n) Σ F_i
 *   M2 = E[A²] = (1/n²) Σ_i Σ_j F_i F_j e^{σ² · min(t_i, t_j)}
 *   σ_A² · T = ln(M2 / M1²)
 * Each fixing i references a forward F_i that is observed at time t_i.
 */
import { black76 } from './black76';
import type { OptionType } from './blackScholes';
import { makeGaussian } from './math/rng';

/** Moment-matched average-price option. `fixings` are the observation times, `forwards` the matching forwards. */
export function asianLevy(type: OptionType, forwards: number[], fixings: number[], K: number, sigma: number, T: number, df = 1) {
  const n = fixings.length;
  let M1 = 0;
  for (const f of forwards) M1 += f / n;
  let M2 = 0;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) M2 += (forwards[i] * forwards[j] * Math.exp(sigma * sigma * Math.min(fixings[i], fixings[j]))) / (n * n);
  const sigmaA = Math.sqrt(Math.max(Math.log(M2 / (M1 * M1)), 1e-16) / T);
  return { price: black76(type, M1, K, T, sigmaA, df), sigmaA, mean: M1 };
}

/** Monte Carlo check: simulate one lognormal futures price (single forward F) observed at each fixing. */
export function asianMC(type: OptionType, F: number, fixings: number[], K: number, sigma: number, df = 1, paths = 20000, seed = 7) {
  const z = makeGaussian(seed);
  let sum = 0;
  let sumSq = 0;
  for (let p = 0; p < paths; p++) {
    let x = Math.log(F);
    let tPrev = 0;
    let avg = 0;
    for (const t of fixings) {
      const dt = t - tPrev;
      x += -0.5 * sigma * sigma * dt + sigma * Math.sqrt(dt) * z();
      avg += Math.exp(x) / fixings.length;
      tPrev = t;
    }
    const pay = type === 'call' ? Math.max(avg - K, 0) : Math.max(K - avg, 0);
    sum += pay;
    sumSq += pay * pay;
  }
  const m = sum / paths;
  return { price: df * m, stderr: (df * Math.sqrt(sumSq / paths - m * m)) / Math.sqrt(paths) };
}

/** n equally spaced fixing times inside [start, end]. */
export function fixingTimes(start: number, end: number, n: number): number[] {
  if (n === 1) return [end];
  return Array.from({ length: n }, (_, i) => start + ((end - start) * (i + 1)) / n);
}
