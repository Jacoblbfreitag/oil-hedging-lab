/**
 * Recording and validating trades.
 *
 * A hedge that is booked wrongly is worse than no hedge: the exposure report says you are flat
 * when you are not. The checks below are the ones a careful junior runs on every ticket before
 * it goes into the system, and the reconciliation against the broker's or exchange's recap.
 */
import { LOTS, productById, type ProductId } from '../data/market';

export interface SwapTicket {
  tradeDate: string; // YYYY-MM-DD
  product: ProductId;
  month: number; // index into MONTHS
  side: 'buy' | 'sell';
  qty: number; // mt (or bbl for Brent)
  price: number; // in the product's unit
  counterparty: string;
  /** What the request said: the side the hedge should be, and the month. */
  request?: { side: 'buy' | 'sell'; month: number; qty: number; product: ProductId };
}

export interface Check {
  field: string;
  problem: string;
}

/**
 * Checks a ticket against the market level for that product and month and against the request.
 * `today` and `market` let the checks run without a live feed.
 */
export function validateSwapTicket(t: SwapTicket, market: number, today: string, currentMonth = 0): Check[] {
  const out: Check[] = [];
  const p = productById(t.product);
  const lot = t.product === 'brent' ? LOTS.brentBbl : LOTS.miniMt;
  if (!(t.qty > 0)) out.push({ field: 'Quantity', problem: 'Quantity must be positive; the side (buy/sell) carries the direction.' });
  else if (Math.abs(t.qty / lot - Math.round(t.qty / lot)) > 1e-9) out.push({ field: 'Quantity', problem: `Not a whole number of lots (${lot.toLocaleString('en-US')} ${p.unit === '$/bbl' ? 'bbl' : 'mt'}). Entered lots instead of tonnes?` });
  if (t.qty > 0 && t.qty < lot) out.push({ field: 'Quantity', problem: 'Smaller than one lot: did you type lots instead of tonnes?' });
  // A $/bbl number entered for a $/mt product sits around market / 6.4; the other way round, × 6.4.
  const ratio = t.price / market;
  if (p.unit === '$/mt' && ratio > 0.1 && ratio < 0.25) out.push({ field: 'Price', problem: `Looks like $/bbl: ${t.price} × ${p.bblPerMt} ≈ ${(t.price * p.bblPerMt).toFixed(1)} $/mt is near the market.` });
  else if (Math.abs(ratio - 1) > 0.1) out.push({ field: 'Price', problem: `More than 10% away from the market (${market.toFixed(2)}). Fat finger, wrong month or wrong product?` });
  if (t.month < currentMonth) out.push({ field: 'Month', problem: 'The pricing month is already over.' });
  if (!t.counterparty.trim()) out.push({ field: 'Counterparty', problem: 'Missing counterparty (exchange/clearer or bank).' });
  if (t.tradeDate > today) out.push({ field: 'Trade date', problem: 'Trade date is in the future.' });
  if (t.request) {
    if (t.request.side !== t.side) out.push({ field: 'Side', problem: `The request needs a ${t.request.side.toUpperCase()}; the ticket is a ${t.side.toUpperCase()}. This would double the exposure instead of removing it.` });
    if (t.request.month !== t.month) out.push({ field: 'Month', problem: 'Month differs from the exposure being hedged.' });
    if (t.request.product !== t.product) out.push({ field: 'Product', problem: 'Product differs from the exposure being hedged (basis risk, or a booking error).' });
    if (t.request.qty !== t.qty) out.push({ field: 'Quantity', problem: `Request was ${t.request.qty.toLocaleString('en-US')}, ticket says ${t.qty.toLocaleString('en-US')}.` });
  }
  return out;
}

export interface RecapLine {
  ref: string;
  product: ProductId;
  month: number;
  side: 'buy' | 'sell';
  qty: number;
  price: number;
}

/** Match internal trades with the broker's recap by reference; report every difference. */
export function reconcile(internal: RecapLine[], recap: RecapLine[]): { ref: string; issue: string }[] {
  const out: { ref: string; issue: string }[] = [];
  const byRef = new Map(recap.map((r) => [r.ref, r]));
  for (const t of internal) {
    const r = byRef.get(t.ref);
    if (!r) {
      out.push({ ref: t.ref, issue: 'In our system but not on the recap' });
      continue;
    }
    byRef.delete(t.ref);
    for (const k of ['product', 'month', 'side', 'qty', 'price'] as const) {
      if (t[k] !== r[k]) out.push({ ref: t.ref, issue: `${k}: ours ${t[k]}, recap ${r[k]}` });
    }
  }
  for (const r of byRef.values()) out.push({ ref: r.ref, issue: 'On the recap but not in our system' });
  return out;
}
