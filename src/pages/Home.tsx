import { Link } from 'react-router-dom';
import { lessons } from '../lessons';

export function Home() {
  return (
    <div className="home">
      <header className="hero">
        <h1>Oil Hedging Desk Lab</h1>
        <p>
          An interactive course for anyone starting as a junior hedger in a physical oil business, written with a bunker-fuel supplier in
          mind. It starts with why a physical supplier needs a hedging desk at all, then follows the work: reading pricing clauses, building the
          exposure ladder, hedging with futures and monthly average swaps, managing basis, timing and volume risk, quoting fixed prices, caps
          and collars to customers, running the book’s daily risk, and booking every trade correctly. Every model is built from scratch in this
          app’s code, every idea comes with something you can push around, and every module ends with the interview questions it prepares you
          for.
        </p>
      </header>

      <section className="section">
        <h2>How to use this</h2>
        <ol className="how">
          <li>
            <strong>Start with <Link to="/basics">Module 0</Link>.</strong> It explains, with one worked example, why a supplier earning $8/mt
            cannot afford to ignore a $30/mt price move.
          </li>
          <li>
            <strong>Spend most time on <Link to="/exposure">Module 2</Link>.</strong> Turning physical deals into an exposure ladder is the core
            skill of the job; every later module builds on it.
          </li>
          <li>
            <strong>Go in order.</strong> Modules 1–4 are the market and the instruments, 5–7 are building hedges and customer products, 8–9 are
            the daily routine of risk and trade capture, and Module 10 turns it into an interview.
          </li>
          <li>
            <strong>Do the arithmetic yourself.</strong> Unit conversions, lots and swap P&amp;L come up all day. Use the drills in{' '}
            <Link to="/products">Module 1</Link> and <Link to="/career">Module 10</Link>, and answer twenty requests in{' '}
            <Link to="/desk">Module 9</Link>.
          </li>
          <li>
            <strong>Forgot a term?</strong> Hover any underlined word, or open the <Link to="/glossary">glossary</Link>.
          </li>
        </ol>
      </section>

      <section className="section">
        <h2>Modules</h2>
        <div className="cards">
          {lessons.map((l) => (
            <Link key={l.id} to={l.path} className="card">
              <div className="card-num">Module {l.number}</div>
              <div className="card-title">{l.title}</div>
              <div className="card-summary">{l.summary}</div>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>Map of the course</h2>
        <div className="roadmap">
          <div><strong>The business</strong><span>Physical margin · price risk · what a hedge is · the teams around the desk</span></div>
          <div><strong>The market</strong><span>HSFO · VLSFO · MGO · IMO 2020 · hubs · assessments · $/bbl ↔ $/mt</span></div>
          <div><strong>Exposure</strong><span>Pricing clauses · long and short · the ladder · pricing out · B/L windows</span></div>
          <div><strong>Instruments</strong><span>Futures · curves · margin · monthly average swaps · strips · balmo</span></div>
          <div><strong>Hedging</strong><span>Timing, basis and volume risk · hedge ratios · spreads · fixed prices, caps and collars</span></div>
          <div><strong>The routine</strong><span>Exposure report · limits · P&amp;L explain · VaR · tickets · reconciliation · market notes</span></div>
          <div><strong>Getting the job</strong><span>The ad decoded · case structure · numeracy drill · {`30+`} interview questions</span></div>
        </div>
        <p className="muted">
          Recommended companion reading: John C. Hull, <em>Options, Futures, and Other Derivatives</em> (chapters on futures hedging and swaps);
          Helyette Geman, <em>Commodities and Commodity Derivatives</em>; the exchange’s contract specifications for the swaps and futures you
          will use; and the IMO’s pages on the 2020 sulphur limit. Sibling apps:{' '}
          <a href="https://jacoblbfreitag.github.io/energy-commodities-lab/">Energy &amp; Commodities Lab</a> for more models and{' '}
          <a href="https://jacoblbfreitag.github.io/rates-options-lab/">Rates Options Lab</a> for option pricing.
        </p>
      </section>
    </div>
  );
}
