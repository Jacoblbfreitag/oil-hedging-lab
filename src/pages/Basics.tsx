import { useState } from 'react';
import { Chart, line } from '../components/Chart';
import { Playground, Slider, Stats, usd } from '../components/Controls';
import { Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';

/** Margin on one deal, unhedged vs hedged, as the price at purchase moves. */
function MarginDemo() {
  const [qty, setQty] = useState(5000);
  const [margin, setMargin] = useState(8);
  const [move, setMove] = useState(30);
  const sale = 540;
  const expectedCost = sale - margin;
  const moves = Array.from({ length: 41 }, (_, i) => -100 + i * 5);
  const unhedged = moves.map((m) => qty * (sale - (expectedCost + m)));
  const hedged = moves.map(() => qty * margin);
  return (
    <Playground
      controls={
        <>
          <Slider label="Quantity sold" value={qty} min={1000} max={20000} step={500} onChange={setQty} format={(v) => `${v.toLocaleString('en-US')} mt`} />
          <Slider label="Expected margin" value={margin} min={2} max={25} step={1} onChange={setMargin} format={(v) => `$${v}/mt`} />
          <Slider label="Price move before we buy" value={move} min={-100} max={100} step={5} onChange={setMove} format={(v) => `${v > 0 ? '+' : ''}$${v}/mt`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Margin planned', value: usd(qty * margin) },
          { label: 'Unhedged result', value: usd(qty * (margin - move)), hint: move > margin ? 'the margin is gone' : undefined },
          { label: 'Hedged result', value: usd(qty * margin), hint: 'swap gain/loss offsets the move' },
        ]}
      />
      <Chart
        data={[line(moves, unhedged, 'Unhedged'), line(moves, hedged, 'Hedged with a swap', { line: { dash: 'dash' } }), { x: [move], y: [qty * (margin - move)], type: 'scatter', mode: 'markers', name: 'Your move', marker: { size: 11 } }]}
        x="Change in the fuel price before we buy ($/mt)"
        y="Profit on the deal ($)"
      />
    </Playground>
  );
}

export default function Basics() {
  return (
    <article>
      <LessonHeader id="basics" />

      <Section title="1. The physical business in one picture">
        <InPlainWords>
          <p>
            A <Term name="Bunkers">bunker</Term> supplier buys fuel from refineries and traders, stores it in tanks or on barges, and
            sells it to ships in port. It is a shop: it earns a small margin per tonne, a few dollars on a product that costs several
            hundred. The trouble is that the price of the goods on the shelf moves every day, often by more than the margin.
          </p>
          <p>
            If you agree today to sell to a ship at a <Term name="Fixed price">fixed price</Term>, but you only buy the fuel next month at
            whatever the market price is then, you are betting that the price will not rise. A $30/mt rise turns an $8/mt margin into a
            $22/mt loss. The <strong>hedging desk</strong> exists to remove that bet, so the company earns what it is good at: logistics,
            customer service and trading flows, not guessing the oil price.
          </p>
        </InPlainWords>
        <MarginDemo />
        <TryThis
          items={[
            'Set the price move to +$30. The unhedged deal loses money even though the trader did everything right commercially.',
            'Move the price from −$100 to +$100. The hedged result does not change: that flat line is the whole point of the job.',
            'Notice the hedge also gives away the gain when prices fall. Hedging buys certainty, not profit.',
          ]}
        />
      </Section>

      <Section title="2. What a hedge is">
        <p>
          A <Term name="Hedge">hedge</Term> is a second trade that moves opposite to the first. Here the first trade is physical: we are
          short fuel (we promised it at a fixed price before buying it). The hedge is <Term name="Paper trading">paper</Term>: a{' '}
          <Term name="Swap">swap</Term> that pays us when the price rises and costs us when it falls. Physical loss plus paper gain = roughly
          zero change, whatever the price does.
        </p>
        <Example title="Worked example: the same deal, hedged">
          <p>We sell 5,000 mt to a shipowner at $540/mt for March. We will buy at the March average. Today the market expects the March average to be $532.</p>
          <ul>
            <li>We buy a March swap for 5,000 mt at $532: we pay $532, we receive the March average.</li>
            <li>March averages $562 (prices rose $30). Physical: buy at 562, sell at 540 → −$22/mt × 5,000 = −$110,000.</li>
            <li>Swap: receive 562, pay 532 → +$30/mt × 5,000 = +$150,000.</li>
            <li>Total: +$40,000 = $8/mt × 5,000, exactly the margin we planned. Try $502 instead: physical +$190,000, swap −$150,000, total again $40,000.</li>
          </ul>
        </Example>
        <Note title="Hedging is not trying to make money on the price">
          A hedge that loses money is not a failure: it means the physical deal gained the same. The question to ask is always “is the
          total margin what we locked in?” You will hear commercial colleagues complain about “hedge losses”; part of the job is explaining
          the combined picture (Module 8).
        </Note>
      </Section>

      <Section title="3. Who you work with">
        <p>The job ad names the teams the hedging desk connects. Exact responsibilities differ between companies; this is how such teams typically split the work.</p>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Team</th><th className="wrap">What they do</th><th className="wrap">What they send the hedging desk</th></tr>
            </thead>
            <tbody>
              <tr><td>Physical traders</td><td className="wrap">Buy and sell cargoes and bunker deliveries, negotiate prices and pricing formulas</td><td className="wrap">New deals to hedge; requests for a fixed price to offer a customer</td></tr>
              <tr><td>Sourcing</td><td className="wrap">Buys the product from refineries and suppliers for each port</td><td className="wrap">Purchase contracts and their pricing windows; “lock my cost for February”</td></tr>
              <tr><td>Contracts</td><td className="wrap">Drafts and checks the contract terms</td><td className="wrap">The pricing clauses you turn into exposure: benchmark, days, quantity tolerance</td></tr>
              <tr><td>Operations</td><td className="wrap">Schedules barges, storage, loadings and deliveries</td><td className="wrap">Actual dates and quantities: B/L dates, a ship that lifted less, a delay</td></tr>
              <tr><td>OneBook (named in the ad)</td><td className="wrap">Judging by the name, a function that brings the group’s positions into one book. Ask about it in the interview.</td><td className="wrap">Consolidated exposure and pricing/hedging requests</td></tr>
              <tr><td>Risk / finance</td><td className="wrap">Sets limits, checks P&amp;L, valuations and margin</td><td className="wrap">Limit reports, P&amp;L questions, margin calls to fund</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="4. A day on the desk">
        <div className="table-wrap">
          <table className="data">
            <tbody>
              <tr><td>Morning</td><td className="wrap">Check overnight markets (Brent, gasoil, Singapore fuel oil assessments). Update the <Term name="Exposure ladder">exposure report</Term>: what priced yesterday, what new deals came in. Reconcile yesterday’s trades with broker and exchange recaps.</td></tr>
              <tr><td>During the day</td><td className="wrap">Handle requests: “price 3,000 mt VLSFO Rotterdam for February fixed”, “a cargo loaded, B/L 14th, hedge it”. Execute swaps and futures through brokers or screens. Book each trade at once and check it.</td></tr>
              <tr><td>Afternoon</td><td className="wrap">Price assessments are published at the end of each hub’s trading day (Singapore in the Asian afternoon, Rotterdam and London later). Exposure prices out; adjust hedges.</td></tr>
              <tr><td>End of day</td><td className="wrap">P&amp;L and its explanation; positions against <Term name="Limit">limits</Term>; a short note on what moved the market and what it means for the book.</td></tr>
            </tbody>
          </table>
        </div>
        <OnTheJob>
          The ad stresses “recording and validating trades and maintaining accurate exposure data”. In your first months most of your
          value comes from being precise: every request understood correctly, every trade booked right, every number reconciled. Module 9
          trains exactly that.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'A physical supplier earns a small margin per tonne; price moves between buying and selling can be many times larger.',
          'A hedge is a paper trade that moves opposite to the physical position, so the margin is locked whatever the price does.',
          'A losing hedge is fine if the physical deal gained the same: judge the total, not the hedge alone.',
          'The desk turns contracts and flows from traders, sourcing, contracts and operations into exposure, hedges it and keeps the records right.',
        ]}
      />

      <InterviewCorner id="basics" />

      <Quiz
        questions={[
          { q: 'We sold at a fixed price and buy next month at the market price. Prices then rise. Unhedged, we…', options: ['gain', 'lose', 'are unaffected'], answer: 1, why: 'Our cost rises, our revenue is fixed: we lose.' },
          { q: 'The hedge lost $150,000 and the physical deal gained $150,000. The hedge…', options: ['failed', 'worked as intended', 'should be closed'], answer: 1, why: 'The total is unchanged: the margin was locked, which is the job of a hedge.' },
          { q: 'Which team would tell you a ship lifted 4,300 mt instead of 5,000 mt?', options: ['Contracts', 'Operations', 'Risk'], answer: 1, why: 'Operations handles actual deliveries and quantities.' },
        ]}
      />
      <LessonFooter id="basics" />
    </article>
  );
}
