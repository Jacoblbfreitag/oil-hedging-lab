import { describe, expect, it } from 'vitest';
import { curve, DAYS_PER_MONTH, productById, products } from '../src/data/market';
import { extraTopics, interviewQuestions } from '../src/data/interview';
import { lessons } from '../src/lessons';
import { bblPerMtFromDensity, crack, perBblToPerMt, toLots } from '../src/models/units';
import { bookCashFlow, monthlyLadder, pricingDays, suggestHedges, unpricedShare, type PhysicalDeal, type SwapHedge } from '../src/models/exposure';
import { carryTrade, partialSwap, settle, stripFairPrice, stripMtm, variationMargin } from '../src/models/swaps';
import { correlatedPaths, dollarMoves, hedgeScenario, minVarianceRatio, stdev } from '../src/models/hedging';
import { apo, fixedOffer, zeroCostFloor } from '../src/models/custom';
import { black76 } from '../src/models/black76';
import { checkLimits, expectedShortfall, flatCorr, historicalVaR, parametricVaR, simulatePnl } from '../src/models/book';
import { reconcile, validateSwapTicket } from '../src/models/tickets';
import { drillKinds, isCorrect, makeQuestion, parseAnswer } from '../src/models/drill';

describe('data', () => {
  it('every lesson has at least two interview questions, every question a valid topic', () => {
    for (const l of lessons) expect(interviewQuestions.filter((q) => q.topic === l.id).length).toBeGreaterThanOrEqual(2);
    const topics = new Set([...lessons.map((l) => l.id), ...Object.keys(extraTopics)]);
    expect(interviewQuestions.filter((q) => !topics.has(q.topic))).toEqual([]);
  });
  it('VLSFO above HSFO, gasoil above both; curves are backwardated', () => {
    expect(productById('sg05').front).toBeGreaterThan(productById('sg380').front);
    expect(productById('gasoil').front).toBeGreaterThan(productById('sg05').front);
    for (const p of products) expect(curve(p)[11]).toBeLessThan(curve(p)[0]);
  });
});

describe('units', () => {
  it('converts and computes cracks', () => {
    expect(perBblToPerMt(70, 7.5)).toBeCloseTo(525, 10);
    expect(crack(420, 6.35, 70)).toBeCloseTo(420 / 6.35 - 70, 12);
    expect(bblPerMtFromDensity(991)).toBeCloseTo(6.35, 1);
    expect(bblPerMtFromDensity(845)).toBeCloseTo(7.44, 1);
    expect(toLots(7300, 1000)).toEqual({ lots: 7, remainder: 300 });
  });
});

describe('exposure', () => {
  const fixedSale: PhysicalDeal = { id: 'S', label: '', side: 'sell', qty: 5000, pricing: { kind: 'fixed', price: 540 } };
  const avgBuy: PhysicalDeal = { id: 'P', label: '', side: 'buy', qty: 5000, pricing: { kind: 'average', month: 2 } };

  it('fixed sale + average purchase = short in the purchase month; a bought swap flattens it', () => {
    expect(monthlyLadder([fixedSale, avgBuy], [], 4)).toEqual([0, 0, -5000, 0]);
    const swap: SwapHedge = { id: 'H', side: 'buy', qty: 5000, month: 2, fixed: 532 };
    expect(monthlyLadder([fixedSale, avgBuy], [swap], 4)).toEqual([0, 0, 0, 0]);
  });

  it('exposure falls by qty/N as each fixing comes in', () => {
    const first = 2 * DAYS_PER_MONTH;
    for (const k of [0, 1, 7, 20]) {
      const today = first + k - 1;
      expect(monthlyLadder([avgBuy], [], 4, today)[2]).toBeCloseTo(-5000 * (DAYS_PER_MONTH - k) / DAYS_PER_MONTH, 5);
    }
    expect(unpricedShare(avgBuy.pricing, first + DAYS_PER_MONTH)).toBe(0);
  });

  it('a B/L window straddling month end splits across months', () => {
    const w: PhysicalDeal = { id: 'W', label: '', side: 'buy', qty: 3000, pricing: { kind: 'window', eventDay: 2 * DAYS_PER_MONTH - 1, before: 2, after: 2 } };
    expect(pricingDays(w.pricing)).toHaveLength(5);
    const l = monthlyLadder([w], [], 3);
    expect(l[1]).toBeCloseTo(-1800, 5);
    expect(l[2]).toBeCloseTo(-1200, 5);
  });

  it('suggested hedges flatten to within half a lot', () => {
    const { trades, residual } = suggestHedges([6200, -6200, 0], 1000);
    expect(trades).toEqual([{ month: 0, side: 'sell', qty: 6000 }, { month: 1, side: 'buy', qty: 6000 }]);
    expect(residual).toEqual([200, -200, 0]);
  });

  it('matched hedge locks the margin on any price path; mismatched month does not', () => {
    const swap: SwapHedge = { id: 'H', side: 'buy', qty: 5000, month: 2, fixed: 532 };
    const wrong: SwapHedge = { ...swap, month: 3 };
    const results: number[] = [];
    const wrongResults: number[] = [];
    for (let s = 1; s <= 20; s++) {
      const { a } = correlatedPaths(s, 5 * DAYS_PER_MONTH, 532, 532, 0.4, 0.4, 1);
      results.push(bookCashFlow([fixedSale, avgBuy], [swap], a).total);
      wrongResults.push(bookCashFlow([fixedSale, avgBuy], [wrong], a).total);
    }
    for (const r of results) expect(r).toBeCloseTo(5000 * (540 - 532), 6);
    expect(stdev(wrongResults)).toBeGreaterThan(1000);
  });
});

describe('swaps', () => {
  it('fair strip price is the DF·qty-weighted average and has zero MTM', () => {
    const legs = [{ t: 0.1, forward: 500, qty: 1000 }, { t: 0.2, forward: 490, qty: 3000 }];
    const K = stripFairPrice(legs, 0.05);
    const d1 = Math.exp(-0.005) * 1000;
    const d2 = Math.exp(-0.01) * 3000;
    expect(K).toBeCloseTo((500 * d1 + 490 * d2) / (d1 + d2), 10);
    expect(stripMtm(legs, K, 0.05)).toBeCloseTo(0, 8);
  });
  it('partial month: delta shrinks, MTM equals settlement at the end', () => {
    const fix = Array.from({ length: 21 }, (_, i) => 500 + i);
    const half = partialSwap(fix.slice(0, 10), 21, 520, 505, 2100);
    expect(half.delta).toBeCloseTo(2100 * 11 / 21, 10);
    const end = partialSwap(fix, 21, 0, 505, 2100);
    expect(end.delta).toBe(0);
    expect(end.mtm).toBeCloseTo(settle(fix, 505, 2100), 8);
    expect(settle(fix, 505, 2100, 'sell')).toBeCloseTo(-settle(fix, 505, 2100), 10);
  });
  it('margin and carry', () => {
    const vm = variationMargin([681, 679, 690], 680, 10, 100, 'sell');
    expect(vm.daily).toEqual([-1000, 2000, -11000]);
    expect(vm.cumulative[2]).toBe(-10000);
    expect(carryTrade(520, 535, 3, 4, 0.05).profit).toBeCloseTo(15 - 12 - 6.5, 10);
  });
});

describe('hedging', () => {
  const base = { qty: 5000, salePrice: 528, forward: 520, vol: 0.33, proxyVol: 0.3, rho: 0.8, liftedQty: 4300 };
  it('matched swap has zero spread; no hedge and proxy have spread, proxy less than none', () => {
    const m = hedgeScenario({ ...base, hedge: 'matched' }, 100);
    expect(stdev(m)).toBeLessThan(1e-6);
    expect(m[0]).toBeCloseTo(40000, 6);
    const none = stdev(hedgeScenario({ ...base, hedge: 'none' }, 300));
    const proxy = stdev(hedgeScenario({ ...base, hedge: 'proxy' }, 300));
    expect(proxy).toBeLessThan(none);
    expect(proxy).toBeGreaterThan(0);
  });
  it('minimum-variance ratio recovers ρσS/σF', () => {
    const { a, b } = correlatedPaths(3, 20000, 500, 500, 0.35, 0.3, 0.8);
    expect(minVarianceRatio(dollarMoves(a, 500), dollarMoves(b, 500))).toBeCloseTo((0.8 * 0.35) / 0.3, 1);
  });
});

describe('custom products', () => {
  const inp = { forward: 513, strike: 560, vol: 0.35, start: 2 / 12, end: 3 / 12, r: 0.045 };
  it('APO cap is cheaper than a vanilla call', () => {
    const cap = apo('call', inp);
    const vanilla = black76('call', 513, 560, inp.end, 0.35, Math.exp(-inp.r * inp.end));
    expect(cap).toBeGreaterThan(0);
    expect(cap).toBeLessThan(vanilla);
  });
  it('zero-cost collar: floor premium equals cap premium, floor below forward', () => {
    const Kf = zeroCostFloor(inp, 560);
    expect(apo('put', { ...inp, strike: Kf })).toBeCloseTo(apo('call', inp), 4);
    expect(Kf).toBeLessThan(513);
  });
  it('fixed offer adds up', () => {
    expect(fixedOffer({ swapLevel: 508, physicalPremium: 12, creditCost: 3, margin: 5 })).toBe(528);
  });
});

describe('book', () => {
  it('limits, VaR and ES', () => {
    const b = checkLimits([{ product: 'a', month: 0, mt: 3000 }, { product: 'a', month: 1, mt: -500 }], { perMonth: 2500, total: 2000 });
    expect(b).toHaveLength(2);
    // Two perfectly offsetting, perfectly correlated positions: no risk.
    expect(parametricVaR([1000, -1000], [5, 5], flatCorr(2, 1), 0.95)).toBeCloseTo(0, 6);
    expect(parametricVaR([1000], [5], [[1]], 0.95)).toBeCloseTo(1.644854 * 5000, 2);
    const sims = simulatePnl([1000], [5], 0.9, 20000, 1);
    expect(historicalVaR(sims, 0.95)).toBeCloseTo(1.645 * 5000, -2);
    expect(expectedShortfall(sims, 0.95)).toBeGreaterThan(historicalVaR(sims, 0.95));
  });
});

describe('tickets', () => {
  const good = { tradeDate: '2026-12-01', product: 'sg05' as const, month: 2, side: 'buy' as const, qty: 3000, price: 513, counterparty: 'ICE', request: { side: 'buy' as const, month: 2, qty: 3000, product: 'sg05' as const } };
  it('a clean ticket passes; classic errors are caught', () => {
    expect(validateSwapTicket(good, 513, '2026-12-01')).toEqual([]);
    expect(validateSwapTicket({ ...good, side: 'sell' }, 513, '2026-12-01').map((c) => c.field)).toContain('Side');
    expect(validateSwapTicket({ ...good, price: 513 / 6.5 }, 513, '2026-12-01')[0].problem).toMatch(/\$\/bbl/);
    expect(validateSwapTicket({ ...good, qty: 3 }, 513, '2026-12-01').some((c) => c.problem.includes('lots'))).toBe(true);
    expect(validateSwapTicket({ ...good, qty: 3050 }, 513, '2026-12-01').some((c) => c.field === 'Quantity')).toBe(true);
  });
  it('reconciliation finds every break', () => {
    const a = { ref: 'A', product: 'sg05' as const, month: 1, side: 'buy' as const, qty: 1000, price: 500 };
    const r = reconcile([a, { ...a, ref: 'B' }], [{ ...a, price: 50 }, { ...a, ref: 'C' }]);
    expect(r).toEqual([
      { ref: 'A', issue: 'price: ours 500, recap 50' },
      { ref: 'B', issue: 'In our system but not on the recap' },
      { ref: 'C', issue: 'On the recap but not in our system' },
    ]);
  });
});

describe('drill', () => {
  it('every question kind produces a finite answer that marks itself correct', () => {
    for (const k of drillKinds) for (let s = 1; s < 40; s++) {
      const q = makeQuestion(k.id, s);
      expect(Number.isFinite(q.answer)).toBe(true);
      expect(isCorrect(q, q.answer)).toBe(true);
    }
    expect(parseAnswer('25k')).toBe(25000);
    expect(parseAnswer('−35,000')).toBe(-35000);
    expect(parseAnswer('$412.5')).toBe(412.5);
  });
});
