/**
 * From physical deals to price exposure: the heart of the hedging desk.
 *
 * Every physical purchase or sale has a PRICING FORMULA that says how its price is set:
 *   - fixed:   a number agreed today, e.g. $520/mt
 *   - average: the average of a published assessment over a month, e.g. "Platts Sing 0.5% Mar-27 average"
 *   - window:  the average of N quotes around an event, e.g. "5 quotes around the bill of lading (B/L) date"
 *
 * SIGN CONVENTION used throughout the app (a cash-flow view):
 *   exposure on a pricing day = how much we GAIN if that day's price is $1/mt higher.
 *   - floating SALE   prices on day d  → we receive more  → +qty (we are LONG that day's price)
 *   - floating PURCHASE prices on day d → we pay more      → −qty (we are SHORT that day's price)
 *   - a FIXED-price deal has no future pricing days: its price is already known.
 *   - a swap where we PAY fixed and RECEIVE the average ("buy a swap") → +qty on each day of its month.
 *
 * Why this works: suppose we sold 5,000 mt to a shipowner at a fixed $540/mt and will buy the
 * fuel from a refinery at the March average. Our margin is 540 − (March average). The only
 * thing that can hurt us is the March average going UP, and our exposure ladder shows exactly
 * that: −5,000 mt in March. Buying a 5,000 mt March swap (+5,000) flattens it.
 *
 * Exposure from a day DROPS OUT once that day's price is published ("prices out" or "fixes"):
 * after that it is a known number, not a risk.
 */
import { DAYS_PER_MONTH } from '../data/market';

export type Side = 'buy' | 'sell';

export type Pricing =
  | { kind: 'fixed'; price: number }
  | { kind: 'average'; month: number }
  | { kind: 'window'; eventDay: number; before: number; after: number };

export interface PhysicalDeal {
  id: string;
  label: string;
  side: Side;
  qty: number; // metric tonnes, always positive
  pricing: Pricing;
}

export interface SwapHedge {
  id: string;
  /** buy = pay fixed, receive the monthly average (gains when prices rise). */
  side: Side;
  qty: number;
  month: number;
  fixed: number;
}

export const monthOfDay = (d: number) => Math.floor(d / DAYS_PER_MONTH);
export const firstDayOf = (m: number) => m * DAYS_PER_MONTH;

/** The days (indices) on which a deal's price is set. Empty for fixed-price deals. */
export function pricingDays(p: Pricing): number[] {
  if (p.kind === 'fixed') return [];
  if (p.kind === 'average') return Array.from({ length: DAYS_PER_MONTH }, (_, i) => firstDayOf(p.month) + i);
  const out: number[] = [];
  for (let d = p.eventDay - p.before; d <= p.eventDay + p.after; d++) if (d >= 0) out.push(d);
  return out;
}

const dealSign = (side: Side) => (side === 'sell' ? 1 : -1);

/**
 * Exposure per pricing day for the days that have NOT fixed yet (day index > today).
 * Each pricing day of a deal carries qty / (number of pricing days).
 */
export function dailyExposure(deals: PhysicalDeal[], swaps: SwapHedge[], today = -1): Map<number, number> {
  const out = new Map<number, number>();
  const add = (d: number, x: number) => {
    if (d <= today) return;
    out.set(d, (out.get(d) ?? 0) + x);
  };
  for (const deal of deals) {
    const days = pricingDays(deal.pricing);
    for (const d of days) add(d, (dealSign(deal.side) * deal.qty) / days.length);
  }
  for (const s of swaps) {
    // A bought swap behaves like a floating sale: +qty spread over its month.
    const sign = s.side === 'buy' ? 1 : -1;
    for (let i = 0; i < DAYS_PER_MONTH; i++) add(firstDayOf(s.month) + i, (sign * s.qty) / DAYS_PER_MONTH);
  }
  return out;
}

/** The exposure ladder: net exposure in mt per pricing month (unfixed days only). */
export function monthlyLadder(deals: PhysicalDeal[], swaps: SwapHedge[], nMonths: number, today = -1): number[] {
  const ladder = new Array(nMonths).fill(0);
  for (const [d, x] of dailyExposure(deals, swaps, today)) {
    const m = monthOfDay(d);
    if (m < nMonths) ladder[m] += x;
  }
  // Round away floating-point dust from summing qty/21 pieces (1e-6 mt is a gram).
  return ladder.map((x) => Math.round(x * 1e6) / 1e6 || 0);
}

/**
 * Swaps that flatten the ladder, in whole lots: for each month, trade −exposure.
 * Returns the trades and what is left unhedged because of lot rounding.
 */
export function suggestHedges(ladder: number[], lotSize: number): { trades: { month: number; side: Side; qty: number }[]; residual: number[] } {
  const trades: { month: number; side: Side; qty: number }[] = [];
  const residual = ladder.map((x, m) => {
    const lots = Math.round(-x / lotSize);
    if (lots !== 0) trades.push({ month: m, side: lots > 0 ? 'buy' : 'sell', qty: Math.abs(lots) * lotSize });
    return x + lots * lotSize;
  });
  return { trades, residual };
}

/** Exposure still open for one deal after `today`, as a share of its quantity (1 = nothing priced yet). */
export function unpricedShare(p: Pricing, today: number): number {
  const days = pricingDays(p);
  if (days.length === 0) return 0;
  return days.filter((d) => d > today).length / days.length;
}

/**
 * Realised cash flow of the whole book for a daily price path `px` (one price per day index).
 * Physical: sales bring in +qty·price, purchases cost −qty·price, where price is the fixed price
 * or the average of the pricing days. Swaps: (average − fixed)·qty for a bought swap.
 * Fixed-price deals use their own price.
 */
export function bookCashFlow(deals: PhysicalDeal[], swaps: SwapHedge[], px: number[]): { physical: number; paper: number; total: number } {
  const avg = (days: number[]) => days.reduce((a, d) => a + px[d], 0) / days.length;
  let physical = 0;
  for (const deal of deals) {
    const price = deal.pricing.kind === 'fixed' ? deal.pricing.price : avg(pricingDays(deal.pricing));
    physical += dealSign(deal.side) * deal.qty * price;
  }
  let paper = 0;
  for (const s of swaps) {
    const days = Array.from({ length: DAYS_PER_MONTH }, (_, i) => firstDayOf(s.month) + i);
    paper += (s.side === 'buy' ? 1 : -1) * s.qty * (avg(days) - s.fixed);
  }
  return { physical, paper, total: physical + paper };
}
