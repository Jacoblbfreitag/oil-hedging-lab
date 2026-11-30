/**
 * Interview question bank. Each lesson shows its own questions in an
 * "Interview corner"; the Career page shows all of them with filters.
 *   topic: a lesson id from src/lessons.ts, or 'behavioural' / 'markets'
 *   level: 'core' = expect it in a first-round interview, 'stretch' = later rounds or a senior trader testing you
 *   a:     a model answer: what a good candidate would say, in about 30–60 seconds
 */
export interface InterviewQuestion {
  topic: string;
  level: 'core' | 'stretch';
  q: string;
  a: string;
}

export const extraTopics: Record<string, string> = {
  behavioural: 'Behavioural & fit',
  markets: 'Markets & your views',
};

export const interviewQuestions: InterviewQuestion[] = [
  // ── Basics ──
  {
    topic: 'basics',
    level: 'core',
    q: 'Why does a physical oil company need a hedging desk?',
    a: 'A physical supplier earns a margin of a few dollars per tonne between buying and selling fuel, but the price of the fuel itself can move tens of dollars in a week. When the buy and sell prices are set at different times, or one is fixed and the other floating, a price move can wipe out the margin many times over. The hedging desk uses futures and swaps to offset that price risk, so the company earns its logistics and trading margin instead of gambling on the oil price.',
  },
  {
    topic: 'basics',
    level: 'core',
    q: 'What is the difference between hedging and speculating?',
    a: 'A hedge starts from an existing exposure and reduces it: you already have a physical position, and the paper trade moves the other way. Speculation creates an exposure to profit from a price view. The same swap can be either; what matters is whether it offsets a position you already have. A hedging desk is judged on how well it removes risk, not on whether the hedge made money: a hedge that lost money while the physical deal made the same amount did its job.',
  },
  {
    topic: 'basics',
    level: 'stretch',
    q: 'A hedge lost $2m this quarter. Did the desk do a bad job?',
    a: 'Not necessarily. If the hedge lost $2m, prices moved in favour of the physical position, which should have gained about the same. The question is the combined result: physical plus paper. If the total margin is close to what was locked in when the deals were made, the hedge worked. If the physical gain was much smaller, then something was mismatched: volume, timing, product or a booking error. That is what I would investigate.',
  },
  // ── Products ──
  {
    topic: 'products',
    level: 'core',
    q: 'What changed in the bunker market with IMO 2020?',
    a: 'From January 2020 the global sulphur limit for marine fuel fell from 3.5% to 0.5%. Most ships switched from high sulphur fuel oil (HSFO) to very low sulphur fuel oil (VLSFO) or marine gasoil, and VLSFO became the main grade. Ships with scrubbers can still burn HSFO, so the price gap between the two, the Hi-5, became an important spread. For a supplier it meant new products, new price benchmarks and new hedging instruments.',
  },
  {
    topic: 'products',
    level: 'core',
    q: 'Brent is $70/bbl. Roughly what is that in $/mt?',
    a: 'Brent is about 7.5 barrels per tonne, so roughly 70 × 7.5 = $525/mt. For heavy fuel oil the factor is lower, about 6.35, because it is denser: fewer barrels fit in a tonne. Getting units right matters because fuel oil swaps are in $/mt and crude in $/bbl; mixing them is a classic booking error.',
  },
  {
    topic: 'products',
    level: 'stretch',
    q: 'Why do physical contracts and swaps settle on price assessments rather than on futures?',
    a: 'Most physical fuel products have no futures contract of their own, and the physical trade happens in a specific place for a specific grade. Price reporting agencies such as Platts and Argus publish a daily assessment for each product and hub based on trades, bids and offers. Physical contracts reference those assessments, and swaps settle on the same assessments, so the hedge matches the physical price exactly rather than leaving basis risk to a futures contract on something else.',
  },
  // ── Exposure ──
  {
    topic: 'exposure',
    level: 'core',
    q: 'We sell 5,000 mt to a shipowner at a fixed $540/mt for delivery in March and buy the fuel at the March average. What is our exposure and how do we hedge it?',
    a: 'Our margin is 540 minus the March average. If prices rise, our cost rises while our revenue is fixed, so we are short 5,000 mt of the March average. To hedge, we buy a 5,000 mt March swap: we pay a fixed price and receive the March average. The average we receive pays the average we owe to the supplier, so our margin becomes 540 minus the swap price, locked today.',
  },
  {
    topic: 'exposure',
    level: 'core',
    q: 'What is an exposure ladder?',
    a: 'It is a table of net price exposure per product and per pricing month, adding up every physical deal and every hedge. Floating purchases make you short in their pricing month, floating sales long, and swaps add or remove exposure in their month. The desk looks at it every morning: anything not close to zero, beyond limits, is open price risk to hedge.',
  },
  {
    topic: 'exposure',
    level: 'stretch',
    q: 'A cargo prices on five quotes around the B/L date, expected 30 March. How does that show in the exposure report and how would you hedge it?',
    a: 'Five quotes around 30 March, two before and two after, straddle the month end: some days fall in March, some in April. So the exposure is split, about three-fifths in March and two-fifths in April. I could hedge each part with the matching monthly swap, or with a March balmo and April swap, and expect to adjust once the B/L date is known, because if loading slips the window moves. The residual risk is timing: the swap averages the whole month, the deal only five days.',
  },
  // ── Futures ──
  {
    topic: 'futures',
    level: 'core',
    q: 'What are contango and backwardation?',
    a: 'In contango later months are priced above the prompt month; in backwardation they are below. Contango usually means plenty of supply: the market pays you to store oil, because you can buy now and sell forward at a higher price. Backwardation means the market wants oil now, often when supply is tight. For a physical supplier, the curve shape decides whether holding inventory pays and what it costs to roll hedges.',
  },
  {
    topic: 'futures',
    level: 'core',
    q: 'What is the difference between a future and a swap?',
    a: 'A future is a standardised exchange contract for one delivery or settlement month, with daily margin through a clearing house. A swap is usually OTC (it may also be cleared) and settles in cash on the average of a price assessment over a period. For bunker hedging, swaps are the natural tool because physical deals price on monthly averages of assessments; futures are used for crude and gasoil and for very liquid quick hedges.',
  },
  {
    topic: 'futures',
    level: 'stretch',
    q: 'Your hedge is in the money overall but you face a large margin call. How can that be a problem?',
    a: 'The futures settle in cash every day, while the offsetting gain on the physical deal arrives only when the oil is sold. If prices rise sharply and we are short futures against inventory, we pay variation margin today while the inventory gain is unrealised. That is a liquidity problem, not a value problem, but it can force a firm to close hedges at the worst time: Metallgesellschaft in 1993 is the classic case. So the desk must forecast margin needs and have funding lines.',
  },
  // ── Swaps ──
  {
    topic: 'swaps',
    level: 'core',
    q: 'How do you price a monthly average swap?',
    a: 'The fair fixed price is the market’s expected average for the month, which is the forward price for that month. For a strip of several months it is a weighted average of the monthly forwards, weighted by volume and the discount factor. At that price the swap is worth zero to both sides; any difference from where we trade is our P&L on day one.',
  },
  {
    topic: 'swaps',
    level: 'core',
    q: 'Halfway through March, what is the value and exposure of a March swap we bought at $500?',
    a: 'Half the days have fixed, so the expected average is half the average of the fixed days plus half the current balmo forward. The value is (expected average − 500) × quantity. The exposure, the delta, is only half the quantity, because the fixed days can no longer move. Each day another 1/21 of the volume prices out.',
  },
  {
    topic: 'swaps',
    level: 'stretch',
    q: 'Why might you trade a balmo swap?',
    a: 'A balmo covers only the remaining days of the current month. If a physical deal is agreed mid-month with pricing over the rest of the month, a full-month swap would hedge days that have already fixed, which carry no risk. The balmo matches exactly the days still open. It is also used to fine-tune the hedge as exposure prices out.',
  },
  // ── Hedging ──
  {
    topic: 'hedging',
    level: 'core',
    q: 'What is basis risk? Give an example from bunkers.',
    a: 'Basis risk is the risk that the hedge and the physical price move differently. Example: we buy VLSFO in a smaller port priced off a local assessment, but hedge with a Singapore 0.5% swap because that is the liquid market. If the local price rises relative to Singapore, we lose on the spread even though the flat price is hedged. Basis can also come from timing (different pricing days) or quality (different grade).',
  },
  {
    topic: 'hedging',
    level: 'core',
    q: 'You hedged 5,000 mt but the vessel only took 4,300 mt. What now?',
    a: 'We have 700 mt more hedge than physical, so 700 mt of the swap is now an open position. I would tell the team, update the exposure, and unwind the excess, by selling 700 mt of the same swap (or the nearest lot size), or offset it against other flows in the book if it nets out. Volume risk is normal in bunkers, so it is common to hedge a little less than the contract volume until delivery is confirmed.',
  },
  {
    topic: 'hedging',
    level: 'stretch',
    q: 'There is no liquid swap for our product. How would you hedge it?',
    a: 'Use a proxy: the most correlated liquid instrument, such as the nearest hub swap or Brent plus a crack. I would estimate the minimum-variance hedge ratio, correlation times the ratio of volatilities, from historical daily changes, and check the hedge effectiveness, which is correlation squared. Then monitor the basis, and if a liquid hedge for the spread exists, hedge that too. It is also worth asking whether the physical contract can be priced on a more hedgeable benchmark.',
  },
  // ── Spreads ──
  {
    topic: 'spreads',
    level: 'core',
    q: 'What is the Hi-5 and who cares about it?',
    a: 'The Hi-5 is the price difference between VLSFO (0.5% sulphur) and HSFO (3.5%), usually in $/mt for the same hub. Shipowners with scrubbers care because a wide Hi-5 means big savings from burning HSFO. Suppliers care because it affects which grades they stock and blend, and it can be traded as a spread swap to hedge a position in one grade against the other.',
  },
  {
    topic: 'spreads',
    level: 'stretch',
    q: 'How does a time spread trade move exposure in your book?',
    a: 'Buying the Jan/Feb spread means buying January and selling February. The flat-price exposure nets to zero across the two months, but it moves exposure from February to January. Hedgers use spreads to roll a hedge when physical pricing shifts, for example when a cargo’s loading slips a month: you do not need to touch the flat price, only move the month.',
  },
  // ── Custom ──
  {
    topic: 'custom',
    level: 'core',
    q: 'A shipowner wants a fixed price for 2,000 mt per month next year. How do you build the quote?',
    a: 'Start from the fair swap level for the twelve-month strip on the relevant benchmark. Add the physical premium of delivering in that port over the benchmark, a charge for the customer’s credit risk and any collateral cost, and our margin. When the customer accepts, we buy the strip of swaps to lock our cost. Before quoting I check the volume, the port, the grade and the payment terms, and agree how long the quote is valid, because the swap market moves.',
  },
  {
    topic: 'custom',
    level: 'core',
    q: 'Why is an average price option cheaper than a normal option?',
    a: 'Its payoff depends on the average price over the month, not the price on one day. An average moves less than a single price, because daily ups and downs partly cancel out, so its effective volatility is lower, and lower volatility means a lower option price. That suits customers, whose cost is the average of many purchases anyway.',
  },
  {
    topic: 'custom',
    level: 'stretch',
    q: 'We sold a customer a cap. How do we manage the risk?',
    a: 'We are short a call on the average. The cleanest hedge is to buy the same cap from a bank or the market, keeping a margin. If we keep the risk, we delta-hedge by buying swaps equal to the option’s delta and adjusting as prices move; but then we are still short gamma and vega: we lose if prices swing a lot or volatility rises. That residual risk must be within limits and approved.',
  },
  // ── Risk ──
  {
    topic: 'risk',
    level: 'core',
    q: 'What is VaR and what are its limitations?',
    a: 'Value at Risk is a loss level that should only be exceeded with a small probability over a horizon, for example a 95% one-day VaR of $200k means a loss above $200k on about one day in twenty. It is simple and comparable across books, but it says nothing about how big losses are beyond that level, it relies on past volatility and correlations, which break in a crisis, and it assumes you can exit in the horizon. So it is used alongside expected shortfall, stress tests and position limits.',
  },
  {
    topic: 'risk',
    level: 'core',
    q: 'Today’s P&L is $150k but the explain only accounts for $40k. What do you do?',
    a: 'An unexplained $110k is a red flag. I would check for new trades booked today, trades booked at the wrong price, quantity or month, a missing or duplicated trade, wrong units ($/bbl versus $/mt), and stale or wrong market prices for one product or month. I would reconcile the trade list against broker and exchange recaps first, because a booking error also means the exposure report is wrong.',
  },
  // ── Desk ──
  {
    topic: 'desk',
    level: 'core',
    q: 'What checks would you do before booking a hedge?',
    a: 'That the product, month, side, quantity and price match what was agreed and the exposure we want to hedge; that the quantity is in the right unit and a whole number of lots; that the price is near the market for that month, which catches $/bbl versus $/mt mistakes and fat fingers; and that the counterparty and trade date are right. After booking, I check the exposure report shows the expected change and reconcile against the broker recap and the clearer statement.',
  },
  {
    topic: 'desk',
    level: 'core',
    q: 'What market information would you follow each day for this job?',
    a: 'Crude: Brent and the news that moves it, such as OPEC+ decisions, inventories and geopolitics. Products: gasoil and fuel oil cracks, the Hi-5, time spreads and the East–West spread. Bunker-specific: hub sales and inventory data, such as Singapore bunker sales and ARA and Fujairah stocks, refinery outages, and shipping events like rerouting that change where ships fuel. And our own book: what priced yesterday and what is coming up.',
  },
  // ── Career ──
  {
    topic: 'career',
    level: 'core',
    q: 'Why do you want to work on a hedging desk in a physical oil company rather than in a bank?',
    a: 'Because here the derivatives are connected to something real: ships, cargoes and contracts. I want to learn how physical exposure is created and how it is turned into a hedge, which a bank only sees from one side. A small team close to the business also means visible responsibility early. My economics and finance background gives me the tools; this role lets me apply them to an actual commercial problem every day.',
  },
  {
    topic: 'career',
    level: 'core',
    q: 'Walk me through how you would hedge a fixed-price sale.',
    a: 'First establish the exposure: a fixed-price sale makes us short the price we will buy at, in the month we buy. Check the details: product, benchmark, pricing period, quantity and delivery. Then buy swaps on that benchmark and month for the quantity, in whole lots, ideally at the time we agree the sale so the margin is locked. Book it, check the exposure report shows that month flat, and monitor volume and timing until the deal is delivered.',
  },
  // ── Behavioural ──
  {
    topic: 'behavioural',
    level: 'core',
    q: 'Tell us about a time you found an error in your own work.',
    a: 'Use STAR: the situation, the task, what you did and the result. Choose a real example where you found the error yourself, reported it quickly, fixed it and changed your process to stop it happening again, such as adding a check in a spreadsheet. On a hedging desk, owning and escalating mistakes fast matters more than never making one.',
  },
  {
    topic: 'behavioural',
    level: 'core',
    q: 'The physical trader wants a hedge done immediately but the details are unclear. What do you do?',
    a: 'I would quickly confirm the essentials (product, benchmark, month, quantity, side) because a wrong hedge creates risk instead of removing it. If time is critical and the main exposure is clear, I can hedge the part I am sure of and complete the rest once confirmed, and tell my senior. I would also write down what was agreed so the deal team and I have the same record.',
  },
  {
    topic: 'behavioural',
    level: 'stretch',
    q: 'How would you explain a hedge loss to a commercial colleague who is upset?',
    a: 'I would show the full picture: the physical deal gained roughly what the hedge lost, so the margin we agreed at the start is intact. I would use their numbers: what they sold at and what they would have earned with and without the hedge if prices had gone the other way. The point of the hedge is certainty about the margin, not beating the market.',
  },
  // ── Markets ──
  {
    topic: 'markets',
    level: 'core',
    q: 'What is happening in the oil market right now, and how would it affect a bunker supplier?',
    a: 'Prepare this fresh before the interview from the week’s news. Structure: 1) the crude price level and recent direction, with one or two reasons (OPEC+ policy, demand, inventories, geopolitics); 2) the curve shape, backwardation or contango, and what that means for storage; 3) the product side: fuel oil cracks, the Hi-5, and any shipping disruptions changing bunker demand by hub; 4) what it means for a supplier: hedging costs, inventory value, customer appetite for fixed prices.',
  },
  {
    topic: 'markets',
    level: 'stretch',
    q: 'If shipping is rerouted away from a major canal, what happens to bunker demand and prices?',
    a: 'Longer voyages burn more fuel in total and move where ships refuel: hubs on the new route gain demand and others lose it. That can widen regional premiums and spreads between hubs, strain local supply and change time spreads. For a supplier it shifts volumes between ports, and for the hedging desk it changes the mix of benchmarks and the basis risk in the book.',
  },
];
