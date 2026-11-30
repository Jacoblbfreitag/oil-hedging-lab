/**
 * Illustrative market data for the course. These are NOT live prices: they are round numbers
 * with realistic relationships (VLSFO above HSFO, gasoil above both, a mildly backwardated curve)
 * so the lessons have something sensible to work with.
 *
 * Bunker and fuel oil are quoted in US dollars per metric tonne ($/mt); crude in $/bbl.
 */

export type ProductId = 'brent' | 'gasoil' | 'sg380' | 'sg05' | 'rdm35' | 'rdm05';

export interface Product {
  id: ProductId;
  name: string;
  short: string;
  unit: '$/bbl' | '$/mt';
  /** Barrels per metric tonne, used to convert between $/bbl and $/mt. Approximate: it depends on density. */
  bblPerMt: number;
  hub: string;
  /** Front-month level in the product's own unit. */
  front: number;
  /** Change per month along the curve (negative = backwardation). */
  slope: number;
  /** Annualised volatility of daily price changes (illustrative). */
  vol: number;
  /** How the swap market refers to it. */
  benchmark: string;
}

export const products: Product[] = [
  { id: 'brent', name: 'Brent crude', short: 'Brent', unit: '$/bbl', bblPerMt: 7.53, hub: 'North Sea', front: 70, slope: -0.35, vol: 0.3, benchmark: 'ICE Brent futures (1,000 bbl lots)' },
  { id: 'gasoil', name: 'Gasoil 0.1% (marine gasoil proxy)', short: 'Gasoil', unit: '$/mt', bblPerMt: 7.45, hub: 'ARA', front: 680, slope: -4, vol: 0.3, benchmark: 'ICE Low Sulphur Gasoil futures (100 mt lots)' },
  { id: 'sg380', name: 'Singapore 380 cst HSFO 3.5%', short: 'Sing 380', unit: '$/mt', bblPerMt: 6.35, hub: 'Singapore', front: 420, slope: -3, vol: 0.33, benchmark: 'Monthly average swap on the Platts 380 cst Singapore assessment' },
  { id: 'sg05', name: 'Singapore Marine Fuel 0.5% (VLSFO)', short: 'Sing 0.5%', unit: '$/mt', bblPerMt: 6.5, hub: 'Singapore', front: 520, slope: -3.5, vol: 0.31, benchmark: 'Monthly average swap on the Platts Singapore Marine Fuel 0.5% assessment' },
  { id: 'rdm35', name: 'Rotterdam 3.5% fuel oil barges', short: 'Rdam 3.5%', unit: '$/mt', bblPerMt: 6.35, hub: 'Rotterdam (ARA)', front: 400, slope: -2.5, vol: 0.33, benchmark: 'Monthly average swap on the Platts Rotterdam 3.5% barges assessment' },
  { id: 'rdm05', name: 'Rotterdam 0.5% marine fuel barges', short: 'Rdam 0.5%', unit: '$/mt', bblPerMt: 6.5, hub: 'Rotterdam (ARA)', front: 480, slope: -3, vol: 0.31, benchmark: 'Monthly average swap on the Platts Rotterdam 0.5% barges assessment' },
];

export const productById = (id: ProductId) => products.find((p) => p.id === id)!;

/** The months on the curve. Month 0 is the current ("prompt") month. */
export const MONTHS = ['Dec-26', 'Jan-27', 'Feb-27', 'Mar-27', 'Apr-27', 'May-27', 'Jun-27', 'Jul-27', 'Aug-27', 'Sep-27', 'Oct-27', 'Nov-27'];

/** For simplicity every month has 21 pricing (business) days. Day d belongs to month floor(d / 21). */
export const DAYS_PER_MONTH = 21;

/** Forward price of a product for month m, shifted in parallel by `shift`. */
export function forward(p: Product, m: number, shift = 0): number {
  return p.front + p.slope * m + shift;
}

export function curve(p: Product, shift = 0): number[] {
  return MONTHS.map((_, m) => forward(p, m, shift));
}

/** Standard lot sizes used on the desk (check the exchange rulebook before trading). */
export const LOTS = {
  swapMt: 1000, // ICE fuel oil swaps/futures: 1,000 mt; minis of 100 mt also exist
  miniMt: 100,
  gasoilMt: 100, // ICE Low Sulphur Gasoil futures
  brentBbl: 1000, // ICE Brent futures
};
