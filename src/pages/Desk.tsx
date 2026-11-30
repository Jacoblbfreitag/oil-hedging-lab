import { useState } from 'react';
import { InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, CodeRef } from '../components/Lesson';
import { forward, MONTHS, products, productById, type ProductId } from '../data/market';
import { makeUniform } from '../models/math/rng';
import { reconcile, validateSwapTicket, type RecapLine, type SwapTicket } from '../models/tickets';

const TODAY = '2026-12-01';
const swapProducts = products.filter((p) => p.unit === '$/mt');

interface Request {
  from: string;
  text: string;
  product: ProductId;
  month: number;
  qty: number;
  side: 'buy' | 'sell';
}

function makeRequest(seed: number): Request {
  const u = makeUniform(seed * 7919 + 13);
  const p = swapProducts[Math.floor(u() * swapProducts.length)];
  const month = 1 + Math.floor(u() * 4);
  const qty = (1 + Math.floor(u() * 8)) * 1000;
  const kinds = [
    { from: 'Physical trading', text: `We just sold ${qty.toLocaleString('en-US')} mt of ${p.short} to a shipowner at a fixed price for ${MONTHS[month]} delivery. We buy the product at the ${MONTHS[month]} average. Please hedge.`, side: 'buy' as const },
    { from: 'Sourcing', text: `We bought a ${qty.toLocaleString('en-US')} mt ${p.short} cargo at a fixed price. It will be sold to ships at the ${MONTHS[month]} average. Lock the value.`, side: 'sell' as const },
    { from: 'OneBook', text: `Consolidated report shows ${p.short} ${MONTHS[month]} at −${qty.toLocaleString('en-US')} mt unhedged after yesterday's deals. Flatten it.`, side: 'buy' as const },
    { from: 'Operations', text: `Barge stock of ${qty.toLocaleString('en-US')} mt ${p.short} (bought fixed) will be sold over ${MONTHS[month]} at the monthly average. Not yet hedged.`, side: 'sell' as const },
  ];
  const k = kinds[Math.floor(u() * kinds.length)];
  return { from: k.from, text: k.text, product: p.id, month, qty, side: k.side };
}

function RequestDesk() {
  const [seed, setSeed] = useState(1);
  const req = makeRequest(seed);
  const blank = { side: 'buy' as 'buy' | 'sell', product: 'sg05' as ProductId, month: 1, qty: 0, price: 0, counterparty: '', tradeDate: TODAY };
  const [t, setT] = useState(blank);
  const [checked, setChecked] = useState(false);
  const market = forward(productById(t.product), t.month);
  const ticket: SwapTicket = { ...t, request: { side: req.side, month: req.month, qty: req.qty, product: req.product } };
  const issues = validateSwapTicket(ticket, market, TODAY);
  const next = () => {
    setSeed((s) => s + 1);
    setT(blank);
    setChecked(false);
  };
  return (
    <div className="drill">
      <div className="iv-meta"><span className="iv-topic">Request from {req.from}</span></div>
      <p className="iv-q">{req.text}</p>
      <div className="form-grid">
        <label>Side<select value={t.side} onChange={(e) => setT({ ...t, side: e.target.value as 'buy' | 'sell' })}><option value="buy">Buy (pay fixed)</option><option value="sell">Sell (receive fixed)</option></select></label>
        <label>Product<select value={t.product} onChange={(e) => setT({ ...t, product: e.target.value as ProductId })}>{swapProducts.map((p) => <option key={p.id} value={p.id}>{p.short}</option>)}</select></label>
        <label>Month<select value={t.month} onChange={(e) => setT({ ...t, month: Number(e.target.value) })}>{MONTHS.slice(0, 6).map((m, i) => <option key={m} value={i}>{m}</option>)}</select></label>
        <label>Quantity (mt)<input type="number" value={t.qty || ''} onChange={(e) => setT({ ...t, qty: Number(e.target.value) })} /></label>
        <label>Price ($/mt)<input type="number" value={t.price || ''} onChange={(e) => setT({ ...t, price: Number(e.target.value) })} placeholder={`market ≈ ${market.toFixed(1)}`} /></label>
        <label>Counterparty<input value={t.counterparty} onChange={(e) => setT({ ...t, counterparty: e.target.value })} placeholder="e.g. ICE / bank name" /></label>
        <label>Trade date<input type="date" value={t.tradeDate} onChange={(e) => setT({ ...t, tradeDate: e.target.value })} /></label>
      </div>
      <div className="drill-head">
        <button type="button" className="button" onClick={() => setChecked(true)}>Check my ticket</button>
        <button type="button" className="link-button" onClick={next}>Next request</button>
      </div>
      {checked && (
        <div className={`drill-feedback ${issues.length === 0 ? 'ok' : 'bad'}`}>
          {issues.length === 0 ? (
            <strong>Clean ticket. After booking, check the exposure report shows {productById(req.product).short} {MONTHS[req.month]} flat.</strong>
          ) : (
            <ul style={{ margin: 0 }}>{issues.map((i, k) => <li key={k}><strong>{i.field}:</strong> {i.problem}</li>)}</ul>
          )}
        </div>
      )}
      <p className="muted">Today is {TODAY} (the {MONTHS[0]} pricing month). Market prices are this course’s illustrative curve.</p>
    </div>
  );
}

const internal: RecapLine[] = [
  { ref: 'T101', product: 'sg05', month: 1, side: 'buy', qty: 3000, price: 516.5 },
  { ref: 'T102', product: 'sg380', month: 2, side: 'sell', qty: 2000, price: 414 },
  { ref: 'T103', product: 'rdm05', month: 1, side: 'buy', qty: 5000, price: 477 },
  { ref: 'T104', product: 'sg05', month: 3, side: 'sell', qty: 1000, price: 509.5 },
  { ref: 'T105', product: 'gasoil', month: 2, side: 'buy', qty: 1500, price: 672 },
];
const recap: RecapLine[] = [
  { ref: 'T101', product: 'sg05', month: 1, side: 'buy', qty: 3000, price: 516.5 },
  { ref: 'T102', product: 'sg380', month: 2, side: 'sell', qty: 2000, price: 41.4 },
  { ref: 'T103', product: 'rdm05', month: 2, side: 'buy', qty: 5000, price: 477 },
  { ref: 'T104', product: 'sg05', month: 3, side: 'buy', qty: 1000, price: 509.5 },
  { ref: 'T106', product: 'rdm35', month: 1, side: 'sell', qty: 2000, price: 397.5 },
];

function Recon() {
  const [show, setShow] = useState(false);
  const breaks = reconcile(internal, recap);
  const row = (r: RecapLine) => (
    <tr key={r.ref}><td>{r.ref}</td><td>{productById(r.product).short}</td><td>{MONTHS[r.month]}</td><td>{r.side}</td><td>{r.qty.toLocaleString('en-US')}</td><td>{r.price}</td></tr>
  );
  const head = <thead><tr><th>Ref</th><th>Product</th><th>Month</th><th>Side</th><th>Qty</th><th>Price</th></tr></thead>;
  return (
    <>
      <div className="book">
        <div><h3>Our system</h3><div className="table-wrap"><table className="data">{head}<tbody>{internal.map(row)}</tbody></table></div></div>
        <div><h3>Broker / clearer recap</h3><div className="table-wrap"><table className="data">{head}<tbody>{recap.map(row)}</tbody></table></div></div>
      </div>
      <p>Find the breaks yourself first. How many are there, and which side is right in each case?</p>
      <button type="button" className="button" onClick={() => setShow((s) => !s)}>{show ? 'Hide' : 'Show'} the breaks</button>
      {show && (
        <div className="log" style={{ marginTop: 10 }}>
          {breaks.map((b, i) => <div key={i}><strong>{b.ref}</strong>: {b.issue}</div>)}
          <div>T102’s recap price 41.4 is a decimal slip (or a $/bbl-style error) on their side: confirm with the broker. T103 and T104 need the deal tickets and the recorded chat or call. T105 is missing from the recap (did the broker miss it, or was it never done?) and T106 is missing from our system (a trade nobody booked is unhedged risk nobody sees): check both before adding or deleting anything.</div>
        </div>
      )}
    </>
  );
}

export default function Desk() {
  return (
    <article>
      <LessonHeader id="desk" />

      <Section title="1. Booking is risk management">
        <InPlainWords>
          <p>
            The exposure report, P&amp;L and margin calls are only as good as the trades in the system. If a hedge is booked as a sell instead
            of a buy, the report shows you flat while you are actually twice as exposed. That is why the ad lists “recording and validating
            trades and maintaining accurate exposure data” as a core task: <Term name="Trade capture">trade capture</Term> is risk
            management.
          </p>
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Classic error</th><th className="wrap">How to catch it</th></tr></thead>
            <tbody>
              <tr><td>Wrong side</td><td className="wrap">Say the exposure before the trade: “we are short Feb, so we BUY Feb”. After booking, the ladder must move toward zero.</td></tr>
              <tr><td>Lots vs tonnes</td><td className="wrap">5 lots of 1,000 mt is 5,000 mt. Quantity must be a whole number of lots.</td></tr>
              <tr><td>$/bbl vs $/mt</td><td className="wrap">Price must be near the market in the product’s unit. 80 for a fuel oil swap is $/bbl.</td></tr>
              <tr><td>Wrong month or product</td><td className="wrap">Compare against the request and the exposure; Sing 0.5% ≠ Sing 380.</td></tr>
              <tr><td><Term name="Fat finger">Fat finger</Term></td><td className="wrap">Price more than a few % from the market is almost always a typo.</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="2. Answer a request">
        <p>
          Requests arrive from traders, Sourcing, Operations and OneBook in short sentences. Read each one, decide the exposure (long or short,
          which month), then fill in the ticket. The checker uses the rules in <code>tickets.ts</code>. The physical deal’s own fixed price is
          not the swap price: hedge at the market.
        </p>
        <RequestDesk />
        <CodeRef file="src/models/tickets.ts" />
      </Section>

      <Section title="3. Reconcile">
        <p>
          At the end of the day you match your trades with each broker’s <Term name="Recap">recap</Term> and the clearing statement. Every
          difference is a break: you find out which side is wrong, fix it, and record why. This is{' '}
          <Term name="Reconciliation">reconciliation</Term>.
        </p>
        <Recon />
        <Note title="Never just “fix” a break">
          Check the source first: the recorded chat or call, the confirmation, the exchange record. Changing your booking to match the broker
          when the broker is wrong creates a second error.
        </Note>
      </Section>

      <Section title="4. Following the market">
        <p>The ad asks you to monitor oil and derivatives markets and tell people what matters. A starting list:</p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>What</th><th className="wrap">Why it matters for a bunker book</th></tr></thead>
            <tbody>
              <tr><td>Brent and its curve</td><td className="wrap">Drives flat price for everything; curve shape sets storage economics.</td></tr>
              <tr><td>OPEC+ decisions</td><td className="wrap">Supply policy; heavy, sour crude cuts affect fuel oil supply in particular.</td></tr>
              <tr><td>Weekly inventory data (e.g. US EIA, ARA, Singapore, Fujairah)</td><td className="wrap">Shows whether markets are tightening or loosening; regional stocks drive regional spreads.</td></tr>
              <tr><td>Bunker sales at the big hubs</td><td className="wrap">Demand for each grade; shifts between VLSFO, HSFO and alternatives.</td></tr>
              <tr><td>Refinery outages and run cuts</td><td className="wrap">Less residue or distillate output moves cracks.</td></tr>
              <tr><td>Shipping routes, freight and sanctions</td><td className="wrap">Rerouting moves where ships bunker and changes East–West and port premiums.</td></tr>
              <tr><td>Regulation (IMO, EU ETS for shipping, FuelEU)</td><td className="wrap">Changes fuel choice and costs over years; creates new products.</td></tr>
            </tbody>
          </table>
        </div>
        <OnTheJob>
          A useful habit from day one: a five-line morning note. Levels (Brent, gasoil, Sing 0.5%, Hi-5, front spread), one line on why they
          moved, one line on what it means for the book (“Feb exposure prices out from Monday; B/L for cargo X now expected 3 Feb”).
        </OnTheJob>
        <Note title="Excel">
          The ad mentions Excel. The functions a hedging desk uses daily: SUMIFS (exposure by product and month), XLOOKUP (prices by date), pivot
          tables (positions by counterparty), AVERAGEIFS (monthly averages from daily assessments), EOMONTH and WORKDAY (pricing days), and
          conditional formatting to flag limit breaches. Rebuild the exposure ladder from Module 2 in a spreadsheet as practice.
        </Note>
      </Section>

      <Takeaways
        items={[
          'A wrong booking makes every report wrong: check side, unit, lots, month, product and price on every ticket.',
          'Say the exposure first, then the hedge: “short Feb → buy Feb”.',
          'Reconcile against recaps and clearer statements daily; check sources before fixing a break.',
          'Follow crude, cracks, spreads, inventories, hub sales, refinery and shipping news, and say what each means for the book.',
        ]}
      />
      <InterviewCorner id="desk" />
      <Quiz
        questions={[
          { q: 'A Sing 380 swap is booked at 66.1. Most likely…', options: ['a great trade', 'a $/bbl price in a $/mt field', 'a balmo'], answer: 1, why: '420 ÷ 6.35 ≈ 66.1: the price was entered in $/bbl.' },
          { q: 'The recap differs from your booking. First step?', options: ['change your booking to match', 'check the recorded call/chat and confirmation', 'ignore it if small'], answer: 1, why: 'Find which side is right from the source before changing anything.' },
          { q: 'Sourcing bought a fixed-price cargo that will be sold at the March average. Hedge?', options: ['Buy March', 'Sell March', 'No hedge needed'], answer: 1, why: 'Revenue floats with March: long March. Sell March swaps.' },
        ]}
      />
      <LessonFooter id="desk" />
    </article>
  );
}
