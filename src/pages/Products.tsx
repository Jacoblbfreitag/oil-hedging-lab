import { useState } from 'react';
import { Chart, linspace, line } from '../components/Chart';
import { TexBlock } from '../components/Formula';
import { Playground, px, Slider, Stats } from '../components/Controls';
import { CodeRef, Example, InPlainWords, InterviewCorner, LessonFooter, LessonHeader, Note, OnTheJob, Quiz, Section, Symbols, Takeaways, Term, TryThis } from '../components/Lesson';
import { MentalDrill } from '../components/MentalDrill';
import { products, productById } from '../data/market';
import { bblPerMtFromDensity, crack, perBblToPerMt, perMtToPerBbl } from '../models/units';

function Converter() {
  const [density, setDensity] = useState(991);
  const [pricePerMt, setPricePerMt] = useState(420);
  const factor = bblPerMtFromDensity(density);
  const brent = productById('brent').front;
  const dens = linspace(820, 1010, 40);
  return (
    <Playground
      controls={
        <>
          <Slider label="Density at 15°C" value={density} min={820} max={1010} step={1} onChange={setDensity} format={(v) => `${v} kg/m³`} />
          <Slider label="Product price" value={pricePerMt} min={300} max={900} step={5} onChange={setPricePerMt} format={(v) => `$${v}/mt`} />
          <p className="muted">Gasoil ≈ 845 kg/m³, VLSFO ≈ 970, HSFO 380 ≈ 990. Brent is ${brent}/bbl here.</p>
        </>
      }
    >
      <Stats
        items={[
          { label: 'Barrels per tonne', value: px(factor, 3) },
          { label: 'Price in $/bbl', value: px(perMtToPerBbl(pricePerMt, factor)) },
          { label: 'Crack vs Brent', value: `${px(crack(pricePerMt, factor, brent))} $/bbl`, hint: 'product $/bbl − Brent' },
        ]}
      />
      <Chart data={[line(dens, dens.map(bblPerMtFromDensity), 'bbl per mt')]} x="Density (kg/m³)" y="Barrels per tonne" height={280} />
    </Playground>
  );
}

export default function Products() {
  const brent = productById('brent');
  return (
    <article>
      <LessonHeader id="products" />

      <Section title="1. From crude to bunkers">
        <InPlainWords>
          <p>
            A refinery boils crude oil and separates it by weight. Light parts become petrol and jet fuel; the middle becomes diesel and{' '}
            <Term name="MGO">gasoil</Term>; the heavy residue at the bottom becomes fuel oil. Ships have burned that cheap heavy residue for a
            century: that is <Term name="HSFO">HSFO</Term>. Since <Term name="IMO 2020">IMO 2020</Term> most ships must burn fuel with at
            most 0.5% sulphur, <Term name="VLSFO">VLSFO</Term>, a blend of cleaner residues and distillates, unless they have a{' '}
            <Term name="Scrubber">scrubber</Term>.
          </p>
        </InPlainWords>
        <div className="table-wrap">
          <table className="data">
            <thead>
              <tr><th>Product</th><th>Unit</th><th>Front level*</th><th>bbl/mt*</th><th className="wrap">Main hedge</th></tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p.id}>
                  <td>{p.name}</td>
                  <td>{p.unit}</td>
                  <td>{p.front}</td>
                  <td>{p.bblPerMt}</td>
                  <td className="wrap">{p.benchmark}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          *Illustrative levels used throughout the course, not live prices. Conversion factors are typical values; the true factor depends
          on the density of the actual cargo. Lot sizes per ICE product pages (Brent 1,000 bbl, Low Sulphur Gasoil 100 mt, Singapore fuel
          oil swaps 1,000 mt with 100 mt minis): always check the current rulebook.
        </p>
      </Section>

      <Section title="2. Where prices come from: hubs and assessments">
        <p>
          Bunkers are sold in hundreds of ports, but prices are anchored to a few <Term name="Hub">hubs</Term>: Singapore (the largest
          bunkering port), Rotterdam and the wider <Term name="ARA">ARA</Term> region, and Fujairah. Each day price reporting agencies
          publish a <Term name="Price assessment">price assessment</Term> for each product at each hub, e.g. “Singapore Marine Fuel 0.5%”
          or “Rotterdam 3.5% barges”, based on trades, bids and offers in a closing window.
        </p>
        <p>
          Physical contracts say things like “price = average of the Platts Singapore 0.5% assessment for March, plus $12/mt”. Swaps settle
          on the same assessment. That is why swaps are the natural hedge: they pay exactly the number the physical contract uses.
        </p>
        <OnTheJob>
          Learn the names of the assessments your book uses and when each one is published (Singapore in the Asian afternoon, Europe in the
          London afternoon). Exposure prices out when the assessment comes out, so that time sets the rhythm of your day.
        </OnTheJob>
      </Section>

      <Section title="3. Barrels and tonnes">
        <p>
          Crude is priced per barrel, fuels per tonne. A tonne of a heavy product takes up less space than a tonne of a light one, so it
          holds fewer barrels:
        </p>
        <TexBlock>{String.raw`P_{\$/\text{mt}} = P_{\$/\text{bbl}} \times f, \qquad f = \frac{1000/\rho}{0.158987}`}</TexBlock>
        <Symbols
          items={[
            [String.raw`P_{\$/\text{mt}}`, 'price per metric tonne'],
            [String.raw`P_{\$/\text{bbl}}`, 'price per barrel'],
            ['f', 'barrels per tonne (bbl/mt)'],
            [String.raw`\rho`, 'density in kg/m³ at 15°C; one tonne fills 1000/ρ cubic metres'],
            ['0.158987', 'cubic metres in one barrel'],
          ]}
        />
        <Example>
          <p>
            Brent ${brent.front}/bbl × 7.53 ≈ ${px(perBblToPerMt(brent.front, 7.53), 0)}/mt. Singapore 380 at $420/mt ÷ 6.35 ≈ $
            {px(420 / 6.35)}/bbl, which is ${px(70 - 420 / 6.35)} below Brent: heavy fuel oil usually trades below crude, a negative{' '}
            <Term name="Crack spread">crack</Term>.
          </p>
        </Example>
        <Converter />
        <TryThis
          items={[
            'Slide density from 990 (HSFO) to 845 (gasoil). The factor rises from about 6.35 to about 7.45.',
            'At $420/mt, how much does the $/bbl price change if you use 6.5 instead of 6.35? That gap is why the factor in a contract matters.',
            'Find the price in $/mt at which HSFO’s crack is zero against Brent at $70.',
          ]}
        />
        <Note title="Why this is the first drill">
          Mixing $/bbl and $/mt, or tonnes and lots, is one of the most common and most expensive booking errors. A swap booked at 66 instead
          of 420 shows a huge, fake P&amp;L. Module 9’s ticket checker catches it; better to catch it in your head first.
        </Note>
        <MentalDrill kinds={['convert', 'crack']} />
        <CodeRef file="src/models/units.ts" />
      </Section>

      <Section title="4. IMO 2020 and the spreads it created">
        <p>
          Before 2020 HSFO was the default marine fuel. After 2020 demand moved to VLSFO and gasoil, and the price gap between VLSFO and
          HSFO, the <Term name="Hi-5">Hi-5</Term>, jumped. A wide Hi-5 pays shipowners to install scrubbers; as more do, HSFO demand
          recovers and the spread narrows. Module 6 shows how the desk trades these spreads.
        </p>
        <Chart
          data={[
            { x: products.filter((p) => p.unit === '$/mt').map((p) => p.short), y: products.filter((p) => p.unit === '$/mt').map((p) => p.front), type: 'bar', name: '$/mt' },
          ]}
          y="Front-month level ($/mt, illustrative)"
          height={280}
        />
      </Section>

      <Takeaways
        items={[
          'Marine fuels: HSFO (3.5% S, needs a scrubber), VLSFO (0.5% S, the main grade since IMO 2020) and MGO/gasoil.',
          'Physical contracts and swaps both reference daily price assessments at hubs: Singapore, Rotterdam/ARA, Fujairah.',
          '$/mt = $/bbl × barrels per tonne; heavy fuel ≈ 6.35, VLSFO ≈ 6.5, gasoil ≈ 7.45, Brent ≈ 7.5.',
          'Unit errors are a classic, expensive mistake: always say the unit out loud.',
        ]}
      />
      <InterviewCorner id="products" />
      <Quiz
        questions={[
          { q: 'Which fuel may a ship without a scrubber burn outside emission control areas after IMO 2020?', options: ['HSFO 3.5%', 'VLSFO 0.5%', 'Either'], answer: 1, why: 'The sulphur cap is 0.5% unless exhaust is cleaned by a scrubber.' },
          { q: 'Which has more barrels per tonne?', options: ['HSFO', 'Gasoil'], answer: 1, why: 'Gasoil is lighter (less dense), so a tonne fills more barrels.' },
          { q: 'Fuel oil $420/mt at 6.35 bbl/mt, Brent $70. The crack is about…', options: ['+$4/bbl', '−$4/bbl', '−$350/mt'], answer: 1, why: '420 / 6.35 = 66.1; 66.1 − 70 ≈ −3.9 $/bbl.' },
        ]}
      />
      <LessonFooter id="products" />
    </article>
  );
}
