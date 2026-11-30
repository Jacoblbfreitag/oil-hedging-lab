/**
 * Monthly average swaps: the desk's main hedging tool.
 *
 * A "Sing 0.5% Mar-27 swap, 5,000 mt at $505" means: when March is over, take the average
 * of the daily Platts assessments in March. If the average is above $505, the BUYER of the
 * swap receives (average − 505) × 5,000; if below, the buyer pays. No oil changes hands;
 * it is cash-settled, which is why it can hedge a physical deal priced on the same average.
 *
 *   buyer's payoff  = (A − K) · Q          seller's payoff = (K − A) · Q
 *
 * FAIR PRICE. Today nobody knows A, but the market's best estimate of it is the forward
 * price for that month, F. A swap struck at K = F is worth zero to both sides.
 * For a strip of months the fair single price is a volume- and discount-weighted average:
 *     K* = Σ DFᵢ·Fᵢ·Qᵢ / Σ DFᵢ·Qᵢ
 *
 * PART-WAY THROUGH THE MONTH. Once some days have fixed, the expected average is
 *     E[A] = (sum of fixed prices + remaining days × F) / total days
 * and the swap's delta (mt exposure) is only Q × (remaining days / total days).
 * A "balmo" (balance-of-month) swap covers only the days still to come.
 */

export interface StripLeg {
  t: number; // payment time in years
  forward: number;
  qty: number;
}

/** Fair fixed price of a swap strip. */
export function stripFairPrice(legs: StripLeg[], r: number): number {
  let num = 0;
  let den = 0;
  for (const l of legs) {
    const df = Math.exp(-r * l.t);
    num += df * l.forward * l.qty;
    den += df * l.qty;
  }
  return num / den;
}

/** Mark-to-market of a bought strip struck at K (positive = we are in the money). */
export function stripMtm(legs: StripLeg[], K: number, r: number): number {
  return legs.reduce((v, l) => v + Math.exp(-r * l.t) * (l.forward - K) * l.qty, 0);
}

/** A single-month swap part-way through its pricing month. */
export function partialSwap(fixings: number[], totalDays: number, forward: number, K: number, qty: number, side: 'buy' | 'sell' = 'buy') {
  const n = fixings.length;
  const remaining = totalDays - n;
  const expectedAvg = (fixings.reduce((a, b) => a + b, 0) + remaining * forward) / totalDays;
  const sign = side === 'buy' ? 1 : -1;
  return {
    expectedAvg,
    mtm: sign * (expectedAvg - K) * qty,
    /** Locked-in part of the P&L: what the fixed days have already contributed. */
    locked: sign * fixings.reduce((a, f) => a + (f - K), 0) * (qty / totalDays),
    /** mt of exposure still open: falls by qty/totalDays each day. */
    delta: sign * qty * (remaining / totalDays),
  };
}

/** Final settlement of a monthly swap from all the fixings. */
export function settle(fixings: number[], K: number, qty: number, side: 'buy' | 'sell' = 'buy'): number {
  const A = fixings.reduce((a, b) => a + b, 0) / fixings.length;
  return (side === 'buy' ? 1 : -1) * (A - K) * qty;
}

/** Futures variation margin: each day the position is settled to the new price. */
export function variationMargin(settles: number[], entry: number, lots: number, lotSize: number, side: 'buy' | 'sell' = 'buy'): { daily: number[]; cumulative: number[] } {
  const sign = side === 'buy' ? 1 : -1;
  const daily: number[] = [];
  const cumulative: number[] = [];
  let prev = entry;
  let cum = 0;
  for (const s of settles) {
    const vm = sign * (s - prev) * lots * lotSize;
    cum += vm;
    daily.push(vm);
    cumulative.push(cum);
    prev = s;
  }
  return { daily, cumulative };
}

/**
 * Cash-and-carry: buy prompt, store, sell forward. Earns the contango minus the costs.
 *   profit per mt = (F_far − F_near) − storage·months − financing
 * financing ≈ F_near · r · months/12.
 */
export function carryTrade(nearPrice: number, farPrice: number, months: number, storagePerMtMonth: number, r: number) {
  const contango = farPrice - nearPrice;
  const storage = storagePerMtMonth * months;
  const financing = nearPrice * r * (months / 12);
  return { contango, storage, financing, profit: contango - storage - financing };
}
