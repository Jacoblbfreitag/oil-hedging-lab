import { useMemo, useState } from 'react';
import { Chart, line } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { Playground, px, Slider, Stats, usd } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { MONTHS } from '../data/market';
import { pricePath } from '../models/hedging';
import { carryTrade, variationMargin } from '../models/swaps';

function CurveDemo() {
  const [slope, setSlope] = useState(-3);
  const [storage, setStorage] = useState(4);
  const [rate, setRate] = useState(0.05);
  const [months, setMonths] = useState(3);
  const front = 520;
  const curve = MONTHS.map((_, m) => front + slope * m);
  const c = carryTrade(curve[0], curve[months], months, storage, rate);
  return (
    <Playground
      controls={
        <>
          <Slider label="Curve slope" value={slope} min={-12} max={12} step={0.5} onChange={setSlope} format={(v) => `${v > 0 ? '+' : ''}${v} $/mt per month`} />
          <Slider label="Storage cost" value={storage} min={0} max={10} step={0.5} onChange={setStorage} format={(v) => `$${v}/mt/month`} />
          <Slider label="Interest rate" value={rate} min={0} max={0.1} step={0.005} onChange={setRate} format={(v) => `${(v * 100).toFixed(1)}%`} />
          <Slider label="Months stored" value={months} min={1} max={6} step={1} onChange={setMonths} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Shape', value: slope > 0 ? 'Contango' : slope < 0 ? 'Backwardation' : 'Flat' },
          { label: `Spread ${MONTHS[0]}→${MONTHS[months]}`, value: `${px(c.contango, 1)} $/mt` },
          { label: 'Storage + financing', value: `${px(c.storage + c.financing, 1)} $/mt` },
          { label: 'Cash-and-carry profit', value: `${px(c.profit, 1)} $/mt`, hint: c.profit > 0 ? 'storing pays' : 'storing loses' },
        ]}
      />
      <Chart data={[line(MONTHS, curve, 'Forward curve', { mode: 'lines+markers' })]} y="Price ($/mt)" height={300} />
    </Playground>
  );
}

function MarginDemo() {
  const [seed, setSeed] = useState(3);
  const [vol, setVol] = useState(0.35);
  const lots = 50;
  const lotSize = 100;
  const days = 40;
  const path = useMemo(() => pricePath(seed, days + 1, 680, vol), [seed, vol]);
  const settles = path.slice(1);
  const vm = variationMargin(settles, path[0], lots, lotSize, 'sell');
  const inventoryChange = settles.map((s) => (s - path[0]) * lots * lotSize);
  const worst = Math.min(...vm.cumulative);
  const d = Array.from({ length: days }, (_, i) => i + 1);
  return (
    <Playground
      controls={
        <>
          <Slider label="Price path (seed)" value={seed} min={1} max={40} step={1} onChange={setSeed} />
          <Slider label="Volatility" value={vol} min={0.1} max={0.8} step={0.05} onChange={setVol} format={(v) => `${Math.round(v * 100)}%`} />
          <p className="muted">5,000 mt of gasoil in a tank, hedged by selling 50 gasoil futures (100 mt each) at $680.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Inventory value change', value: usd(inventoryChange[days - 1]), hint: 'not cash until sold' },
          { label: 'Futures margin, cumulative', value: usd(vm.cumulative[days - 1]), hint: 'cash, paid or received daily' },
          { label: 'Largest cash outflow so far', value: usd(Math.min(0, worst)) },
        ]}
      />
      <Chart
        data={[line(d, inventoryChange, 'Inventory value change'), line(d, vm.cumulative, 'Futures: cumulative margin cash'), line(d, inventoryChange.map((x, i) => x + vm.cumulative[i]), 'Total', { line: { dash: 'dot' } })]}
        x="Trading day"
        y="$"
        height={300}
      />
    </Playground>
  );
}

export default function Futures() {
  return (
    <article>
      <LessonHeader id="futures" />

      <Section title="1. Futures, forwards and swaps">
        <InPlainWords>
          <p>
            A forward is a private agreement to trade later at a price fixed now. A <Term name="Futures contract">future</Term> is the same
            idea, standardised and traded on an exchange (ICE Brent, ICE <Term name="Gasoil futures">gasoil</Term>), with a{' '}
            <Term name="Clearing house">clearing house</Term> standing between buyer and seller. A <Term name="Swap">swap</Term> settles in
            cash on an average of a price assessment over a month: Module 4.
          </p>
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th /><th>Future</th><th>Swap</th></tr></thead>
            <tbody>
              <tr><td>Where</td><td className="wrap">Exchange</td><td className="wrap">OTC with a bank or trader, or cleared through an exchange</td></tr>
              <tr><td>Settles on</td><td className="wrap">The settlement price on a single expiry (or physical delivery)</td><td className="wrap">The average of an assessment over a period</td></tr>
              <tr><td>Cash flows</td><td className="wrap">Daily <Term name="Variation margin">variation margin</Term></td><td className="wrap">At the end of the month (and margin if cleared)</td></tr>
              <tr><td>Used for</td><td className="wrap">Brent, gasoil: liquid, fast hedges</td><td className="wrap">Bunker grades, matching physical pricing</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="2. The forward curve: contango and backwardation">
        <p>
          The <Term name="Forward curve">forward curve</Term> lists today’s price for each future month. In{' '}
          <Term name="Contango">contango</Term> later months are dearer; in <Term name="Backwardation">backwardation</Term> they are cheaper.
          The link to physical oil is storage: if the curve rises by more than the cost of storing and financing oil, a trader can buy now,
          store, sell forward and lock in a profit. That trade stops contango from getting much steeper than the cost of carry.
        </p>
        <TexBlock>{String.raw`\text{carry profit} = (F_{\text{far}} - F_{\text{near}}) - s\cdot m - F_{\text{near}}\cdot r\cdot\tfrac{m}{12}`}</TexBlock>
        <Symbols
          items={[
            [String.raw`F_{\text{near}}, F_{\text{far}}`, 'forward prices now and m months later ($/mt)'],
            ['s', 'storage cost per tonne per month'],
            ['m', 'months stored'],
            ['r', 'annual interest rate: the cost of money tied up in the oil'],
          ]}
        />
        <CurveDemo />
        <TryThis
          items={[
            'Set the slope to +3 with storage at $4/mt/month: contango, but storing still loses money.',
            'Raise the slope until the carry profit turns positive. That is roughly where real contango stops: storage fills up.',
            'In backwardation, inventory is expensive to hold. What does that mean for a supplier holding stock?',
          ]}
        />
        <Example>
          <p>
            Prompt $520, three months out $535, storage $4/mt/month, rate 5%. Contango 15; storage 12; financing 520 × 0.05 × 3/12 = 6.5.
            Profit 15 − 12 − 6.5 = −$3.5/mt: do not store.
          </p>
        </Example>
      </Section>

      <Section title="3. Margin: when a good hedge needs cash">
        <p>
          Futures are settled every day. If you sold futures to hedge oil in a tank and the price rises, the tank is worth more, but that
          gain is on paper until you sell the oil, while the futures loss is paid in cash today as{' '}
          <Term name="Variation margin">variation margin</Term>. On top, the exchange holds <Term name="Initial margin">initial margin</Term>.
        </p>
        <MarginDemo />
        <Note title="Metallgesellschaft, 1993">
          A US subsidiary sold years of fixed-price fuel to customers and hedged with short-dated futures it rolled every month. When prices
          fell, the futures lost cash every day while the gains on the customer contracts would arrive only over years. The parent ran out of
          patience and cash, closed the hedges at a loss of about $1.3bn, and lost the offsetting gains too. The lesson: a hedge must be
          funded as well as correct.
        </Note>
        <OnTheJob>
          Expect to forecast margin calls on the desk’s futures and cleared swaps, especially in a fast rally, and to explain to finance why
          the cash outflow is matched by unrealised gains on physical stock.
        </OnTheJob>
        <CodeRef file="src/models/swaps.ts">See <code>variationMargin</code> and <code>carryTrade</code>.</CodeRef>
      </Section>

      <Takeaways
        items={[
          'Futures are standardised and exchange-cleared with daily margin; swaps settle on monthly averages of assessments.',
          'Contango: later months dearer, storage can pay. Backwardation: prompt is dear, holding stock costs.',
          'Cash-and-carry links the curve to storage and financing costs.',
          'A hedge can be right in value and still drain cash through margin: plan for liquidity.',
        ]}
      />
      <InterviewCorner id="futures" />
      <Quiz
        questions={[
          { q: 'Jan $500, Apr $530. The curve is in…', options: ['contango', 'backwardation'], answer: 0, why: 'Later months are higher: contango.' },
          { q: 'You are short futures against inventory. Prices jump $40. Today you…', options: ['receive margin', 'pay margin', 'pay nothing until expiry'], answer: 1, why: 'A short futures position loses when prices rise, and futures settle daily.' },
          { q: 'Spread 3 months: +$10/mt; storage $3/mt/month; financing $5/mt. Store?', options: ['Yes, +$2', 'No, −$4', 'No, −$1'], answer: 1, why: '10 − 9 − 5 = −4.' },
        ]}
      />
      <LessonFooter id="futures" />
    </article>
  );
}
