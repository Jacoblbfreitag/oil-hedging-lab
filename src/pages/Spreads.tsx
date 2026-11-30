import { useState } from 'react';
import { Chart, line } from '../components/Chart';
import { Playground, px, Slider, Stats, usd } from '../components/Controls';
import { Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, OnTheJob, Quiz, Section, Takeaways, Term, TryThis } from '../components/Lesson';
import { MentalDrill } from '../components/MentalDrill';
import { curve, MONTHS, products, productById } from '../data/market';
import { crack } from '../models/units';

function TimeSpread() {
  const [tilt, setTilt] = useState(0);
  const [qty, setQty] = useState(3000);
  const p = productById('sg05');
  const before = curve(p);
  // Positive tilt lifts the front and lowers the back, pivoting between the two spread months.
  const after = before.map((x, m) => x - tilt * (m - 1.5));
  const entry = before[1] - before[2];
  const now = after[1] - after[2];
  return (
    <Playground
      controls={
        <>
          <Slider label="Curve tilt (front up / back down)" value={tilt} min={-6} max={6} step={0.5} onChange={setTilt} format={(v) => `${v > 0 ? '+' : ''}${v} $/mt per month`} />
          <Slider label="Spread size" value={qty} min={1000} max={10000} step={1000} onChange={setQty} format={(v) => `${v.toLocaleString('en-US')} mt`} />
          <p className="muted">We BUY the {MONTHS[1]}/{MONTHS[2]} spread: buy {MONTHS[1]}, sell {MONTHS[2]}.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Spread at entry', value: `${px(entry)} $/mt` },
          { label: 'Spread now', value: `${px(now)} $/mt` },
          { label: 'P&L', value: usd((now - entry) * qty) },
          { label: 'Flat-price exposure', value: '0 mt', hint: `+${qty} ${MONTHS[1]}, −${qty} ${MONTHS[2]}` },
        ]}
      />
      <Chart data={[line(MONTHS, before, 'Curve at entry', { mode: 'lines+markers' }), line(MONTHS, after, 'Curve now', { mode: 'lines+markers', line: { dash: 'dash' } })]} y="Sing 0.5% ($/mt)" height={280} />
    </Playground>
  );
}

function Hi5() {
  const [vlsfo, setVlsfo] = useState(520);
  const [hsfo, setHsfo] = useState(420);
  const [burn, setBurn] = useState(50);
  const [capex, setCapex] = useState(3);
  const hi5 = vlsfo - hsfo;
  const perYear = hi5 * burn * 300;
  return (
    <Playground
      controls={
        <>
          <Slider label="VLSFO" value={vlsfo} min={400} max={700} step={5} onChange={setVlsfo} format={(v) => `$${v}/mt`} />
          <Slider label="HSFO" value={hsfo} min={300} max={600} step={5} onChange={setHsfo} format={(v) => `$${v}/mt`} />
          <Slider label="Ship burns" value={burn} min={10} max={150} step={5} onChange={setBurn} format={(v) => `${v} mt/day`} />
          <Slider label="Scrubber cost" value={capex} min={1} max={8} step={0.5} onChange={setCapex} format={(v) => `$${v}m`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'Hi-5', value: `$${hi5}/mt` },
          { label: 'Saving per year (300 days at sea)', value: usd(perYear) },
          { label: 'Payback', value: perYear > 0 ? `${px((capex * 1e6) / perYear, 1)} years` : 'never' },
        ]}
      />
    </Playground>
  );
}

function EastWest() {
  const [sg, setSg] = useState(520);
  const [rdm, setRdm] = useState(480);
  const [freight, setFreight] = useState(30);
  const ew = sg - rdm;
  return (
    <Playground
      controls={
        <>
          <Slider label="Singapore 0.5%" value={sg} min={420} max={650} step={5} onChange={setSg} format={(v) => `$${v}/mt`} />
          <Slider label="Rotterdam 0.5%" value={rdm} min={420} max={650} step={5} onChange={setRdm} format={(v) => `$${v}/mt`} />
          <Slider label="Freight + costs West→East" value={freight} min={10} max={70} step={1} onChange={setFreight} format={(v) => `$${v}/mt`} />
        </>
      }
    >
      <Stats
        items={[
          { label: 'East–West spread', value: `$${ew}/mt` },
          { label: 'Arbitrage margin', value: `$${ew - freight}/mt`, hint: ew - freight > 0 ? 'arb open: ship West → East' : 'arb closed' },
        ]}
      />
    </Playground>
  );
}

export default function Spreads() {
  const brent = productById('brent').front;
  const fuels = products.filter((p) => p.unit === '$/mt');
  return (
    <article>
      <LessonHeader id="spreads" />

      <Section title="1. Why spreads matter more than flat price">
        <InPlainWords>
          <p>
            A well-hedged physical book has little <em>flat-price</em> exposure left. What remains are <em>spreads</em>: differences between
            two prices. January vs February (time), VLSFO vs HSFO (quality), Singapore vs Rotterdam (location), fuel vs crude (crack). Spreads
            are smaller and move less than flat price, but they are where a physical business earns and loses its margin.
          </p>
        </InPlainWords>
      </Section>

      <Section title="2. Time spreads">
        <p>
          A <Term name="Time spread">time spread</Term> is one month minus another. Buying the Jan/Feb spread = buy Jan, sell Feb. Net
          flat-price exposure: zero. It profits if January rises relative to February, i.e. the curve becomes more{' '}
          <Term name="Backwardation">backwardated</Term>. Hedgers use spreads to move exposure between months when a cargo slips.
        </p>
        <TimeSpread />
        <TryThis
          items={[
            'Tilt the curve so the front rises: the bought spread gains. That is a market getting tighter.',
            'A cargo’s B/L moves from January to February (Module 2). Which spread do you trade to move the hedge, and in which direction?',
          ]}
        />
        <Example title="Rolling a hedge with a spread">
          <p>
            You bought 3,000 mt of January swaps to hedge a purchase. The cargo slips to February. Your hedge is now in the wrong month: sell
            the Jan/Feb spread (sell Jan, buy Feb) for 3,000 mt. One trade, one price, and the flat price was never touched.
          </p>
        </Example>
      </Section>

      <Section title="3. Quality: the Hi-5">
        <p>
          The <Term name="Hi-5">Hi-5</Term> is VLSFO minus HSFO. It drives the economics of <Term name="Scrubber">scrubbers</Term> and which
          grades customers buy. A supplier holding HSFO stock while selling VLSFO can hedge the difference with a Hi-5 spread swap.
        </p>
        <Hi5 />
      </Section>

      <Section title="4. Location: East–West">
        <p>
          The <Term name="East–West spread">East–West spread</Term> compares the same fuel in Singapore and Rotterdam. When it is wider than
          the cost of shipping fuel from West to East, cargoes flow East until the gap closes. A supplier sourcing in one hub and selling in
          another has East–West exposure even if each leg is “hedged” in its own hub.
        </p>
        <EastWest />
      </Section>

      <Section title="5. Cracks">
        <p>
          A <Term name="Crack spread">crack</Term> is a product price minus crude, in $/bbl. It shows what refining a barrel into that
          product is worth. Fuel oil cracks are usually negative (residue is worth less than crude); gasoil cracks positive. Hedging a
          product with Brent leaves crack exposure.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Product</th><th>$/mt</th><th>bbl/mt</th><th>$/bbl</th><th>Crack vs Brent ${brent}</th></tr></thead>
            <tbody>
              {fuels.map((p) => (
                <tr key={p.id}>
                  <td>{p.short}</td>
                  <td>{p.front}</td>
                  <td>{p.bblPerMt}</td>
                  <td>{px(p.front / p.bblPerMt)}</td>
                  <td className={crack(p.front, p.bblPerMt, brent) >= 0 ? 'pos' : 'neg'}>{px(crack(p.front, p.bblPerMt, brent))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <MentalDrill kinds={['crack', 'convert']} />
        <OnTheJob>
          “Monitoring relevant oil and derivatives markets” in practice means knowing, each morning, where Brent, the main cracks, the Hi-5,
          the front time spreads and the East–West are, and what moved them.
        </OnTheJob>
      </Section>

      <Takeaways
        items={[
          'Hedged books are left with spread exposure: time, quality, location and crack.',
          'A time spread trade has zero flat-price exposure; it moves exposure between months.',
          'Hi-5 = VLSFO − HSFO drives scrubber economics; East–West vs freight drives cargo flows.',
          'Cracks are computed in $/bbl after converting the product with its bbl/mt factor.',
        ]}
      />
      <InterviewCorner id="spreads" />
      <Quiz
        questions={[
          { q: 'You bought the Feb/Mar spread. Feb rises $5, Mar rises $2. Per mt you…', options: ['gain $3', 'lose $3', 'gain $7'], answer: 0, why: 'Long Feb (+5), short Mar (−2): +3.' },
          { q: 'Sing 0.5% $520, Rdam 0.5% $480, freight $45/mt. The West→East arb is…', options: ['open', 'closed'], answer: 1, why: '40 < 45: shipping costs more than the spread.' },
          { q: 'A cargo moves from March to April pricing. You were hedged with March swaps. Trade:', options: ['buy Mar/Apr spread', 'sell Mar/Apr spread', 'sell more March'], answer: 1, why: 'You bought March swaps; selling the Mar/Apr spread sells March and buys April, moving the hedge.' },
        ]}
      />
      <LessonFooter id="spreads" />
    </article>
  );
}
