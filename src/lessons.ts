/** The course outline. Add a lesson here and it appears in the sidebar and overview. */
export interface LessonInfo {
  id: string;
  number: number;
  path: string;
  title: string;
  summary: string;
  goals: string[];
}

export const lessons: LessonInfo[] = [
  {
    id: 'basics',
    number: 0,
    path: '/basics',
    title: 'Start here: physical oil & the hedging desk',
    summary: 'How a physical bunker business makes money, where its price risk comes from, and what a hedging desk does about it all day.',
    goals: [
      'Explain how a physical supplier earns a margin and why the oil price threatens it',
      'Say what “hedging” means with a one-line example',
      'Name the teams a hedging desk works with and what each one sends you',
      'Walk through a junior hedger’s day',
    ],
  },
  {
    id: 'products',
    number: 1,
    path: '/products',
    title: 'Oil products, benchmarks & units',
    summary: 'Crude vs fuel oil vs gasoil, HSFO and VLSFO after IMO 2020, the hubs, price assessments, and barrels vs tonnes.',
    goals: [
      'Name the main marine fuels and the crude and product benchmarks behind them',
      'Explain what IMO 2020 changed and what the “Hi-5” spread is',
      'Explain what a price assessment is and why physical deals reference one',
      'Convert between $/bbl and $/mt in your head',
    ],
  },
  {
    id: 'exposure',
    number: 2,
    path: '/exposure',
    title: 'From physical deals to price exposure',
    summary: 'Pricing formulas (fixed, monthly average, quotes around the B/L), the exposure ladder, and how exposure “prices out” day by day.',
    goals: [
      'Read a physical contract’s pricing clause and say when its price is set',
      'Decide whether a deal makes you long or short, and in which month',
      'Build an exposure ladder from a list of deals',
      'Explain why exposure shrinks as pricing days pass',
    ],
  },
  {
    id: 'futures',
    number: 3,
    path: '/futures',
    title: 'Futures, forward curves & margin',
    summary: 'Exchange-traded futures, the forward curve, contango and backwardation, storage economics, and daily margin calls.',
    goals: [
      'Explain the difference between a future, a forward and a swap',
      'Read a forward curve and explain contango and backwardation',
      'Compute whether storing oil pays in a given curve',
      'Compute variation margin and explain why it creates cash-flow risk',
    ],
  },
  {
    id: 'swaps',
    number: 4,
    path: '/swaps',
    title: 'Swaps: the hedging workhorse',
    summary: 'Monthly average swaps on price assessments: payoff, fair price from the curve, mark-to-market, partly-priced months and balmo.',
    goals: [
      'Write down a swap’s payoff for the buyer and the seller',
      'Price a swap and a strip of swaps from the forward curve',
      'Mark a swap to market part-way through its pricing month',
      'Explain why a swap’s exposure falls each day of its month',
    ],
  },
  {
    id: 'hedging',
    number: 5,
    path: '/hedging',
    title: 'Building the hedge: timing, basis & volume',
    summary: 'Physical plus paper equals a locked margin when everything matches. What is left when the month, the product or the volume does not.',
    goals: [
      'Show that a matched swap locks the margin whatever the price does',
      'Name and measure timing, basis and volume risk',
      'Compute a minimum-variance hedge ratio for a proxy hedge',
      'Choose a hedge for a pricing window that straddles two months',
    ],
  },
  {
    id: 'spreads',
    number: 6,
    path: '/spreads',
    title: 'Spreads: time, quality, location & cracks',
    summary: 'The spreads a fuel desk trades: month spreads, the Hi-5 (VLSFO vs HSFO), East–West, and fuel oil and gasoil cracks.',
    goals: [
      'Price and trade a time spread and explain its link to storage',
      'Explain the Hi-5 and why scrubber owners care',
      'Explain the East–West spread and arbitrage between hubs',
      'Compute a crack spread with the right units',
    ],
  },
  {
    id: 'custom',
    number: 7,
    path: '/custom',
    title: 'Customised products: fixed prices, caps & collars',
    summary: 'Quoting fixed-price bunker contracts, average-price caps and zero-cost collars to customers, and how the desk hedges them.',
    goals: [
      'Build a fixed-price offer from the swap level and its add-ons',
      'Explain why an average-price option is cheaper than a vanilla option',
      'Price a cap and find the zero-cost collar floor',
      'Explain how the desk hedges what it sells to customers',
    ],
  },
  {
    id: 'risk',
    number: 8,
    path: '/risk',
    title: 'Running the hedge book: exposure, P&L & VaR',
    summary: 'The daily exposure report, limits, P&L explain, value at risk and stress tests for a hedging book.',
    goals: [
      'Read a daily exposure report by product and month',
      'Check positions against limits and explain what a breach means',
      'Explain a day’s P&L from positions and price moves',
      'Compute and interpret VaR and a stress test',
    ],
  },
  {
    id: 'desk',
    number: 9,
    path: '/desk',
    title: 'Trade capture, controls & market monitoring',
    summary: 'Booking and validating trades, reconciling against recaps, answering pricing requests, and following the oil market.',
    goals: [
      'Fill in a swap ticket and catch the classic booking errors',
      'Reconcile your trades against a broker or exchange recap',
      'Answer a pricing request from the physical side step by step',
      'Name the data and events that move bunker prices',
    ],
  },
  {
    id: 'career',
    number: 10,
    path: '/career',
    title: 'Getting the job',
    summary: 'The job ad decoded, the interview, an oil-desk numeracy drill, the full question bank and a preparation plan.',
    goals: [
      'Explain the junior hedging role and why you fit it',
      'Do desk arithmetic fast and accurately',
      'Answer the technical, market and behavioural questions you will be asked',
      'Build a preparation plan for the weeks before the interview',
    ],
  },
];
