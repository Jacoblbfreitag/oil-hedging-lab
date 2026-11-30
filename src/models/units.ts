/**
 * Units: the most common source of expensive mistakes on an oil desk.
 *
 * Crude is traded in barrels (bbl) and priced in $/bbl. Fuel oil, bunkers and gasoil are
 * traded by weight, in metric tonnes (mt), and priced in $/mt. One tonne of a heavy fuel
 * holds fewer barrels than one tonne of a light fuel, because heavy fuel is denser.
 *
 *     price in $/mt = price in $/bbl × (barrels per tonne)
 *
 * Typical factors (approximate, they depend on the actual density of the cargo):
 *     HSFO 380 cst ≈ 6.35 bbl/mt   VLSFO ≈ 6.5   gasoil/MGO ≈ 7.45   Brent ≈ 7.5
 */

export const perBblToPerMt = (pricePerBbl: number, bblPerMt: number) => pricePerBbl * bblPerMt;
export const perMtToPerBbl = (pricePerMt: number, bblPerMt: number) => pricePerMt / bblPerMt;
export const mtToBbl = (mt: number, bblPerMt: number) => mt * bblPerMt;
export const bblToMt = (bbl: number, bblPerMt: number) => bbl / bblPerMt;

/**
 * Barrels per tonne from density (kg/m³ at 15°C).
 * 1 bbl = 0.158987 m³, so one tonne occupies 1000/density m³ = (1000/density)/0.158987 bbl.
 */
export function bblPerMtFromDensity(densityKgM3: number): number {
  return 1000 / densityKgM3 / 0.158987;
}

/** Number of lots for a quantity, and what is left over if it does not divide evenly. */
export function toLots(qty: number, lotSize: number): { lots: number; remainder: number } {
  const lots = Math.round(qty / lotSize);
  return { lots, remainder: qty - lots * lotSize };
}

/**
 * Crack spread: what a refined product is worth above the crude it is made from,
 * in $/bbl. The product price is converted to $/bbl first.
 */
export function crack(productPerMt: number, bblPerMt: number, brentPerBbl: number): number {
  return perMtToPerBbl(productPerMt, bblPerMt) - brentPerBbl;
}
