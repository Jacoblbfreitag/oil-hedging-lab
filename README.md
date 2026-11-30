# Oil Hedging Desk Lab

An interactive course for anyone starting as a junior derivatives trader on a physical hedging desk in an oil business, written with a
bunker-fuel supplier in mind. It covers where price risk in physical oil comes from, how to turn contracts and flows into an exposure ladder,
hedging with futures and monthly average swaps, timing/basis/volume risk, customer products (fixed prices, caps, collars), the daily risk
routine, and booking and reconciling trades. It ends with a module on getting the job.
Every model is written from scratch in TypeScript, every idea comes with something you can push around, and every module ends with the
interview questions it prepares you for.

**▶ [Open the app](https://jacoblbfreitag.github.io/oil-hedging-lab/)**

It is a sibling project of [rates-options-lab](https://github.com/Jacoblbfreitag/rates-options-lab),
[energy-commodities-lab](https://github.com/Jacoblbfreitag/energy-commodities-lab),
[portfolio-management-lab](https://github.com/Jacoblbfreitag/portfolio-management-lab) and
[fx-broking-lab](https://github.com/Jacoblbfreitag/fx-broking-lab), and uses the same lesson format and building blocks.

## Modules

| # | Module | What you learn |
|---|--------|----------------|
| 0 | Start here: physical oil & the hedging desk | Why a supplier earning $8/mt must hedge a $30/mt move, what a hedge is, the teams around the desk, a day on the desk |
| 1 | Oil products, benchmarks & units | HSFO, VLSFO, MGO, IMO 2020, hubs and price assessments, $/bbl ↔ $/mt from density, conversion drill |
| 2 | From physical deals to price exposure | Pricing clauses, the long/short sign rule, an editable exposure ladder with suggested hedges, pricing out, B/L windows across month end |
| 3 | Futures, forward curves & margin | Futures vs swaps, contango/backwardation, cash-and-carry, variation margin on a hedged tank, Metallgesellschaft |
| 4 | Swaps: the hedging workhorse | Payoff, fair strip price from the curve, MTM, a swap pricing out day by day, balmo |
| 5 | Building the hedge | Monte Carlo of the locked margin with matched, wrong-month, proxy and over-hedged swaps; minimum-variance hedge ratio |
| 6 | Spreads | Time spreads and rolling hedges, the Hi-5 and scrubber payback, East–West arbitrage, cracks |
| 7 | Customised products | Fixed-price offer builder, average-price caps vs vanilla, zero-cost collars, how the desk lays off the risk |
| 8 | Running the hedge book | Exposure report with limits, P&L explain with planted booking errors, parametric and simulated VaR, ES, stress |
| 9 | Trade capture, controls & monitoring | Request simulator with a ticket checker, recap reconciliation exercise, what to follow in the market, Excel |
| 10 | Getting the job | The ad decoded, the process and case structure, 90-second desk numeracy drill, checklist, question bank, 4-week plan |

## Caveats

Prices are illustrative round numbers, not live data. Barrels-per-tonne factors are typical values; the true factor depends on the cargo’s
density. Contract sizes follow the ICE product pages at the time of writing (Brent 1,000 bbl; Low Sulphur Gasoil 100 mt; Singapore fuel oil
swaps/futures 1,000 mt, with 100 mt minis): check the current rulebook. For simplicity every month has 21 pricing days.

## Running locally

Requires Node.js 18+.

```bash
npm install
npm run dev      # http://localhost:5173/oil-hedging-lab/
npm test         # model, glossary, interview-bank and page-render tests
npm run build    # type-check + production build into dist/
```

Pushing to `main` runs the tests and deploys to GitHub Pages.
