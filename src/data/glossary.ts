/**
 * Glossary of terms used in the course, desk jargon included.
 * To add a term, add an entry here — the Glossary page sorts and indexes it automatically.
 *   module:  lesson id from src/lessons.ts where the term is taught
 *   formula: optional LaTeX (rendered with KaTeX)
 *   related: other glossary terms (exact `term` names) to link to
 */
export interface GlossaryEntry {
  term: string;
  aka?: string[];
  definition: string;
  formula?: string;
  module?: string;
  related?: string[];
}

export const glossary: GlossaryEntry[] = [
  // ── Basics ──
  { term: 'Bunkers', aka: ['bunker fuel', 'marine fuel'], definition: 'Fuel used by ships. Sold by physical suppliers in ports or offshore, usually delivered by barge, priced in $/mt.', module: 'basics', related: ['HSFO', 'VLSFO', 'MGO'] },
  { term: 'Physical trading', definition: 'Buying, storing, moving and selling the actual oil. Its margin is the difference between selling and buying prices, minus logistics costs; price moves in between are the risk the hedging desk manages.', module: 'basics', related: ['Hedge', 'Paper trading'] },
  { term: 'Paper trading', aka: ['paper', 'derivatives'], definition: 'Trading financial contracts (futures, swaps, options) that settle in cash or are closed out before delivery, as opposed to physical barrels or tonnes.', module: 'basics', related: ['Physical trading', 'Swap', 'Futures contract'] },
  { term: 'Hedge', definition: 'A trade that gains when your existing position loses, and the other way round, so the total value moves less. For a physical supplier: a paper trade that offsets the price risk of a physical deal.', module: 'basics', related: ['Exposure', 'Basis risk'] },
  { term: 'Margin (commercial)', definition: 'What a physical deal earns: sales price minus purchase price and costs. A hedger’s job is to lock it in, not to add to it by guessing prices.', module: 'basics', related: ['Hedge'] },
  { term: 'Counterparty', definition: 'The other side of a trade: a customer, a supplier, a bank, or an exchange’s clearing house.', module: 'desk', related: ['Clearing house'] },

  // ── Products ──
  { term: 'Brent', definition: 'The main global crude oil benchmark, based on North Sea crude grades. ICE Brent futures trade in lots of 1,000 barrels, priced in $/bbl.', module: 'products', related: ['Crack spread', 'Futures contract'] },
  { term: 'HSFO', aka: ['high sulphur fuel oil', '380 cst', '3.5%'], definition: 'Heavy residual fuel oil with up to 3.5% sulphur. After IMO 2020 ships may only burn it if they have a scrubber. 380 cst refers to its viscosity.', module: 'products', related: ['VLSFO', 'IMO 2020', 'Hi-5'] },
  { term: 'VLSFO', aka: ['very low sulphur fuel oil', '0.5%'], definition: 'Fuel oil with at most 0.5% sulphur: the main marine fuel since IMO 2020.', module: 'products', related: ['HSFO', 'IMO 2020', 'Hi-5'] },
  { term: 'MGO', aka: ['marine gasoil', 'gasoil'], definition: 'A light distillate marine fuel (like diesel). Required in emission control areas; usually hedged with gasoil futures or swaps.', module: 'products', related: ['VLSFO', 'Gasoil futures'] },
  { term: 'IMO 2020', definition: 'The International Maritime Organization rule that from 1 January 2020 cut the sulphur limit for marine fuel from 3.5% to 0.5%, unless the ship cleans its exhaust with a scrubber.', module: 'products', related: ['VLSFO', 'Scrubber', 'Hi-5'] },
  { term: 'Scrubber', definition: 'Exhaust-cleaning equipment that lets a ship keep burning cheaper HSFO under IMO 2020. Its value depends on the Hi-5 spread.', module: 'spreads', related: ['Hi-5', 'HSFO'] },
  { term: 'Price assessment', aka: ['Platts', 'Argus', 'price reporting agency'], definition: 'A daily price for a specific product and location published by a price reporting agency (such as Platts or Argus). Physical contracts and swaps settle on these assessments.', module: 'products', related: ['Floating price', 'Swap'] },
  { term: 'Barrels per tonne', aka: ['conversion factor', 'bbl/mt'], definition: 'How many barrels fit in one metric tonne of a product. Heavier, denser products have fewer barrels per tonne (≈6.35 for HSFO, ≈7.45 for gasoil).', formula: String.raw`P_{\$/mt} = P_{\$/bbl}\times \text{bbl/mt}`, module: 'products', related: ['Crack spread'] },
  { term: 'Hub', definition: 'A major trading and storage location whose price is a benchmark for the region: for bunkers mainly Singapore, Rotterdam (ARA) and Fujairah.', module: 'products', related: ['East–West spread'] },
  { term: 'ARA', definition: 'Amsterdam–Rotterdam–Antwerp: Europe’s oil trading and storage hub.', module: 'products', related: ['Hub'] },

  // ── Exposure ──
  { term: 'Exposure', aka: ['position', 'price risk'], definition: 'How much you gain or lose when a price moves, measured in tonnes (or barrels): +5,000 mt means you gain $5,000 for every $1/mt rise.', module: 'exposure', related: ['Long', 'Short', 'Exposure ladder'] },
  { term: 'Long', definition: 'Gaining when the price rises. Owning oil, or having sold at a floating price, makes you long.', module: 'exposure', related: ['Short', 'Exposure'] },
  { term: 'Short', definition: 'Gaining when the price falls. Having sold at a fixed price before buying the oil makes you short.', module: 'exposure', related: ['Long', 'Exposure'] },
  { term: 'Fixed price', aka: ['flat price'], definition: 'A price agreed as a number today, e.g. $520/mt. Once fixed, it no longer moves with the market.', module: 'exposure', related: ['Floating price'] },
  { term: 'Floating price', definition: 'A price set later by a formula, e.g. the average of an assessment over a month or around the bill of lading date.', module: 'exposure', related: ['Fixed price', 'Pricing window', 'Price assessment'] },
  { term: 'Pricing window', aka: ['pricing period', 'quotational period'], definition: 'The days whose prices are averaged to set a floating price, e.g. 5 quotes around the B/L date, or the calendar month.', module: 'exposure', related: ['Bill of lading', 'Floating price', 'Pricing out'] },
  { term: 'Bill of lading', aka: ['B/L'], definition: 'The shipping document issued when cargo is loaded. Many physical contracts price on quotes around the B/L date.', module: 'exposure', related: ['Pricing window'] },
  { term: 'Pricing out', aka: ['fixing', 'pricing in'], definition: 'A floating deal’s price is set a little each pricing day; the priced part stops being a risk. The open exposure shrinks day by day.', module: 'exposure', related: ['Pricing window', 'Balmo'] },
  { term: 'Exposure ladder', aka: ['position report'], definition: 'A table of net exposure per product and pricing month, after all physical deals and hedges. The desk’s main daily tool.', module: 'exposure', related: ['Exposure', 'Hedge'] },
  { term: 'Inventory', definition: 'Oil held in tanks or on barges. Bought at a known price and not yet sold, it is a long exposure.', module: 'exposure', related: ['Long'] },

  // ── Futures ──
  { term: 'Futures contract', definition: 'A standardised, exchange-traded agreement to buy or sell at a set price on a future date, settled daily through margin. Examples: ICE Brent, ICE Low Sulphur Gasoil.', module: 'futures', related: ['Variation margin', 'Clearing house', 'Swap'] },
  { term: 'Gasoil futures', aka: ['ICE gasoil', 'LS gasoil'], definition: 'ICE Low Sulphur Gasoil futures: the main European middle-distillate benchmark, 100 mt lots, priced in $/mt.', module: 'futures', related: ['MGO', 'Futures contract'] },
  { term: 'Forward curve', definition: 'Today’s prices for delivery or settlement in each future month. Its shape says whether the market pays for oil now or later.', module: 'futures', related: ['Contango', 'Backwardation'] },
  { term: 'Contango', definition: 'Future months priced above the prompt month. Pays for storage: buy now, store, sell forward.', module: 'futures', related: ['Backwardation', 'Forward curve', 'Time spread'] },
  { term: 'Backwardation', definition: 'Future months priced below the prompt month: the market wants oil now. Usual when supply is tight.', module: 'futures', related: ['Contango', 'Forward curve'] },
  { term: 'Variation margin', definition: 'The daily cash paid to or received from the clearing house as a futures (or cleared swap) position is marked to the new settlement price.', module: 'futures', related: ['Initial margin', 'Clearing house'] },
  { term: 'Initial margin', definition: 'A deposit the clearing house holds against each open position to cover a few days of adverse moves.', module: 'futures', related: ['Variation margin'] },
  { term: 'Clearing house', aka: ['CCP'], definition: 'The central counterparty of an exchange that becomes buyer to every seller and seller to every buyer, collecting margin so a default does not spread.', module: 'futures', related: ['Variation margin', 'Counterparty'] },
  { term: 'Prompt month', aka: ['front month'], definition: 'The nearest month still trading on the curve.', module: 'futures', related: ['Forward curve'] },

  // ── Swaps ──
  { term: 'Swap', aka: ['fixed-for-floating swap', 'commodity swap'], definition: 'A cash-settled contract: the buyer pays a fixed price and receives the average of an assessment over a period, times a quantity. The desk’s main hedging tool.', formula: String.raw`\text{Buyer's payoff} = (A - K)\cdot Q`, module: 'swaps', related: ['Price assessment', 'Balmo', 'Strip'] },
  { term: 'Strip', definition: 'A series of monthly swaps traded as one, e.g. a Q1 or calendar-year strip, at one fixed price.', module: 'swaps', related: ['Swap'] },
  { term: 'Balmo', aka: ['balance of month'], definition: 'A swap covering only the remaining pricing days of the current month.', module: 'swaps', related: ['Swap', 'Pricing out'] },
  { term: 'Mark-to-market', aka: ['MTM'], definition: 'Valuing a position at today’s market prices: for a swap, (expected average − fixed price) × quantity, discounted.', module: 'swaps', related: ['Swap'] },

  // ── Hedging ──
  { term: 'Basis risk', definition: 'The risk that the hedge and the hedged price do not move together: different product, location or timing.', module: 'hedging', related: ['Hedge', 'Proxy hedge', 'Timing risk'] },
  { term: 'Timing risk', definition: 'Residual risk when the hedge prices on different days than the physical deal, e.g. a month-average swap against a B/L-window purchase.', module: 'hedging', related: ['Basis risk', 'Pricing window'] },
  { term: 'Volume risk', definition: 'The risk that the physical quantity differs from what was hedged (a ship lifts less, a cargo is delayed), leaving the excess hedge open.', module: 'hedging', related: ['Hedge'] },
  { term: 'Proxy hedge', aka: ['cross hedge'], definition: 'Hedging with a related but different instrument because the exact one is illiquid or does not exist, e.g. hedging a regional fuel with Brent or a hub swap.', module: 'hedging', related: ['Basis risk', 'Hedge ratio'] },
  { term: 'Hedge ratio', definition: 'Units of hedge per unit of exposure. The minimum-variance ratio is ρ·σ_S/σ_F.', formula: String.raw`h^* = \rho\,\frac{\sigma_S}{\sigma_F}`, module: 'hedging', related: ['Proxy hedge'] },

  // ── Spreads ──
  { term: 'Time spread', aka: ['month spread', 'calendar spread'], definition: 'The price difference between two months of the same product, e.g. Jan/Feb Sing 0.5%. Trading it moves exposure between months.', module: 'spreads', related: ['Contango', 'Backwardation'] },
  { term: 'Hi-5', aka: ['scrubber spread'], definition: 'The spread between VLSFO (0.5%) and HSFO (3.5%) prices, in $/mt. A wide Hi-5 makes scrubbers pay.', module: 'spreads', related: ['VLSFO', 'HSFO', 'Scrubber'] },
  { term: 'East–West spread', aka: ['E/W'], definition: 'The price difference between the same fuel in Singapore and in Rotterdam. It decides whether moving cargoes from West to East pays after freight.', module: 'spreads', related: ['Hub'] },
  { term: 'Crack spread', aka: ['crack'], definition: 'A refined product’s price minus crude, both in $/bbl. Fuel oil cracks are usually negative: residue is worth less than crude.', formula: String.raw`\text{crack} = \frac{P_{\$/mt}}{\text{bbl/mt}} - P_{\text{Brent}}`, module: 'spreads', related: ['Brent', 'Barrels per tonne'] },

  // ── Custom ──
  { term: 'Fixed-price contract', aka: ['fixed-price bunker deal'], definition: 'An agreement to supply a customer at a set price over future months. The supplier hedges it by buying swaps.', module: 'custom', related: ['Swap', 'Cap'] },
  { term: 'Average price option', aka: ['APO', 'Asian option'], definition: 'An option on the average of a price over a period. Cheaper than an option on one day’s price because averaging reduces volatility.', module: 'custom', related: ['Cap', 'Floor'] },
  { term: 'Cap', definition: 'A call option on the monthly average sold to a buyer of fuel: they pay the market, but never more than the strike.', module: 'custom', related: ['Average price option', 'Collar'] },
  { term: 'Floor', definition: 'A put option on the monthly average: the seller is guaranteed at least the strike.', module: 'custom', related: ['Cap', 'Collar'] },
  { term: 'Collar', aka: ['zero-cost collar'], definition: 'A bought cap plus a sold floor. The customer’s price stays within a band; with the right strikes the premiums cancel.', module: 'custom', related: ['Cap', 'Floor'] },
  { term: 'Volatility', aka: ['vol'], definition: 'How much a price moves, as an annualised standard deviation of returns. The key input for option prices.', module: 'custom', related: ['Average price option'] },

  // ── Risk ──
  { term: 'Value at Risk', aka: ['VaR'], definition: 'A loss that is exceeded only with a small probability (e.g. 5%) over a horizon (e.g. one day).', module: 'risk', related: ['Expected shortfall', 'Stress test'] },
  { term: 'Expected shortfall', aka: ['ES', 'CVaR'], definition: 'The average loss in the worst cases beyond VaR. It looks into the tail that VaR ignores.', module: 'risk', related: ['Value at Risk'] },
  { term: 'Stress test', definition: 'Revaluing the book under a large, specific shock (e.g. +$100/mt, or the curve flipping) to see what a bad day costs.', module: 'risk', related: ['Value at Risk'] },
  { term: 'P&L explain', definition: 'Splitting a day’s profit or loss into its causes: price moves on existing positions, new trades, and anything unexplained (often a booking error).', module: 'risk', related: ['Exposure ladder'] },
  { term: 'Limit', aka: ['position limit'], definition: 'The maximum exposure the desk may run, per month or in total, set by risk management. A breach must be reported and fixed.', module: 'risk', related: ['Exposure'] },

  // ── Desk ──
  { term: 'Trade capture', aka: ['booking'], definition: 'Entering a trade into the risk system with all its terms. If it is wrong, every report built on it is wrong.', module: 'desk', related: ['Reconciliation'] },
  { term: 'Reconciliation', aka: ['recon'], definition: 'Matching your trades against the broker’s recap and the exchange or clearer’s statement; every difference is a “break” to fix.', module: 'desk', related: ['Trade capture'] },
  { term: 'Recap', definition: 'The broker’s written summary of a trade, sent right after it is agreed.', module: 'desk', related: ['Reconciliation'] },
  { term: 'Fat finger', definition: 'A typing error in a trade: wrong quantity, price, side or unit.', module: 'desk', related: ['Trade capture'] },
];
