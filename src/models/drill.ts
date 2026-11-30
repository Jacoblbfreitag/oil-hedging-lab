/**
 * Mental-arithmetic questions of the kind an oil desk uses all day and numeracy tests probe.
 * Each question carries its answer, the tolerance it is marked with, and the working.
 */
import { makeUniform } from './math/rng';

export type DrillKind = 'convert' | 'pnl' | 'lots' | 'average' | 'crack' | 'side' | 'percent';

export interface DrillQuestion {
  kind: DrillKind;
  prompt: string;
  answer: number;
  tolerance: number;
  unit: string;
  working: string;
}

export const drillKinds: { id: DrillKind; label: string }[] = [
  { id: 'convert', label: '$/bbl ↔ $/mt' },
  { id: 'pnl', label: 'Swap P&L' },
  { id: 'lots', label: 'Lots & tonnes' },
  { id: 'average', label: 'Averages' },
  { id: 'crack', label: 'Cracks' },
  { id: 'side', label: 'Buy or sell the hedge?' },
  { id: 'percent', label: 'Percentages' },
];

const money = (x: number) => Math.round(x).toLocaleString('en-US');

export function makeQuestion(kind: DrillKind, seed: number): DrillQuestion {
  const u = makeUniform(seed);
  const pick = <T,>(xs: T[]) => xs[Math.floor(u() * xs.length)];
  switch (kind) {
    case 'convert': {
      const factor = pick([6.35, 6.5, 7.45]);
      if (u() < 0.5) {
        const bbl = pick([60, 64, 70, 72, 75, 80, 90]);
        return { kind, prompt: `$${bbl}/bbl at ${factor} bbl/mt. How many $/mt?`, answer: bbl * factor, tolerance: 0.6, unit: '$/mt', working: `${bbl} × ${factor} = ${(bbl * factor).toFixed(1)} $/mt. Tip: ${bbl} × 6 = ${bbl * 6}, then add ${bbl} × ${(factor - 6).toFixed(2)}.` };
      }
      const mt = pick([400, 420, 450, 480, 520, 600, 650, 700]);
      return { kind, prompt: `$${mt}/mt at ${factor} bbl/mt. How many $/bbl (1 decimal)?`, answer: mt / factor, tolerance: 0.15, unit: '$/bbl', working: `${mt} ÷ ${factor} = ${(mt / factor).toFixed(2)} $/bbl.` };
    }
    case 'pnl': {
      const qty = pick([1000, 2000, 3000, 5000, 7500, 10000]);
      const move = pick([2, 3.5, 5, 7, 8, 12, 15, 20]);
      const side = pick(['bought', 'sold']);
      const up = u() < 0.5;
      const sign = (side === 'bought') === up ? 1 : -1;
      return {
        kind,
        prompt: `You ${side} ${qty.toLocaleString('en-US')} mt of a swap. The price moves $${move}/mt ${up ? 'up' : 'down'}. P&L in $? (negative for a loss)`,
        answer: sign * qty * move,
        tolerance: 0.5,
        unit: '$',
        working: `${qty.toLocaleString('en-US')} × ${move} = ${money(qty * move)}; ${side} and price ${up ? 'up' : 'down'} → ${sign > 0 ? 'gain' : 'loss'}.`,
      };
    }
    case 'lots': {
      const qty = pick([2500, 4000, 7300, 12000, 15000, 25000]);
      const lot = pick([100, 1000]);
      return { kind, prompt: `How many ${lot}-mt lots hedge ${qty.toLocaleString('en-US')} mt (nearest whole lot)?`, answer: Math.round(qty / lot), tolerance: lot === 1000 && qty % 1000 === 500 ? 1 : 0, unit: 'lots', working: `${qty} ÷ ${lot} = ${qty / lot} → ${Math.round(qty / lot)} lots.` };
    }
    case 'average': {
      const xs = Array.from({ length: 5 }, () => 480 + Math.floor(u() * 40));
      const avg = xs.reduce((a, b) => a + b, 0) / xs.length;
      return { kind, prompt: `A 5-quote pricing window prints ${xs.join(', ')}. The average price?`, answer: avg, tolerance: 0.05, unit: '$/mt', working: `Sum ${xs.reduce((a, b) => a + b, 0)} ÷ 5 = ${avg.toFixed(1)}. Tip: average the differences from 500 and add back.` };
    }
    case 'crack': {
      const brent = pick([65, 70, 72, 75, 80]);
      const product = pick([420, 450, 480, 520]);
      const factor = pick([6.35, 6.5]);
      const c = product / factor - brent;
      return { kind, prompt: `Fuel oil $${product}/mt (${factor} bbl/mt), Brent $${brent}/bbl. Crack in $/bbl (1 decimal)?`, answer: c, tolerance: 0.15, unit: '$/bbl', working: `${product} ÷ ${factor} = ${(product / factor).toFixed(2)} $/bbl, minus ${brent} = ${c.toFixed(2)} $/bbl.` };
    }
    case 'side': {
      const cases = [
        { text: 'We sold bunkers to a shipowner at a FIXED price and buy the fuel at next month’s AVERAGE.', ans: 1, why: 'We are short the average (our cost rises with it): BUY the swap.' },
        { text: 'We bought a cargo at a FIXED price and will sell it at the average of the month we deliver.', ans: -1, why: 'We are long (our revenue floats): SELL the swap.' },
        { text: 'Inventory in a tank, bought at a fixed price, not yet sold.', ans: -1, why: 'Owning oil is a long position: SELL swaps (or futures).' },
        { text: 'A customer buys a cap from us; the price rallies above the strike.', ans: 1, why: 'We are short the cap, so short the price above the strike: BUY swaps to delta-hedge.' },
        { text: 'We bought at the Feb average and sold at the Mar average, same product.', ans: 1, why: 'Short Feb, long Mar: BUY Feb and SELL Mar — a time-spread hedge. The first leg is a buy.' },
      ];
      const c = pick(cases);
      return { kind, prompt: `${c.text} First hedge leg: type 1 for BUY a swap, −1 for SELL.`, answer: c.ans, tolerance: 0, unit: '', working: c.why };
    }
    case 'percent': {
      const p = pick([2, 3, 5, 8, 10, 12, 15]);
      const base = pick([420, 480, 520, 680]);
      return { kind, prompt: `The price is $${base}/mt and rises ${p}%. New price?`, answer: base * (1 + p / 100), tolerance: 0.05, unit: '$/mt', working: `1% of ${base} is ${(base / 100).toFixed(1)}; ×${p} = ${((base * p) / 100).toFixed(1)}; new price ${(base * (1 + p / 100)).toFixed(1)}.` };
    }
  }
}

/** Parse a typed answer: allows commas, spaces, "k" and "m" suffixes and a unicode minus. */
export function parseAnswer(s: string): number {
  const t = s.trim().toLowerCase().replace(/[, $]/g, '').replace('−', '-');
  const m = t.match(/^([-+]?[0-9]*\.?[0-9]+)([km]?)$/);
  if (!m) return NaN;
  const x = Number(m[1]);
  return m[2] === 'k' ? x * 1e3 : m[2] === 'm' ? x * 1e6 : x;
}

export const isCorrect = (q: DrillQuestion, typed: number) => Number.isFinite(typed) && Math.abs(typed - q.answer) <= q.tolerance + 1e-9;
