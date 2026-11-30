import { useMemo, useState } from 'react';
import { Chart } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { mt, Playground, Slider, Stats, Toggle, usd } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { MONTHS, productById, type ProductId } from '../data/market';
import { checkLimits, expectedShortfall, explainPnl, flatCorr, historicalVaR, parametricVaR, simulatePnl, type Position } from '../models/book';
import { makeGaussian } from '../models/math/rng';

const ids: ProductId[] = ['sg05', 'sg380', 'rdm05', 'gasoil'];
const M = 4;
// Net exposure after hedging: small residuals, one spread position and one breach waiting to happen.
const report: Record<ProductId, number[]> = {
  sg05: [400, -2600, 2200, 0],
  sg380: [-300, 100, 0, 0],
  rdm05: [1200, 800, -500, 0],
  gasoil: [0, -200, 0, 0],
  brent: [0, 0, 0, 0],
  rdm35: [0, 0, 0, 0],
};
const positions: Position[] = ids.flatMap((product) => report[product].slice(0, M).map((x, month) => ({ product, month, mt: x })));

function ReportLab() {
  const [perMonth, setPerMonth] = useState(2500);
  const [total, setTotal] = useState(2000);
  const breaches = checkLimits(positions, { perMonth, total });
  const isBreach = (p: string, m: number) => breaches.some((b) => b.product === p && b.month === m);
  return (
    <Playground
      controls={
        <>
          <Slider label="Limit per product-month" value={perMonth} min={500} max={5000} step={100} onChange={setPerMonth} format={(v) => `±${v.toLocaleString('en-US')} mt`} />
          <Slider label="Limit per product, all months" value={total} min={500} max={5000} step={100} onChange={setTotal} format={(v) => `±${v.toLocaleString('en-US')} mt`} />
        </>
      }
    >
      <div className="table-wrap">
        <table className="data">
          <thead><tr><th>Product</th>{MONTHS.slice(0, M).map((m) => <th key={m}>{m}</th>)}<th>Total</th></tr></thead>
          <tbody>
            {ids.map((id) => {
              const row = report[id].slice(0, M);
              const tot = row.reduce((a, b) => a + b, 0);
              return (
                <tr key={id}>
                  <td>{productById(id).short}</td>
                  {row.map((x, m) => (
                    <td key={m} className={isBreach(id, m) ? 'neg' : ''} style={isBreach(id, m) ? { fontWeight: 700 } : undefined}>{mt(x)}</td>
                  ))}
                  <td className={breaches.some((b) => b.product === id && b.month === undefined) ? 'neg' : ''}>{mt(tot)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p>
        {breaches.length === 0
          ? 'All positions inside limits.'
          : `${breaches.length} breach${breaches.length > 1 ? 'es' : ''}: ` + breaches.map((b) => `${productById(b.product as ProductId).short}${b.month !== undefined ? ' ' + MONTHS[b.month] : ' total'} ${mt(b.value)} vs ±${b.limit.toLocaleString('en-US')}`).join('; ')}
      </p>
    </Playground>
  );
}

function ExplainLab() {
  const [seed, setSeed] = useState(4);
  const [error, setError] = useState<'none' | 'unit' | 'side'>('none');
  const moves = useMemo(() => {
    const z = makeGaussian(seed);
    const common = z() * 8;
    const m = new Map<string, number>();
    for (const id of ids) for (let k = 0; k < M; k++) m.set(`${id}-${k}`, Math.round((common + z() * 3 - k * 0.5) * 10) / 10);
    return m;
  }, [seed]);
  const mv = (p: string, k: number) => moves.get(`${p}-${k}`) ?? 0;
  const explained = explainPnl(positions, mv);
  // A new trade today: bought 2,000 mt Sing 0.5% Feb at $3 under the close → +$6,000 new-trade P&L.
  const newTrade = 2000 * 3;
  // The "actual" P&L from the system, possibly polluted by a booking error.
  // $/bbl price: booked at 513/6.5 instead of 513. Wrong side: the trade's P&L shows with the opposite sign.
  const err = error === 'unit' ? 2000 * (513 - 513 / 6.5) : error === 'side' ? -2 * newTrade : 0;
  const actual = explained + newTrade + err;
  return (
    <Playground
      controls={
        <>
          <Slider label="Market day (seed)" value={seed} min={1} max={30} step={1} onChange={setSeed} />
          <Toggle label="Booking error in today’s trade" value={error} onChange={setError} options={[{ value: 'none', label: 'None' }, { value: 'unit', label: '$/bbl price' }, { value: 'side', label: 'Wrong side' }]} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Price moves × positions', value: usd(explained) },
          { label: 'New trade P&L', value: usd(newTrade) },
          { label: 'System P&L', value: usd(actual) },
          { label: 'Unexplained', value: usd(actual - explained - newTrade), hint: Math.abs(err) > 0 ? 'investigate!' : 'clean' },
        ]}
      />
      <Chart
        data={ids.map((id) => ({ x: MONTHS.slice(0, M), y: Array.from({ length: M }, (_, k) => mv(id, k)), type: 'bar', name: productById(id).short }))}
        layout={{ barmode: 'group' }}
        y="Today’s price move ($/mt)"
        height={260}
      />
    </Playground>
  );
}

function VarLab() {
  const [scale, setScale] = useState(1);
  const [rho, setRho] = useState(0.85);
  const [fat, setFat] = useState<'normal' | 'fat'>('normal');
  const totals = ids.map((id) => report[id].slice(0, M).reduce((a, b) => a + b, 0) * scale);
  const dollarVols = ids.map((id) => (productById(id).front * productById(id).vol) / Math.sqrt(252));
  const pvar = parametricVaR(totals, dollarVols, flatCorr(ids.length, rho), 0.95);
  const sims = useMemo(() => simulatePnl(totals, dollarVols, rho, 2000, 9, fat === 'fat'), [scale, rho, fat]); // eslint-disable-line react-hooks/exhaustive-deps
  const hvar = historicalVaR(sims, 0.95);
  const es = expectedShortfall(sims, 0.95);
  const stress = totals.reduce((s, x) => s + x * 50, 0);
  return (
    <Playground
      controls={
        <>
          <Slider label="Scale the whole book" value={scale} min={0} max={5} step={0.25} onChange={setScale} format={(v) => `×${v}`} />
          <Slider label="Correlation between products" value={rho} min={0} max={0.99} step={0.01} onChange={setRho} format={(v) => v.toFixed(2)} />
          <Toggle label="Daily moves" value={fat} onChange={setFat} options={[{ value: 'normal', label: 'Normal' }, { value: 'fat', label: 'Fat tails' }]} />
        </>
      }
    >
      <Stats
        items={[
          { label: '95% 1-day VaR (parametric)', value: usd(pvar) },
          { label: '95% VaR (simulated)', value: usd(hvar) },
          { label: '95% Expected shortfall', value: usd(es) },
          { label: 'Stress: all prices +$50/mt', value: usd(stress) },
        ]}
      />
      <Chart data={[{ x: sims, type: 'histogram', nbinsx: 60, name: 'Daily P&L' }]} layout={{ hovermode: 'closest', showlegend: false, shapes: [{ type: 'line', x0: -hvar, x1: -hvar, y0: 0, y1: 1, yref: 'paper', line: { dash: 'dash', color: '#c2453c' } }] }} x="Simulated daily P&L ($)" y="Days" height={280} />
    </Playground>
  );
}

export default function Risk() {
  return (
    <article>
      <LessonHeader id="risk" />

      <Section title="1. The daily exposure report">
        <InPlainWords>
          <p>
            Every morning the desk prints the <Term name="Exposure ladder">exposure report</Term>: net tonnes per product and month after all
            deals and hedges. A good hedging book shows small numbers everywhere. Bigger numbers are either deliberate (approved and within{' '}
            <Term name="Limit">limits</Term>) or a problem to fix today.
          </p>
        </InPlainWords>
        <ReportLab />
        <TryThis
          items={[
            'Sing 0.5% is −2,600 Feb / +2,200 Mar: small in total but a big time-spread position. Which limit catches it?',
            'Tighten the per-month limit to 1,000 mt. Which hedges would you do to get back inside? (Module 6: one spread trade.)',
          ]}
        />
      </Section>

      <Section title="2. P&L explain">
        <p>
          For a book of swaps and floating deals, value is linear in prices, so yesterday’s positions times today’s price moves should explain
          almost all of today’s P&amp;L. Add the P&amp;L from new trades (the difference between where you traded and the close). Whatever is
          left is <em>unexplained</em> and usually means a wrong booking or a wrong price.
        </p>
        <TexBlock>{String.raw`\text{P\&L} \approx \sum_{p,m} x_{p,m}\,\Delta F_{p,m} \;+\; \text{new-trade P\&L} \;+\; \text{unexplained}`}</TexBlock>
        <Symbols items={[[String.raw`x_{p,m}`, 'net exposure in product p, month m (mt)'], [String.raw`\Delta F_{p,m}`, 'today’s change in that forward ($/mt)']]} />
        <ExplainLab />
        <Example>
          <p>
            The $/bbl error: a 2,000 mt Sing 0.5% swap booked at $78.92 (that is 513 ÷ 6.5, the $/bbl price) instead of $513. The system now
            thinks you bought $434/mt below market: a fake gain of about $868,000. P&amp;L explain is how you catch it before anyone celebrates.
          </p>
        </Example>
      </Section>

      <Section title="3. Value at risk, expected shortfall and stress">
        <p>
          <Term name="Value at Risk">VaR</Term> answers: “on a bad day, one in twenty, how much could we lose?”. The parametric version
          assumes normal moves:
        </p>
        <TexBlock>{String.raw`\text{VaR}_{95\%} = 1.645\,\sqrt{\textstyle\sum_i\sum_j x_i\sigma_i\,\rho_{ij}\,\sigma_j x_j}`}</TexBlock>
        <Symbols
          items={[
            [String.raw`x_i`, 'position in product i (mt)'],
            [String.raw`\sigma_i`, '1-day standard deviation of price i in $/mt (price × annual vol ÷ √252)'],
            [String.raw`\rho_{ij}`, 'correlation between daily moves of i and j'],
            ['1.645', 'the 95% point of the standard normal distribution'],
          ]}
        />
        <VarLab />
        <TryThis
          items={[
            'Lower the correlation: VaR rises, because the long and short positions in different products offset less.',
            'Switch to fat tails: VaR changes little, but expected shortfall jumps. That is why risk managers look at ES too.',
            'Look at the stress test: a $50 move is far beyond VaR but happens in oil every few years.',
          ]}
        />
        <Note title="A simplification in this VaR">
          To keep it small, this VaR adds up each product’s months into one number, as if January and March always moved by the same amount.
          That makes the Sing 0.5% −2,600 Feb / +2,200 Mar position look almost riskless, though Module 2 showed that flat overall is not
          hedged. A real desk VaR uses a separate risk factor for each product and month. Months of the same product are highly but not
          perfectly correlated (say 0.95–0.99), and that gap is exactly where time-spread risk shows up.
        </Note>
        <Note title="What VaR misses">
          VaR says nothing about how bad the worst days are, relies on past correlations, and assumes you can exit in a day.{' '}
          <Term name="Expected shortfall">Expected shortfall</Term> and <Term name="Stress test">stress tests</Term> fill the gaps.
        </Note>
        <OnTheJob>
          “Analysing hedging book exposure and managing risk on a daily basis” = this page, every day: report, limits, explain, VaR. Most
          surprises come from data, not markets: a missed deal, a moved B/L date, a mis-booked trade.
        </OnTheJob>
        <CodeRef file="src/models/book.ts" />
      </Section>

      <Takeaways
        items={[
          'The exposure report shows net mt per product and month; hedged means small everywhere, not just in total.',
          'Limits apply per month and in total; breaches are reported and fixed the same day.',
          'P&L ≈ Σ position × price move + new-trade P&L; anything unexplained is a red flag for booking errors.',
          'VaR is a one-in-twenty bad day; use expected shortfall and stress tests for the tail.',
        ]}
      />
      <InterviewCorner id="risk" />
      <Quiz
        questions={[
          { q: 'Position +3,000 mt, price −$4/mt. Explained P&L?', options: ['+$12,000', '−$12,000', '−$750'], answer: 1, why: '3,000 × −4 = −$12,000.' },
          { q: 'Long 2,000 Jan, short 2,000 Feb, correlation high. VaR is…', options: ['large', 'small: the legs offset', 'zero'], answer: 1, why: 'Highly correlated opposite positions mostly cancel; only the spread risk remains.' },
          { q: 'A large unexplained P&L most likely means…', options: ['the market was volatile', 'a booking or price error', 'VaR is wrong'], answer: 1, why: 'Volatility is explained by positions × moves; the residual points to data problems.' },
        ]}
      />
      <LessonFooter id="risk" />
    </article>
  );
}
