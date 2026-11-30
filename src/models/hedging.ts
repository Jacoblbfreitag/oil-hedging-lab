/**
 * Building the hedge: simulated price paths, basis and hedge ratios.
 *
 * A perfect hedge exists only when the hedge settles on exactly the same price, on exactly the
 * same days and for exactly the same quantity as the physical deal. Every difference leaves
 * a residual risk:
 *   - BASIS risk:   different product or location (hedging Sing 0.5% with Brent).
 *   - TIMING risk:  different pricing days (deal prices around the B/L date, swap on the month average).
 *   - VOLUME risk:  the ship lifts 4,600 mt instead of 5,000 mt.
 *
 * Minimum-variance hedge ratio (Hull, ch. 3): h* = ρ · σ_S / σ_F = Cov(ΔS, ΔF) / Var(ΔF).
 * The share of variance removed is ρ².
 */
import { makeGaussian } from './math/rng';

/**
 * Two correlated daily price paths of `days` days, geometric Brownian motion, no drift.
 * `a` is the thing we have exposure to, `b` the hedge instrument. Vols are annual (252 days).
 */
export function correlatedPaths(seed: number, days: number, a0: number, b0: number, volA: number, volB: number, rho: number) {
  const z = makeGaussian(seed);
  const dt = 1 / 252;
  const a = [a0];
  const b = [b0];
  for (let i = 1; i < days; i++) {
    const z1 = z();
    const z2 = rho * z1 + Math.sqrt(1 - rho * rho) * z();
    a.push(a[i - 1] * Math.exp(-0.5 * volA * volA * dt + volA * Math.sqrt(dt) * z1));
    b.push(b[i - 1] * Math.exp(-0.5 * volB * volB * dt + volB * Math.sqrt(dt) * z2));
  }
  return { a, b };
}

/** One daily path. */
export function pricePath(seed: number, days: number, p0: number, vol: number) {
  return correlatedPaths(seed, days, p0, p0, vol, vol, 1).a;
}

export const mean = (xs: number[]) => xs.reduce((s, x) => s + x, 0) / xs.length;
export function variance(xs: number[]) {
  const m = mean(xs);
  return xs.reduce((s, x) => s + (x - m) ** 2, 0) / (xs.length - 1);
}
export function covariance(xs: number[], ys: number[]) {
  const mx = mean(xs);
  const my = mean(ys);
  let s = 0;
  for (let i = 0; i < xs.length; i++) s += (xs[i] - mx) * (ys[i] - my);
  return s / (xs.length - 1);
}
export const stdev = (xs: number[]) => Math.sqrt(variance(xs));
export const correlation = (xs: number[], ys: number[]) => covariance(xs, ys) / Math.sqrt(variance(xs) * variance(ys));
export const minVarianceRatio = (dS: number[], dF: number[]) => covariance(dS, dF) / variance(dF);

export type HedgeCase = 'none' | 'matched' | 'wrongMonth' | 'proxy' | 'overHedge';

export interface HedgeScenarioInput {
  qty: number; // mt sold to the customer at a fixed price
  salePrice: number; // $/mt fixed
  forward: number; // today's forward for the purchase month, $/mt
  vol: number;
  proxyVol: number;
  rho: number; // correlation between the product and the proxy hedge
  liftedQty: number; // what the ship actually takes
  hedge: HedgeCase;
}

/**
 * The textbook trade: we sold `qty` at a fixed price for delivery next month and will buy the
 * fuel at next month's average (days 21..41). We simulate many price paths and record the
 * margin per path with the chosen hedge.
 *  - matched:    buy a swap on next month's average of the SAME product.
 *  - wrongMonth: buy a swap on the following month (days 42..62) instead.
 *  - proxy:      hedge with a swap on a correlated product (e.g. Brent converted to $/mt).
 *  - overHedge:  hedge the contract quantity, but the ship lifts `liftedQty` (volume risk).
 * Returns the margin for each path.
 */
export function hedgeScenario(inp: HedgeScenarioInput, paths = 400, seed = 11): number[] {
  const out: number[] = [];
  const days = 63;
  const purchaseDays = [21, 42];
  const avg = (xs: number[], from: number, to: number) => mean(xs.slice(from, to));
  for (let p = 0; p < paths; p++) {
    const { a, b } = correlatedPaths(seed + p * 7919, days, inp.forward, inp.forward, inp.vol, inp.proxyVol, inp.rho);
    const lifted = inp.hedge === 'overHedge' ? inp.liftedQty : inp.qty;
    const physical = lifted * (inp.salePrice - avg(a, purchaseDays[0], purchaseDays[1]));
    let paper = 0;
    if (inp.hedge === 'matched' || inp.hedge === 'overHedge') paper = inp.qty * (avg(a, 21, 42) - inp.forward);
    // For the wrong month we hedge the following month, whose forward we take equal for simplicity.
    if (inp.hedge === 'wrongMonth') paper = inp.qty * (avg(a, 42, 63) - inp.forward);
    if (inp.hedge === 'proxy') paper = inp.qty * (avg(b, 21, 42) - inp.forward);
    out.push(physical + paper);
  }
  return out;
}

/** Daily changes of a series. */
export const diffs = (xs: number[]) => xs.slice(1).map((x, i) => x - xs[i]);

/**
 * Daily moves in $/mt at a reference price level: log return × level. Over long samples
 * raw $ changes are distorted by the price level drifting; returns are not.
 */
export const dollarMoves = (xs: number[], level: number) => xs.slice(1).map((x, i) => Math.log(x / xs[i]) * level);
