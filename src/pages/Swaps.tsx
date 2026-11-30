import { useMemo, useState } from 'react';
import { Chart, linspace, line } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { mt, Playground, px, Slider, Stats, Toggle, usd } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { curve, DAYS_PER_MONTH, MONTHS, products, productById, type ProductId } from '../data/market';
import { pricePath } from '../models/hedging';
import { partialSwap, stripFairPrice, stripMtm } from '../models/swaps';

const swapProducts = products.filter((p) => p.unit === '$/mt');

function Payoff() {
  const [K, setK] = useState(500);
  const As = linspace(400, 600, 41);
  return (
    <Playground controls={<Slider label="Fixed price K" value={K} min={440} max={560} step={5} onChange={setK} format={(v) => `$${v}/mt`} />}>
      <Chart data={[line(As, As.map((A) => (A - K) * 1000), 'Buyer (pays fixed)'), line(As, As.map((A) => (K - A) * 1000), 'Seller (receives fixed)')]} x="Monthly average A ($/mt)" y="Payoff on 1,000 mt ($)" height={280} />
    </Playground>
  );
}

function StripPricer() {
  const [pid, setPid] = useState<ProductId>('sg05');
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(3);
  const [qty, setQty] = useState(2000);
  const [shift, setShift] = useState(0);
  const p = productById(pid);
  const r = 0.045;
  const legsAt = (s: number) => {
    const c = curve(p, s);
    const out = [];
    for (let m = from; m <= Math.max(from, to); m++) out.push({ t: (m + 1) / 12, forward: c[m], qty });
    return out;
  };
  const K = stripFairPrice(legsAt(0), r);
  const mtm = stripMtm(legsAt(shift), K, r);
  const c0 = curve(p);
  return (
    <Playground
      controls={
        <>
          <div className="toggle-wrap">
            <span className="toggle-label">Product</span>
            <select value={pid} onChange={(e) => setPid(e.target.value as ProductId)}>{swapProducts.map((x) => <option key={x.id} value={x.id}>{x.short}</option>)}</select>
          </div>
          <Slider label="First month" value={from} min={0} max={11} step={1} onChange={(v) => { setFrom(v); if (to < v) setTo(v); }} format={(v) => MONTHS[v]} />
          <Slider label="Last month" value={to} min={from} max={11} step={1} onChange={setTo} format={(v) => MONTHS[v]} />
          <Slider label="Quantity per month" value={qty} min={500} max={10000} step={500} onChange={setQty} format={(v) => `${v.toLocaleString('en-US')} mt`} />
          <Slider label="Curve moves after we trade" value={shift} min={-60} max={60} step={1} onChange={setShift} format={(v) => `${v > 0 ? '+' : ''}$${v}/mt`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Fair strip price', value: `$${px(K)}/mt` },
          { label: 'Total volume', value: mt((to - from + 1) * qty, false) },
          { label: 'MTM of the bought strip', value: usd(mtm), hint: '≈ volume × move × discount' },
        ]}
      />
      <Chart
        data={[line(MONTHS, c0, 'Forward curve today', { mode: 'lines+markers' }), line(MONTHS.slice(from, to + 1), MONTHS.slice(from, to + 1).map(() => K), 'Strip price', { line: { dash: 'dash' } }), line(MONTHS, curve(p, shift), 'Curve after the move', { line: { dash: 'dot' } })]}
        y={`${p.short} ($/mt)`}
        height={300}
      />
    </Playground>
  );
}

function PartialMonth() {
  const [day, setDay] = useState(0);
  const [seed, setSeed] = useState(5);
  const [side, setSide] = useState<'buy' | 'sell'>('buy');
  const K = 500;
  const qty = 5000;
  const path = useMemo(() => pricePath(seed, DAYS_PER_MONTH + 1, K, 0.35), [seed]);
  const fixings = path.slice(1, day + 1);
  const forwardNow = path[day];
  const s = partialSwap(fixings, DAYS_PER_MONTH, forwardNow, K, qty, side);
  const ds = Array.from({ length: DAYS_PER_MONTH + 1 }, (_, i) => i);
  const deltas = ds.map((d) => partialSwap(path.slice(1, d + 1), DAYS_PER_MONTH, path[d], K, qty, side).delta);
  return (
    <Playground
      controls={
        <>
          <Toggle label="We" value={side} onChange={setSide} options={[{ value: 'buy', label: 'Bought' }, { value: 'sell', label: 'Sold' }]} />
          <Slider label="Days fixed" value={day} min={0} max={DAYS_PER_MONTH} step={1} onChange={setDay} format={(v) => `${v} of ${DAYS_PER_MONTH}`} />
          <Slider label="Price path (seed)" value={seed} min={1} max={30} step={1} onChange={setSeed} />
          <p className="muted">5,000 mt March swap at $500. The balmo forward is today’s price.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Expected average', value: `$${px(s.expectedAvg)}` },
          { label: 'MTM', value: usd(s.mtm) },
          { label: 'Already locked in', value: usd(s.locked) },
          { label: 'Exposure left (delta)', value: mt(s.delta) },
        ]}
      />
      <Chart
        data={[line(ds.slice(1), path.slice(1), 'Daily assessment'), line([day], [path[day]], 'Today', { mode: 'markers', marker: { size: 10 } }), line(ds, deltas.map((x) => x / 50), 'Exposure (mt ÷ 50)', { yaxis: 'y2', line: { dash: 'dot' } })]}
        layout={{ yaxis2: { overlaying: 'y', side: 'right', title: { text: 'mt ÷ 50' }, showgrid: false } }}
        x="Pricing day"
        y="$/mt"
        height={300}
      />
    </Playground>
  );
}

export default function Swaps() {
  return (
    <article>
      <LessonHeader id="swaps" />

      <Section title="1. What a monthly average swap is">
        <InPlainWords>
          <p>
            A <Term name="Swap">swap</Term> is a bet on a monthly average, settled in cash. “Buy 5,000 mt of March Sing 0.5% at $500”
            means: after March, take the average of the daily <Term name="Price assessment">assessments</Term>. If it is $520 you receive
            $20 × 5,000 = $100,000; if $480 you pay $100,000. No fuel moves. Combine it with a physical purchase at the March average and the
            two averages cancel: you have effectively bought at $500.
          </p>
        </InPlainWords>
        <TexBlock>{String.raw`\text{buyer} = (A - K)\,Q, \qquad \text{seller} = (K - A)\,Q, \qquad A = \tfrac{1}{n}\textstyle\sum_{i=1}^{n} P_i`}</TexBlock>
        <Symbols items={[['A', 'average of the n daily assessments in the month'], ['K', 'the fixed (swap) price'], ['Q', 'quantity in mt'], [String.raw`P_i`, 'assessment on pricing day i']]} />
        <Payoff />
      </Section>

      <Section title="2. The fair price comes from the curve">
        <p>
          Nobody knows the March average today, but the market’s price for it is the March forward. A swap at that price is worth zero to
          both sides. For a <Term name="Strip">strip</Term> of months, the single fair price weights each month by volume and discount
          factor:
        </p>
        <TexBlock>{String.raw`K^* = \frac{\sum_i DF_i\,F_i\,Q_i}{\sum_i DF_i\,Q_i}`}</TexBlock>
        <Symbols items={[[String.raw`F_i`, 'forward price for month i'], [String.raw`Q_i`, 'volume in month i'], [String.raw`DF_i`, 'discount factor to the payment date of month i']]} />
        <StripPricer />
        <TryThis
          items={[
            'Price a Q1 strip (Jan–Mar). In backwardation the strip price sits below the first month.',
            'Move the curve +$20. The MTM is about volume × $20 (slightly less after discounting): that is the swap’s delta at work.',
            'Lengthen the strip to 12 months: the same $20 move now changes the value by 12× as much.',
          ]}
        />
        <Example>
          <p>Jan $516.5, Feb $513, Mar $509.5, 2,000 mt each, discounting ignored: K* = (516.5 + 513 + 509.5)/3 = $513/mt. Each $1 move in the whole curve changes the strip’s value by about 6,000 × $1 = $6,000.</p>
        </Example>
      </Section>

      <Section title="3. Inside the month: mark-to-market and pricing out">
        <p>
          Once March starts, each day’s assessment is fixed for good. The <Term name="Mark-to-market">mark-to-market</Term> uses the fixed
          days plus today’s forward for the rest, and the exposure (delta) falls by 1/21 of the volume each day. A{' '}
          <Term name="Balmo">balmo</Term> swap covers only the days that are left.
        </p>
        <TexBlock>{String.raw`E[A] = \frac{\sum_{\text{fixed}} P_i + (n-k)\,F_{\text{balmo}}}{n}, \qquad \Delta = Q\,\frac{n-k}{n}`}</TexBlock>
        <Symbols items={[['k', 'days already fixed'], ['n', 'pricing days in the month'], [String.raw`F_{\text{balmo}}`, 'the forward for the rest of the month']]} />
        <PartialMonth />
        <OnTheJob>
          Every afternoon, after the assessment is published, the desk’s exposure changes even if nobody traded. Knowing which swaps and
          deals priced today, and checking the report agrees, is part of the daily routine.
        </OnTheJob>
        <Note title="Matching the averaging is what makes it a hedge">
          A swap on the March average hedges a deal priced on the March average perfectly. Against a deal priced on 5 quotes around a B/L
          date it leaves timing risk: Module 5 measures how much.
        </Note>
        <CodeRef file="src/models/swaps.ts" />
      </Section>

      <Takeaways
        items={[
          'A swap pays (average − fixed) × quantity to the buyer; it is cash-settled on the same assessment as the physical deal.',
          'Fair price = forward for that month; for a strip, the volume- and discount-weighted average of forwards.',
          'MTM ≈ volume × (current expected average − fixed price).',
          'During the pricing month the swap’s exposure falls by 1/n each day; balmo swaps cover only the remaining days.',
        ]}
      />
      <InterviewCorner id="swaps" />
      <Quiz
        questions={[
          { q: 'You sold 3,000 mt at $510; the month averages $495. You…', options: ['receive $45,000', 'pay $45,000', 'receive $15,000'], answer: 0, why: 'Seller gets (K − A)Q = 15 × 3,000 = $45,000.' },
          { q: 'Forwards $500, $490, $480 with equal volumes and no discounting. Fair strip price?', options: ['$500', '$490', '$480'], answer: 1, why: 'Equal-weighted average: $490.' },
          { q: '7 of 21 days fixed in a 6,300 mt swap. Remaining exposure?', options: ['6,300 mt', '4,200 mt', '2,100 mt'], answer: 1, why: '6,300 × 14/21 = 4,200 mt.' },
        ]}
      />
      <LessonFooter id="swaps" />
    </article>
  );
}
