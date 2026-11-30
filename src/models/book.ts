/**
 * Running the hedge book day to day.
 *
 * Each morning the desk answers four questions:
 *   1. What is our net exposure, per product and month, after all physical deals and hedges?
 *   2. Are we inside our limits?
 *   3. Where did yesterday's P&L come from?   (P&L explain)
 *   4. How much could we lose tomorrow?       (VaR and stress tests)
 *
 * P&L EXPLAIN for a book of swaps and floating physical deals (linear in price):
 *     P&L ≈ Σ exposure(product, month) × Δforward(product, month)  + new-trade P&L
 * Anything the explain cannot account for is "unexplained": usually a booking error.
 *
 * VaR (value at risk) at confidence c: the loss exceeded only (1 − c) of the time.
 *   parametric: VaR = z_c · √(Σᵢ Σⱼ eᵢ σᵢ ρᵢⱼ σⱼ eⱼ), with eᵢ the position in mt and σᵢ the
 *   1-day standard deviation of price i in $/mt, so eᵢσᵢ is a dollar amount.
 */
import { normCdf } from './math/normal';
import { makeGaussian } from './math/rng';
import { bisect } from './math/solve';

export function normInv(p: number): number {
  return bisect((x) => normCdf(x) - p, -12, 12, 1e-13);
}

export interface Position {
  product: string;
  month: number;
  mt: number; // net exposure, + = long
}

export interface Limits {
  perMonth: number; // max |net mt| in any product-month
  total: number; // max |net mt| summed over months per product
}

export interface Breach {
  product: string;
  month?: number;
  value: number;
  limit: number;
}

export function checkLimits(positions: Position[], limits: Limits): Breach[] {
  const out: Breach[] = [];
  const totals = new Map<string, number>();
  for (const p of positions) {
    if (Math.abs(p.mt) > limits.perMonth) out.push({ product: p.product, month: p.month, value: p.mt, limit: limits.perMonth });
    totals.set(p.product, (totals.get(p.product) ?? 0) + p.mt);
  }
  for (const [product, v] of totals) if (Math.abs(v) > limits.total) out.push({ product, value: v, limit: limits.total });
  return out;
}

/** P&L explained by price moves: Σ mt × Δprice. */
export function explainPnl(positions: Position[], moves: (product: string, month: number) => number): number {
  return positions.reduce((s, p) => s + p.mt * moves(p.product, p.month), 0);
}

/**
 * Parametric VaR of a set of exposures. `dollarVols[i]` is the 1-day standard deviation of
 * price i in $/mt (or $/bbl), `exposure[i]` the position in mt (bbl). Correlation matrix `corr`.
 */
export function parametricVaR(exposure: number[], dollarVols: number[], corr: number[][], conf: number, horizonDays = 1): number {
  let v = 0;
  for (let i = 0; i < exposure.length; i++)
    for (let j = 0; j < exposure.length; j++) v += exposure[i] * dollarVols[i] * corr[i][j] * dollarVols[j] * exposure[j];
  return normInv(conf) * Math.sqrt(v) * Math.sqrt(horizonDays);
}

/**
 * Simulated daily P&L for the exposures under a one-factor model: every price moves with a common
 * oil factor (correlation `rho` between any two) plus its own noise. Fat tails come from a
 * Student-t-like scaling when `fatTails` is true. Stands in for a history of real daily moves.
 */
export function simulatePnl(exposure: number[], dollarVols: number[], rho: number, n: number, seed: number, fatTails = false): number[] {
  const z = makeGaussian(seed);
  const out: number[] = [];
  for (let k = 0; k < n; k++) {
    // Mixture: 1 day in 20 is a high-volatility day (3×), scaled to keep the same overall variance.
    const scale = fatTails ? (k % 20 === 7 ? 3 : 1) / Math.sqrt((19 + 9) / 20) : 1;
    const common = z();
    let pnl = 0;
    for (let i = 0; i < exposure.length; i++) {
      const move = (Math.sqrt(rho) * common + Math.sqrt(1 - rho) * z()) * dollarVols[i] * scale;
      pnl += exposure[i] * move;
    }
    out.push(pnl);
  }
  return out;
}

/** Correlation matrix with the same correlation off the diagonal. */
export const flatCorr = (n: number, rho: number) => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : rho)));

/** Historical VaR: the loss at the (1 − conf) quantile of a P&L sample, as a positive number. */
export function historicalVaR(pnls: number[], conf: number): number {
  const s = pnls.slice().sort((a, b) => a - b);
  const idx = Math.max(0, Math.floor((1 - conf) * s.length) - 1);
  return -s[idx];
}

/** Expected shortfall: the average loss in the worst (1 − conf) share of outcomes. */
export function expectedShortfall(pnls: number[], conf: number): number {
  const s = pnls.slice().sort((a, b) => a - b);
  const k = Math.max(1, Math.floor((1 - conf) * s.length));
  return -s.slice(0, k).reduce((a, b) => a + b, 0) / k;
}
