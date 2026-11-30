/**
 * Customised products for customers: fixed prices, caps and collars on bunker costs.
 *
 * A shipowner buys fuel every month and hates surprises. The desk can offer:
 *   - FIXED PRICE:  "we will supply you at $535/mt all of next year". The desk hedges by buying swaps.
 *   - CAP:          "you pay the market average, but never more than $560". This is a call option
 *                   on the monthly average (an average price option, APO) sold to the customer.
 *   - COLLAR:       "never more than $560, never less than $470". The customer buys a cap and sells
 *                   us a floor; with the right strikes the two premiums cancel (a zero-cost collar).
 *
 * Because the payoffs settle on a monthly AVERAGE, the options are Asian options. Averaging smooths
 * the price, so they are cheaper than ordinary options. We price them with the Turnbull–Wakeman /
 * Levy moment-matching formula (see asian.ts).
 */
import { asianLevy, fixingTimes } from './asian';
import { bisect } from './math/solve';
import type { OptionType } from './blackScholes';

export interface FixedOfferInput {
  swapLevel: number; // fair swap price for the period, $/mt
  physicalPremium: number; // delivered premium over the index (barging, supplier margin), $/mt
  creditCost: number; // $/mt charge for the customer's credit and the cost of collateral
  margin: number; // the desk's margin, $/mt
}

/** The fixed price quoted to a customer, built up from its pieces. */
export function fixedOffer(inp: FixedOfferInput) {
  return inp.swapLevel + inp.physicalPremium + inp.creditCost + inp.margin;
}

export interface ApoInput {
  forward: number; // forward for the averaging month
  strike: number;
  vol: number; // annual
  start: number; // years until the averaging month starts
  end: number; // years until it ends
  r: number;
  days?: number;
}

/** Price per mt of a monthly average-price option. */
export function apo(type: OptionType, inp: ApoInput): number {
  const n = inp.days ?? 21;
  const fix = fixingTimes(inp.start, inp.end, n);
  const fwds = fix.map(() => inp.forward);
  return asianLevy(type, fwds, fix, inp.strike, inp.vol, inp.end, Math.exp(-inp.r * inp.end)).price;
}

/** A strip of monthly options starting next month, `months` long, strike K. Price per mt per month (average). */
export function apoStrip(type: OptionType, forwards: number[], K: number, vol: number, r: number): number[] {
  return forwards.map((F, i) => apo(type, { forward: F, strike: K, vol, start: (i + 1) / 12, end: (i + 2) / 12, r }));
}

/** Floor strike that makes a collar cost zero: cap premium = floor premium. */
export function zeroCostFloor(inp: ApoInput, capStrike: number): number {
  const cap = apo('call', { ...inp, strike: capStrike });
  return bisect((Kf) => apo('put', { ...inp, strike: Kf }) - cap, inp.forward * 0.2, inp.forward * 1.5, 1e-6);
}

/** What the customer pays per mt given the month's average A under each product. */
export function customerCost(kind: 'floating' | 'fixed' | 'cap' | 'collar', A: number, p: { fixed?: number; cap?: number; floor?: number; premium?: number }): number {
  switch (kind) {
    case 'floating':
      return A;
    case 'fixed':
      return p.fixed ?? A;
    case 'cap':
      return Math.min(A, p.cap ?? Infinity) + (p.premium ?? 0);
    case 'collar':
      return Math.min(Math.max(A, p.floor ?? -Infinity), p.cap ?? Infinity) + (p.premium ?? 0);
  }
}
