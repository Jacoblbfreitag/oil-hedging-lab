import { useMemo, useState } from 'react';
import { Chart } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { Playground, px, Slider, Stats, Toggle, usd } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { correlatedPaths, correlation, dollarMoves, hedgeScenario, mean, minVarianceRatio, stdev, type HedgeCase } from '../models/hedging';

const caseLabels: { value: HedgeCase; label: string }[] = [
  { value: 'none', label: 'No hedge' },
  { value: 'matched', label: 'Matched swap' },
  { value: 'wrongMonth', label: 'Wrong month' },
  { value: 'proxy', label: 'Proxy product' },
  { value: 'overHedge', label: 'Ship lifts less' },
];

function ScenarioLab() {
  const [hedge, setHedge] = useState<HedgeCase>('matched');
  const [rho, setRho] = useState(0.85);
  const [lifted, setLifted] = useState(4300);
  const qty = 5000;
  const sale = 528;
  const forward = 520;
  const inp = { qty, salePrice: sale, forward, vol: 0.33, proxyVol: 0.3, rho, liftedQty: lifted, hedge };
  const margins = useMemo(() => hedgeScenario(inp), [hedge, rho, lifted]); // eslint-disable-line react-hooks/exhaustive-deps
  const sorted = margins.slice().sort((a, b) => a - b);
  const p5 = sorted[Math.floor(0.05 * sorted.length)];
  const target = (sale - forward) * (hedge === 'overHedge' ? lifted : qty);
  return (
    <Playground
      controls={
        <>
          <Toggle label="Hedge" value={hedge} onChange={setHedge} options={caseLabels} />
          {hedge === 'proxy' && <Slider label="Correlation with proxy" value={rho} min={0} max={1} step={0.05} onChange={setRho} format={(v) => v.toFixed(2)} />}
          {hedge === 'overHedge' && <Slider label="Tonnes actually lifted" value={lifted} min={3000} max={5000} step={100} onChange={setLifted} format={(v) => `${v.toLocaleString('en-US')} mt`} />}
          <p className="muted">Sold 5,000 mt at a fixed $528; buy at next month’s average (forward $520). 400 simulated price paths.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Target margin', value: usd(target) },
          { label: 'Average result', value: usd(mean(margins)) },
          { label: 'Std. deviation', value: usd(stdev(margins)) },
          { label: 'Worst 5%', value: usd(p5) },
        ]}
      />
      <Chart data={[{ x: margins, type: 'histogram', nbinsx: 40, name: 'Paths' }]} layout={{ hovermode: 'closest', showlegend: false, shapes: [{ type: 'line', x0: target, x1: target, y0: 0, y1: 1, yref: 'paper', line: { dash: 'dash', color: '#2b3442' } }] }} x="Deal result ($)" y="Number of paths" height={300} />
    </Playground>
  );
}

function RatioLab() {
  const [rho, setRho] = useState(0.8);
  const [volS, setVolS] = useState(0.35);
  const [volF, setVolF] = useState(0.3);
  const { a, b } = useMemo(() => correlatedPaths(21, 500, 500, 500, volS, volF, rho), [rho, volS, volF]);
  const dS = dollarMoves(a, 500);
  const dF = dollarMoves(b, 500);
  const h = minVarianceRatio(dS, dF);
  const r = correlation(dS, dF);
  return (
    <Playground
      controls={
        <>
          <Slider label="Correlation ρ" value={rho} min={0} max={0.99} step={0.01} onChange={setRho} format={(v) => v.toFixed(2)} />
          <Slider label="Vol of our product σ_S" value={volS} min={0.1} max={0.6} step={0.01} onChange={setVolS} format={(v) => `${Math.round(v * 100)}%`} />
          <Slider label="Vol of the hedge σ_F" value={volF} min={0.1} max={0.6} step={0.01} onChange={setVolF} format={(v) => `${Math.round(v * 100)}%`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'h* (estimated from data)', value: px(h, 3) },
          { label: 'ρ·σS/σF (theory)', value: px((rho * volS) / volF, 3) },
          { label: 'Hedge effectiveness ρ²', value: `${Math.round(r * r * 100)}%` },
          { label: 'Tonnes of hedge per 5,000 mt', value: Math.round(h * 5000).toLocaleString('en-US') },
        ]}
      />
      <Chart data={[{ x: dF, y: dS, type: 'scatter', mode: 'markers', marker: { size: 4, opacity: 0.5 }, name: 'Daily changes' }]} layout={{ hovermode: 'closest', showlegend: false }} x="Daily change of hedge ($/mt)" y="Daily change of our product ($/mt)" height={300} />
    </Playground>
  );
}

export default function Hedging() {
  return (
    <article>
      <LessonHeader id="hedging" />

      <Section title="1. When everything matches, the margin is locked">
        <InPlainWords>
          <p>
            Sold at a fixed $528, buy at next month’s average, buy a swap at $520 on the same average: the margin is $8/mt whatever happens.
            In the simulation below, every price path gives the same result: the histogram collapses to one bar. That only works when the
            hedge matches the physical deal in <strong>product, days and volume</strong>. Change any one and some risk comes back.
          </p>
        </InPlainWords>
        <ScenarioLab />
        <TryThis
          items={[
            'Compare “No hedge” with “Matched swap”: from a spread of hundreds of thousands of dollars to a single number.',
            '“Wrong month”: the swap prices the month after the purchase. The average is still close, but the spread is wide: timing risk.',
            '“Proxy product”: slide the correlation from 1 down to 0.5. The hedge removes less and less risk.',
            '“Ship lifts less”: the extra 700 mt of swap is now a naked position.',
          ]}
        />
      </Section>

      <Section title="2. The three residual risks">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Risk</th><th className="wrap">Bunker example</th><th className="wrap">What the desk does</th></tr></thead>
            <tbody>
              <tr><td><Term name="Timing risk">Timing</Term></td><td className="wrap">Cargo prices on 5 quotes around the B/L; the swap averages the whole month</td><td className="wrap">Split the hedge across months by pricing days; trade balmo or time spreads as the date firms up</td></tr>
              <tr><td><Term name="Basis risk">Basis / product</Term></td><td className="wrap">Local port price hedged with a Singapore or Rotterdam swap, or VLSFO hedged with Brent</td><td className="wrap">Use the closest liquid benchmark; size with a hedge ratio; watch the spread; price contracts off hedgeable benchmarks where possible</td></tr>
              <tr><td><Term name="Volume risk">Volume</Term></td><td className="wrap">Contract says 5,000 mt ± 10%; the ship takes 4,300</td><td className="wrap">Hedge the firm part, top up when operations confirm; unwind excess fast</td></tr>
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="3. Proxy hedges and the hedge ratio">
        <p>
          When no swap exists for your exact product, you hedge with something correlated: a <Term name="Proxy hedge">proxy hedge</Term>.
          How much? Not necessarily one tonne per tonne. The ratio that minimises the variance of the hedged position is:
        </p>
        <TexBlock>{String.raw`h^* = \rho\,\frac{\sigma_S}{\sigma_F} = \frac{\operatorname{Cov}(\Delta S,\Delta F)}{\operatorname{Var}(\Delta F)}, \qquad \text{effectiveness} = \rho^2`}</TexBlock>
        <Symbols
          items={[
            [String.raw`h^*`, 'tonnes of hedge per tonne of exposure'],
            [String.raw`\rho`, 'correlation between daily price changes of our product and the hedge'],
            [String.raw`\sigma_S, \sigma_F`, 'volatility of our product and of the hedge, in the same units ($/mt)'],
            [String.raw`\rho^2`, 'share of the variance the hedge removes'],
          ]}
        />
        <p>
          You know this from econometrics: h* is the slope of an OLS regression of ΔS on ΔF, and ρ² is its R². If price moves were measured
          in $/bbl for one and $/mt for the other, convert first (Module 1).
        </p>
        <RatioLab />
        <Example>
          <p>
            ρ = 0.8, σ_S = 35%, σ_F = 30%, both near $500/mt. h* = 0.8 × 35/30 = 0.93: hedge 5,000 mt with about 4,670 mt of the proxy. The
            hedge removes 0.8² = 64% of the variance; 36% stays as basis risk. Correlation 0.8 sounds high, but leaves a lot of risk.
          </p>
        </Example>
        <Note title="Correlation is not stable">
          Estimate h* on recent data and check it often. In stress (IMO 2020, a refinery outage, a shipping disruption) the spread between
          a regional fuel and its proxy can move violently: exactly when you need the hedge most.
        </Note>
        <CodeRef file="src/models/hedging.ts" />
      </Section>

      <Section title="4. Putting it together: a hedging checklist">
        <ol>
          <li>What is the exposure? Product, benchmark, pricing days, quantity, long or short.</li>
          <li>What is the closest liquid hedge? Same assessment if possible; otherwise the best proxy and its ratio.</li>
          <li>Which months? Split by pricing days; for B/L windows, by expected dates.</li>
          <li>How much is firm? Hedge the firm quantity; plan for the tolerance.</li>
          <li>Execute, book, check the ladder is flat where it should be, and keep watching dates and volumes.</li>
        </ol>
        <OnTheJob>
          “Translating your findings into practical hedging strategies” in the ad means exactly this checklist, explained in two lines to a
          trader who wants an answer now.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Same product, same days, same volume → the margin is locked on every price path.',
          'Residual risks: timing (different days), basis (different product or place) and volume (different quantity).',
          'Minimum-variance hedge ratio h* = ρσS/σF; it removes ρ² of the variance.',
          'Correlations change in stress: monitor basis and re-estimate.',
        ]}
      />
      <InterviewCorner id="hedging" />
      <Quiz
        questions={[
          { q: 'Hedge with correlation 0.9. Share of variance removed?', options: ['90%', '81%', '10%'], answer: 1, why: 'ρ² = 0.81.' },
          { q: 'ρ = 0.75, σ_S = 40%, σ_F = 30%. h*?', options: ['0.56', '1.00', '0.75'], answer: 1, why: '0.75 × 40/30 = 1.0.' },
          { q: 'The ship lifted 4,500 of 5,000 mt hedged. You now have…', options: ['500 mt too little hedge', '500 mt of open swap position', 'no issue: swaps are cash-settled'], answer: 1, why: 'The extra 500 mt of swap has no physical behind it: it is a speculative position until unwound.' },
        ]}
      />
      <LessonFooter id="hedging" />
    </article>
  );
}
