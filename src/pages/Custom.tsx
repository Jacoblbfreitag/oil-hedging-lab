import { useState } from 'react';
import { Chart, linspace, line } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { mt, Playground, px, Slider, Stats, usd } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { curve, MONTHS, productById } from '../data/market';
import { black76 } from '../models/black76';
import { apo, customerCost, fixedOffer, zeroCostFloor } from '../models/custom';
import { stripFairPrice } from '../models/swaps';

function OfferBuilder() {
  const [months, setMonths] = useState(6);
  const [qty, setQty] = useState(2000);
  const [premium, setPremium] = useState(12);
  const [credit, setCredit] = useState(3);
  const [margin, setMargin] = useState(5);
  const p = productById('sg05');
  const c = curve(p);
  const legs = Array.from({ length: months }, (_, i) => ({ t: (i + 2) / 12, forward: c[i + 1], qty }));
  const swap = stripFairPrice(legs, 0.045);
  const offer = fixedOffer({ swapLevel: swap, physicalPremium: premium, creditCost: credit, margin });
  return (
    <Playground
      controls={
        <>
          <Slider label="Months (from Jan)" value={months} min={1} max={11} step={1} onChange={setMonths} />
          <Slider label="Tonnes per month" value={qty} min={500} max={10000} step={500} onChange={setQty} format={(v) => `${v.toLocaleString('en-US')} mt`} />
          <Slider label="Delivered premium over index" value={premium} min={0} max={40} step={1} onChange={setPremium} format={(v) => `$${v}/mt`} />
          <Slider label="Credit & collateral cost" value={credit} min={0} max={15} step={0.5} onChange={setCredit} format={(v) => `$${v}/mt`} />
          <Slider label="Desk margin" value={margin} min={0} max={20} step={0.5} onChange={setMargin} format={(v) => `$${v}/mt`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Swap strip level', value: `$${px(swap)}/mt` },
          { label: 'Fixed price to quote', value: `$${px(offer)}/mt` },
          { label: 'Hedge on acceptance', value: `BUY ${mt(qty * months, false)}`, hint: `${qty.toLocaleString('en-US')} mt in each of ${MONTHS[1]}–${MONTHS[months]}` },
          { label: 'Expected desk margin', value: usd(margin * qty * months) },
        ]}
      />
      <div className="weight-bar">
        <span style={{ width: `${(swap / offer) * 100}%`, background: '#1f6fb4' }} />
        <span style={{ width: `${(premium / offer) * 100}%`, background: '#e08a1e' }} />
        <span style={{ width: `${(credit / offer) * 100}%`, background: '#7a5bbf' }} />
        <span style={{ width: `${(margin / offer) * 100}%`, background: '#2a9d6f' }} />
      </div>
      <div className="legend-row">
        <span><i style={{ background: '#1f6fb4' }} />Swap level</span>
        <span><i style={{ background: '#e08a1e' }} />Delivered premium</span>
        <span><i style={{ background: '#7a5bbf' }} />Credit</span>
        <span><i style={{ background: '#2a9d6f' }} />Margin</span>
      </div>
    </Playground>
  );
}

function OptionLab() {
  const [vol, setVol] = useState(0.35);
  const [capK, setCapK] = useState(560);
  const F = 513;
  const base = { forward: F, strike: capK, vol, start: 2 / 12, end: 3 / 12, r: 0.045 };
  const capPx = apo('call', base);
  const vanilla = black76('call', F, capK, base.end, vol, Math.exp(-base.r * base.end));
  const floorK = zeroCostFloor(base, capK);
  const As = linspace(380, 680, 61);
  return (
    <Playground
      controls={
        <>
          <Slider label="Cap strike" value={capK} min={F} max={650} step={5} onChange={setCapK} format={(v) => `$${v}/mt`} />
          <Slider label="Volatility" value={vol} min={0.15} max={0.7} step={0.01} onChange={setVol} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="muted">One month ({MONTHS[2]}), forward ${F}/mt, averaging over the month, 2–3 months away.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Average-price cap', value: `$${px(capPx)}/mt` },
          { label: 'Vanilla call, same strike', value: `$${px(vanilla)}/mt`, hint: `APO is ${Math.round((1 - capPx / vanilla) * 100)}% cheaper` },
          { label: 'Zero-cost collar floor', value: `$${px(floorK)}/mt` },
        ]}
      />
      <Chart
        data={[
          line(As, As.map((A) => customerCost('floating', A, {})), 'Floating'),
          line(As, As.map(() => F + 10), 'Fixed at $' + (F + 10)),
          line(As, As.map((A) => customerCost('cap', A, { cap: capK, premium: capPx })), 'Cap (incl. premium)'),
          line(As, As.map((A) => customerCost('collar', A, { cap: capK, floor: floorK })), 'Zero-cost collar'),
        ]}
        x="Month’s average price A ($/mt)"
        y="Customer’s cost ($/mt)"
        height={320}
      />
    </Playground>
  );
}

export default function Custom() {
  return (
    <article>
      <LessonHeader id="custom" />

      <Section title="1. What customers ask for">
        <InPlainWords>
          <p>
            A shipowner who signs a one-year charter at a fixed freight rate wants fuel costs to be fixed too. A supplier with a hedging desk
            can offer that: a <Term name="Fixed-price contract">fixed price</Term>, a <Term name="Cap">cap</Term> (pay the market, but never
            more than X), or a <Term name="Collar">collar</Term> (stay between X and Y). These are the “customised financial products” in
            the job ad. The customer buys certainty; the desk earns a margin and lays the risk off in the swap and option market.
          </p>
        </InPlainWords>
      </Section>

      <Section title="2. Building a fixed-price quote">
        <TexBlock>{String.raw`\text{offer} = K^*_{\text{strip}} + \text{delivered premium} + \text{credit cost} + \text{margin}`}</TexBlock>
        <Symbols
          items={[
            [String.raw`K^*_{\text{strip}}`, 'fair swap price for the months and volumes (Module 4)'],
            ['\\text{delivered premium}', 'what delivering in that port costs over the benchmark index: barging, local supply'],
            ['\\text{credit cost}', 'the risk the customer cannot pay, plus the cost of any collateral the desk posts on its hedges'],
            ['\\text{margin}', 'what the desk earns'],
          ]}
        />
        <OfferBuilder />
        <Example>
          <p>
            Six months of 2,000 mt of Sing 0.5%: strip ≈ $508, premium $12, credit $3, margin $5 → quote ≈ $528/mt. If accepted, buy 2,000
            mt of swaps in each month: now the desk pays the average to its suppliers and receives the average on the swaps; its cost is the
            strip, and the $5 margin is locked.
          </p>
        </Example>
        <TryThis
          items={[
            'Stretch the contract to 11 months. In backwardation the strip level falls: later months are cheaper.',
            'Credit matters: a weak customer on a long fixed price can owe you a lot if prices fall (they would rather walk away). Raise the credit charge accordingly.',
          ]}
        />
        <Note title="Quote validity">
          A fixed price is good only as long as the swap market does not move. Quotes are given “firm for 15 minutes” or “subject to market”.
          When the customer says yes, you hedge at once: every minute between acceptance and hedge is unhedged risk.
        </Note>
      </Section>

      <Section title="3. Caps and collars are average-price options">
        <p>
          A cap on the monthly average is a call option on the average: an <Term name="Average price option">average price option (APO)</Term>.
          Averaging over 21 days makes the payoff less <Term name="Volatility">volatile</Term> than a price on one day, so the option is
          cheaper. With a <Term name="Floor">floor</Term> sold back to the desk, the customer can pay nothing up front: a zero-cost collar.
        </p>
        <TexBlock>{String.raw`\text{cap payoff} = Q\cdot\max(A - K_{\text{cap}}, 0), \qquad \text{floor payoff} = Q\cdot\max(K_{\text{floor}} - A, 0)`}</TexBlock>
        <OptionLab />
        <TryThis
          items={[
            'Raise volatility: the cap gets dearer and the zero-cost floor moves up (the customer must give up more downside).',
            'Move the cap strike up: the cap gets cheaper and the zero-cost floor moves down.',
            'Compare the APO and vanilla prices: averaging cuts the price substantially.',
          ]}
        />
        <CodeRef file="src/models/custom.ts">APOs are priced with Turnbull–Wakeman/Levy moment matching in <code>src/models/asian.ts</code>.</CodeRef>
      </Section>

      <Section title="4. How the desk hedges what it sells">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Sold to customer</th><th className="wrap">Desk’s exposure</th><th className="wrap">Hedge</th></tr></thead>
            <tbody>
              <tr><td>Fixed price</td><td className="wrap">Short the monthly averages</td><td className="wrap">Buy the swap strip</td></tr>
              <tr><td>Cap</td><td className="wrap">Short a call on the average</td><td className="wrap">Buy the same cap from a bank (back-to-back), or delta-hedge with swaps</td></tr>
              <tr><td>Collar</td><td className="wrap">Short a call, long a put</td><td className="wrap">Back-to-back with a bank, or delta-hedge; the delta is between the two strikes</td></tr>
            </tbody>
          </table>
        </div>
        <OnTheJob>
          As a junior you will most often price these back-to-back: get the bank’s price for the option, add the desk’s spread, quote the
          customer, and book both legs correctly. Understanding why the APO price moves with vol, strike and time lets you sanity-check the
          bank’s quote.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Fixed-price offer = swap strip + delivered premium + credit cost + margin; hedge by buying the strip on acceptance.',
          'Caps and floors on monthly averages are Asian options: cheaper than vanilla because averaging lowers volatility.',
          'A zero-cost collar trades away the customer’s downside to pay for the cap.',
          'The desk lays off what it sells: back-to-back with a bank, or delta-hedge with swaps.',
        ]}
      />
      <InterviewCorner id="custom" />
      <Quiz
        questions={[
          { q: 'A customer accepts a 12-month fixed price. The desk should…', options: ['sell a swap strip', 'buy a swap strip', 'wait to see where prices go'], answer: 1, why: 'The desk is short the averages; a bought strip offsets it.' },
          { q: 'Higher volatility makes a cap…', options: ['cheaper', 'dearer', 'unchanged'], answer: 1, why: 'More chance of large rises above the strike.' },
          { q: 'Why is an APO cheaper than a vanilla option?', options: ['it has a lower strike', 'the average moves less than a single price', 'it settles in cash'], answer: 1, why: 'Averaging reduces effective volatility.' },
        ]}
      />
      <LessonFooter id="custom" />
    </article>
  );
}
