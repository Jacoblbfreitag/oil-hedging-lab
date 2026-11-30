import { useMemo, useState } from 'react';
import { Chart } from '../components/Chart';
import { mt, Playground, Slider, Stats, Toggle } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { DAYS_PER_MONTH, MONTHS } from '../data/market';
import { dailyExposure, monthlyLadder, monthOfDay, pricingDays, suggestHedges, unpricedShare, type PhysicalDeal, type Pricing, type SwapHedge } from '../models/exposure';

const N = 5; // months shown
const dayLabel = (d: number) => `${MONTHS[monthOfDay(d)]} day ${(d % DAYS_PER_MONTH) + 1}`;

const starterBook: PhysicalDeal[] = [
  { id: 'S1', label: 'Sale to shipowner, Feb delivery', side: 'sell', qty: 5000, pricing: { kind: 'fixed', price: 540 } },
  { id: 'P1', label: 'Purchase from refinery for that sale', side: 'buy', qty: 5000, pricing: { kind: 'average', month: 2 } },
  { id: 'P2', label: 'Cargo into storage', side: 'buy', qty: 8000, pricing: { kind: 'fixed', price: 505 } },
  { id: 'S2', label: 'Sales from storage to ships over January', side: 'sell', qty: 8000, pricing: { kind: 'average', month: 1 } },
  { id: 'P3', label: 'Cargo, 5 quotes around B/L (expected last day of Jan)', side: 'buy', qty: 3000, pricing: { kind: 'window', eventDay: 2 * DAYS_PER_MONTH - 1, before: 2, after: 2 } },
  { id: 'S3', label: 'Fixed-price sale supplied from that cargo', side: 'sell', qty: 3000, pricing: { kind: 'fixed', price: 560 } },
];

function describe(p: Pricing) {
  if (p.kind === 'fixed') return `fixed $${p.price}/mt`;
  if (p.kind === 'average') return `${MONTHS[p.month]} average`;
  return `${p.before + p.after + 1} quotes around ${dayLabel(p.eventDay)}`;
}

function LadderBuilder() {
  const [deals, setDeals] = useState<PhysicalDeal[]>(starterBook);
  const [today, setToday] = useState(-1);
  const [lot, setLot] = useState<'1000' | '100'>('1000');
  const [applyHedges, setApplyHedges] = useState<'no' | 'yes'>('no');
  const [form, setForm] = useState({ side: 'buy' as 'buy' | 'sell', qty: 2000, kind: 'average' as Pricing['kind'], month: 3, price: 520, eventDay: 3 * DAYS_PER_MONTH + 10 });

  const raw = useMemo(() => monthlyLadder(deals, [], N, today), [deals, today]);
  const { trades, residual } = useMemo(() => suggestHedges(raw, Number(lot)), [raw, lot]);
  const hedges: SwapHedge[] = trades.map((t, i) => ({ id: `H${i}`, side: t.side, qty: t.qty, month: t.month, fixed: 0 }));
  const shown = applyHedges === 'yes' ? monthlyLadder(deals, hedges, N, today) : raw;
  const gross = raw.reduce((s, x) => s + Math.abs(x), 0);
  const net = raw.reduce((s, x) => s + x, 0);

  const add = () => {
    const pricing: Pricing = form.kind === 'fixed' ? { kind: 'fixed', price: form.price } : form.kind === 'average' ? { kind: 'average', month: form.month } : { kind: 'window', eventDay: form.eventDay, before: 2, after: 2 };
    setDeals((d) => [...d, { id: `D${d.length + 1}`, label: 'Your deal', side: form.side, qty: form.qty, pricing }]);
  };

  return (
    <>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr><th>Deal</th><th>Side</th><th>Qty</th><th className="wrap">Pricing</th><th>Still unpriced</th><th /></tr>
          </thead>
          <tbody>
            {deals.map((d) => (
              <tr key={d.id}>
                <td className="wrap">{d.id}: {d.label}</td>
                <td>{d.side === 'buy' ? 'Buy' : 'Sell'}</td>
                <td>{d.qty.toLocaleString('en-US')} mt</td>
                <td className="wrap">{describe(d.pricing)}</td>
                <td>{d.pricing.kind === 'fixed' ? '— (fixed)' : `${Math.round(unpricedShare(d.pricing, today) * 100)}%`}</td>
                <td><button type="button" className="link-button" onClick={() => setDeals((x) => x.filter((y) => y.id !== d.id))}>remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="form-grid">
        <label>Side<select value={form.side} onChange={(e) => setForm({ ...form, side: e.target.value as 'buy' | 'sell' })}><option value="buy">Buy</option><option value="sell">Sell</option></select></label>
        <label>Quantity (mt)<input type="number" step={100} value={form.qty} onChange={(e) => setForm({ ...form, qty: Math.max(0, Number(e.target.value)) })} /></label>
        <label>Pricing<select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as Pricing['kind'] })}><option value="fixed">Fixed price</option><option value="average">Monthly average</option><option value="window">5 quotes around B/L</option></select></label>
        {form.kind === 'fixed' && <label>Price ($/mt)<input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></label>}
        {form.kind === 'average' && <label>Month<select value={form.month} onChange={(e) => setForm({ ...form, month: Number(e.target.value) })}>{MONTHS.slice(0, N).map((m, i) => <option key={m} value={i}>{m}</option>)}</select></label>}
        {form.kind === 'window' && <label>B/L date<select value={form.eventDay} onChange={(e) => setForm({ ...form, eventDay: Number(e.target.value) })}>{Array.from({ length: N * DAYS_PER_MONTH }, (_, d) => d).filter((d) => d % 5 === 0 || d % DAYS_PER_MONTH === DAYS_PER_MONTH - 1).map((d) => <option key={d} value={d}>{dayLabel(d)}</option>)}</select></label>}
        <label>&nbsp;<button type="button" className="button" onClick={add} disabled={!(form.qty > 0)}>Add deal</button></label>
      </div>
      <Playground
        controls={
          <>
            <Slider label="Today" value={today} min={-1} max={N * DAYS_PER_MONTH - 1} step={1} onChange={setToday} format={(v) => (v < 0 ? 'before Dec' : `end of ${dayLabel(v)}`)} />
            <Toggle label="Swap lot size" value={lot} onChange={setLot} options={[{ value: '1000', label: '1,000 mt' }, { value: '100', label: '100 mt (mini)' }]} />
            <Toggle label="Show ladder" value={applyHedges} onChange={setApplyHedges} options={[{ value: 'no', label: 'Before hedging' }, { value: 'yes', label: 'After suggested hedges' }]} />
            <button type="button" className="link-button" onClick={() => setDeals(starterBook)}>Reset to the starter book</button>
          </>
        }
      >
        <Stats
          items={[
            { label: 'Net exposure (all months)', value: mt(net) },
            { label: 'Gross (sum of |month|)', value: mt(gross, false), hint: 'net can be 0 while months are not' },
            { label: 'Hedge trades suggested', value: String(trades.length) },
          ]}
        />
        <Chart
          data={[{ x: MONTHS.slice(0, N), y: shown, type: 'bar', name: 'mt', marker: { color: shown.map((v) => (v >= 0 ? '#2a9d6f' : '#c2453c')) } }]}
          layout={{ hovermode: 'closest', showlegend: false }}
          y="Net exposure (mt, + = long)"
          height={300}
        />
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Month</th><th>Exposure</th><th>Suggested swap</th><th>Left after lots</th></tr></thead>
            <tbody>
              {raw.map((x, m) => {
                const t = trades.find((y) => y.month === m);
                return (
                  <tr key={m}>
                    <td>{MONTHS[m]}</td>
                    <td className={x > 0 ? 'pos' : x < 0 ? 'neg' : ''}>{mt(x)}</td>
                    <td>{t ? `${t.side === 'buy' ? 'BUY' : 'SELL'} ${t.qty.toLocaleString('en-US')} mt` : '—'}</td>
                    <td>{mt(residual[m])}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Playground>
    </>
  );
}

function WindowDemo() {
  const [event, setEvent] = useState(DAYS_PER_MONTH - 2);
  const [today, setToday] = useState(-1);
  const deal: PhysicalDeal = { id: 'W', label: '', side: 'buy', qty: 5000, pricing: { kind: 'window', eventDay: event, before: 2, after: 2 } };
  const days = Array.from({ length: 2 * DAYS_PER_MONTH }, (_, d) => d);
  const ex = dailyExposure([deal], [], today);
  const ladder = monthlyLadder([deal], [], 2, today);
  return (
    <Playground
      controls={
        <>
          <Slider label="B/L date" value={event} min={2} max={2 * DAYS_PER_MONTH - 3} step={1} onChange={setEvent} format={dayLabel} />
          <Slider label="Today" value={today} min={-1} max={2 * DAYS_PER_MONTH - 1} step={1} onChange={setToday} format={(v) => (v < 0 ? 'before Dec' : dayLabel(v))} />
        </>
      }
    >
      <Stats items={[{ label: `${MONTHS[0]} exposure`, value: mt(ladder[0]) }, { label: `${MONTHS[1]} exposure`, value: mt(ladder[1]) }, { label: 'Pricing days', value: String(pricingDays(deal.pricing).length) }]} />
      <Chart
        data={[{ x: days.map(dayLabel), y: days.map((d) => ex.get(d) ?? 0), type: 'bar', name: 'mt per day', marker: { color: days.map((d) => (pricingDays(deal.pricing).includes(d) && d <= today ? '#c3c9d2' : '#c2453c')) } }]}
        layout={{ hovermode: 'closest', showlegend: false, xaxis: { tickangle: -45, nticks: 12 } }}
        y="Open exposure (mt)"
        height={280}
      />
    </Playground>
  );
}

export default function Exposure() {
  return (
    <article>
      <LessonHeader id="exposure" />

      <Section title="1. Every deal has a pricing formula">
        <InPlainWords>
          <p>
            A physical contract says how much, where, when, and <em>how the price is set</em>. There are three common forms. A{' '}
            <Term name="Fixed price">fixed price</Term> is a number agreed today. A monthly average is “the average of the assessment over
            March”. A <Term name="Pricing window">pricing window</Term> is “the average of five quotes around the{' '}
            <Term name="Bill of lading">bill of lading</Term> date”, so it is only known once the cargo loads.
          </p>
          <p>
            Your first question about any deal is: <strong>on which days will its price be set?</strong> Those are the days on which you
            are exposed.
          </p>
        </InPlainWords>
      </Section>

      <Section title="2. Long or short? The one rule">
        <p>
          Ask: <em>if the price on that day rises by $1, do we gain or lose?</em>
        </p>
        <ul>
          <li><strong>Floating sale</strong> (we receive the average) → we gain → <Term name="Long">long</Term> that month: <strong>+qty</strong>.</li>
          <li><strong>Floating purchase</strong> (we pay the average) → we lose → <Term name="Short">short</Term> that month: <strong>−qty</strong>.</li>
          <li><strong>Fixed-price deal</strong> → its price is already known; it creates exposure only through the other leg, the one still floating.</li>
          <li><strong>Bought swap</strong> (we pay fixed, receive the average) → +qty in its month. That is why it hedges a floating purchase.</li>
        </ul>
        <Example>
          <p>
            Sale S1: 5,000 mt to a shipowner at a fixed $540. Purchase P1: 5,000 mt at the Feb average. Our margin is 540 − Feb average, so
            the exposure is −5,000 mt in Feb. Buy a 5,000 mt Feb swap → 0.
          </p>
          <p>
            What if Sourcing has not bought it yet? Every tonne sold must come from somewhere. Until it is bought, treat it as a purchase at
            the market price of the month you expect to buy, and the same −5,000 mt appears. Likewise, oil in a tank bought at a fixed price
            and not yet sold is a future floating sale: long.
          </p>
        </Example>
        <Note title="Why this convention">
          It follows the cash. A position report built this way adds up: deals, swaps and futures all go in the same ladder with the same
          sign rule, and “hedged” simply means every month is close to zero.
        </Note>
      </Section>

      <Section title="3. The exposure ladder">
        <p>
          The <Term name="Exposure ladder">exposure ladder</Term> adds every deal’s exposure by pricing month. Below is a small book. Look
          at the starter book first: the net total is zero, but January is long and February is short. Being flat overall is not being
          hedged: if January prices fall and February prices rise, you lose on both.
        </p>
        <LadderBuilder />
        <TryThis
          items={[
            'Switch to “After suggested hedges”. With 1,000 mt lots, 200 mt per month is left over; switch to 100 mt minis and it disappears.',
            'Move “Today” through January. S2’s exposure falls by 1/21 a day: it is pricing out.',
            'Add a 2,000 mt fixed-price sale and a matching purchase at the March average. Where does the exposure appear?',
            'Remove P1 (as if Sourcing had not bought it). What does the ladder say now, and is that right? (Hint: section 2.)',
          ]}
        />
        <CodeRef file="src/models/exposure.ts">The sign rule, the ladder and the lot rounding are all in this one file.</CodeRef>
      </Section>

      <Section title="4. Pricing out, and windows that straddle a month">
        <p>
          Each pricing day, a share of a floating deal becomes a known number. That day’s exposure disappears:{' '}
          <Term name="Pricing out">it has priced out</Term>. A window around a B/L date near month end is split between two months, and it
          moves if the loading date slips.
        </p>
        <WindowDemo />
        <OnTheJob>
          When Operations tells you a B/L date moved from 30 January to 2 February, the exposure moves from January into February. You fix
          that with a time-spread trade (Module 6): sell January, buy February. This kind of request comes in every day.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'For each deal, find the days its price is set: those are your exposure days.',
          'Floating purchase = short that month; floating sale = long; bought swap = long; fixed prices have no future pricing days.',
          'The exposure ladder sums everything by month; hedged means each month is near zero, not just the total.',
          'Exposure prices out day by day; windows near month end split across months and move when dates slip.',
        ]}
      />
      <InterviewCorner id="exposure" />
      <Quiz
        questions={[
          { q: 'We buy 4,000 mt at the April average and sell it at a fixed price. Our April exposure is…', options: ['+4,000 mt', '−4,000 mt', '0'], answer: 1, why: 'We pay the April average: a rise costs us. Short 4,000 mt.' },
          { q: 'To hedge it we…', options: ['buy an April swap', 'sell an April swap', 'sell Brent futures'], answer: 0, why: 'A bought swap is +4,000 mt in April, offsetting the −4,000.' },
          { q: 'Ten of a March deal’s 21 pricing days have fixed. Of 2,100 mt, how much exposure is left?', options: ['2,100 mt', '1,100 mt', '1,000 mt'], answer: 1, why: '11 of 21 days remain: 2,100 × 11/21 = 1,100 mt.' },
          { q: 'Jan +3,000, Feb −3,000. The book is…', options: ['hedged', 'exposed to the Jan/Feb spread', 'exposed to the flat price only'], answer: 1, why: 'The flat price nets out, but a change in the time spread changes P&L.' },
        ]}
      />
      <LessonFooter id="exposure" />
    </article>
  );
}
