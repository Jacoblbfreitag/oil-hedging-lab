import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Toggle } from '../components/Controls';
import { MentalDrill } from '../components/MentalDrill';
import { Example, InterviewCard, LessonFooter, LessonHeader, Note, OnTheJob, Section, Takeaways, TryThis } from '../components/Lesson';
import { extraTopics, interviewQuestions } from '../data/interview';
import { lessons } from '../lessons';

const topicLabel = (id: string) => extraTopics[id] ?? lessons.find((l) => l.id === id)?.title ?? id;

const adLines: [string, string, string][] = [
  ['Learning to structure and execute hedges using swaps, futures and customised financial products', 'Choose the instrument, month and size; trade it through a broker or screen; quote fixed prices, caps and collars to customers', '/hedging'],
  ['Analysing physical flows, market data and price exposure and translating your findings into practical hedging strategies', 'Turn pricing clauses, B/L dates and volumes into an exposure ladder, then into a short list of trades', '/exposure'],
  ['Handling daily pricing and hedging requests from OneBook, Sourcing and the physical trading unit', 'Read a request, say the exposure, quote or hedge it within minutes, confirm back', '/desk'],
  ['Analysing hedging book exposure and managing risk on a daily basis', 'Exposure report, limits, P&L explain, VaR, pricing out, rolling hedges between months', '/risk'],
  ['Recording and validating trades and maintaining accurate exposure data', 'Ticket checks, reconciliation against recaps and clearer statements, fixing breaks', '/desk'],
  ['Monitoring relevant oil and derivatives markets and communicating key developments', 'Brent, cracks, Hi-5, time spreads, East–West, inventories, hub sales; a five-line morning note', '/spreads'],
  ['Helping improve analytical tools, reporting and processes', 'Excel (SUMIFS, pivots), later Python or SQL; automate a report you produce by hand', '/desk'],
  ['Strong numerical skills; experience with Excel is an advantage; prior oil-market experience is not required', 'Fast, accurate desk arithmetic: $/bbl ↔ $/mt, lots, swap P&L, averages', '/products'],
];

const STORAGE_KEY = 'ohdl-checklist-v1';
const checklistItems = [
  'Can explain in two minutes why a physical oil supplier hedges, with a numeric example (Module 0)',
  'Can name HSFO, VLSFO, MGO, the main hubs and the assessments, and explain IMO 2020 and the Hi-5 (Module 1)',
  'Can convert $/bbl ↔ $/mt in my head for HSFO, VLSFO and gasoil (Module 1)',
  'Can say long or short, and in which month, for any pricing clause (Module 2)',
  'Can build an exposure ladder from five deals on paper (Module 2)',
  'Can explain contango, backwardation, cash-and-carry and margin calls (Module 3)',
  'Can price a swap strip from a curve and value a swap half-way through its month (Module 4)',
  'Can name timing, basis and volume risk with bunker examples, and compute h* (Module 5)',
  'Can explain time spreads, the Hi-5, East–West and cracks with numbers (Module 6)',
  'Can build a fixed-price offer and explain caps, collars and why APOs are cheap (Module 7)',
  'Can explain VaR, its limits, and what an unexplained P&L means (Module 8)',
  'Can list the ticket checks and walk through a reconciliation break (Module 9)',
  'Know today’s Brent, gasoil and a fuel oil price, the curve shape and one reason for the latest move',
  'Scored 10+ with no mistakes in the 90-second drill below, three days running',
  'Have three STAR stories: an error I owned, working under time pressure, explaining numbers to a non-specialist',
];

function loadChecks(): boolean[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as boolean[]) : [];
    return checklistItems.map((_, i) => Boolean(parsed[i]));
  } catch {
    return checklistItems.map(() => false);
  }
}

export default function Career() {
  const [checks, setChecks] = useState<boolean[]>(() => checklistItems.map(() => false));
  useEffect(() => setChecks(loadChecks()), []);
  const toggleCheck = (i: number) =>
    setChecks((c) => {
      const next = c.map((v, j) => (j === i ? !v : v));
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        /* storage unavailable: the checklist still works for this visit */
      }
      return next;
    });

  const [topic, setTopic] = useState('all');
  const [level, setLevel] = useState<'all' | 'core' | 'stretch'>('all');
  const [query, setQuery] = useState('');
  const shown = useMemo(
    () => interviewQuestions.filter((q) => (topic === 'all' || q.topic === topic) && (level === 'all' || q.level === level) && (!query || (q.q + ' ' + q.a).toLowerCase().includes(query.toLowerCase()))),
    [topic, level, query],
  );
  const [drill, setDrill] = useState<number | null>(null);
  const nextDrill = () =>
    setDrill((d) => {
      if (shown.length <= 1) return 0;
      let k = Math.floor(Math.random() * shown.length);
      if (k === d) k = (k + 1) % shown.length;
      return k;
    });
  const topics = [...lessons.map((l) => l.id), ...Object.keys(extraTopics)].filter((t) => interviewQuestions.some((q) => q.topic === t));

  return (
    <article>
      <LessonHeader id="career" />

      <Section title="1. The role, decoded">
        <p>
          The ad (a junior derivatives trader for physical hedging, in an internal risk management team in Copenhagen) lists its tasks in
          general words. Here is what each line means in practice and where this course covers it.
        </p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th className="wrap">The ad says</th><th className="wrap">In practice</th><th>Study</th></tr></thead>
            <tbody>
              {adLines.map(([a, b, path]) => (
                <tr key={a}>
                  <td className="wrap">{a}</td>
                  <td className="wrap">{b}</td>
                  <td><Link to={path}>Module {lessons.find((l) => l.path === path)?.number}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Note title="What the ad tells you about what they value">
          “Prior oil-market experience is not required” and “we value potential, curiosity and the motivation to learn”: they expect to teach
          you the market. What they test is whether you are numerate, careful, structured and able to explain a hedge clearly to a commercial
          colleague. Show that you have already started learning (this course is evidence), and that you are precise.
        </Note>
      </Section>

      <Section title="2. What the process probably looks like">
        <p className="muted">Typical for junior trading and risk roles; the actual steps vary by company, so ask the recruiter.</p>
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Stage</th><th className="wrap">What they test</th><th className="wrap">How to prepare</th></tr></thead>
            <tbody>
              <tr><td>Application</td><td className="wrap">Quantitative degree, interest in commodities and derivatives, attention to detail</td><td className="wrap">One-page CV; mention your thesis and these course projects; a short, specific cover letter on why physical hedging</td></tr>
              <tr><td>Tests</td><td className="wrap">Numerical reasoning, sometimes a logic or Excel test</td><td className="wrap">The drill below; practise percentages, unit conversions and weighted averages</td></tr>
              <tr><td>First interview</td><td className="wrap">Motivation, understanding of the role, communication</td><td className="wrap">Your “why this role” story; explain hedging with the Module 0 example</td></tr>
              <tr><td>Technical / case</td><td className="wrap">A small hedging case: “here are three deals, what is the exposure and how do you hedge it?”</td><td className="wrap">Modules 2, 4 and 5; talk through sign, month, size and residual risk out loud</td></tr>
              <tr><td>Team meeting</td><td className="wrap">Fit with a small team; how you handle detail and pressure</td><td className="wrap">STAR stories; good questions for them (below)</td></tr>
            </tbody>
          </table>
        </div>
        <OnTheJob>
          In a case, the structure matters more than speed: 1) state the exposure with sign and month, 2) choose the instrument and size, 3)
          name what is left (timing, basis, volume), 4) say how you would book and check it.
        </OnTheJob>
      </Section>

      <Section title="3. The numeracy drill">
        <p>A 90-second round across all question types. Type answers and press Enter; 25k works. Do one round every day for a week before the interview.</p>
        <MentalDrill seconds={90} />
        <TryThis
          items={[
            'Say the working out loud while you answer: “5,000 mt times $7 is 35k, we are long and it went up, so plus 35k”.',
            'Turn off everything except “Buy or sell the hedge?” and get ten in a row right.',
          ]}
        />
      </Section>

      <Section title="4. Skills checklist">
        <p className="muted">Ticks are saved in this browser only.</p>
        <ul className="checklist">
          {checklistItems.map((item, i) => (
            <li key={item}>
              <input type="checkbox" id={`chk-${i}`} checked={checks[i]} onChange={() => toggleCheck(i)} />
              <label htmlFor={`chk-${i}`}>{item}</label>
            </li>
          ))}
        </ul>
        <p>
          <strong>{checks.filter(Boolean).length} / {checklistItems.length}</strong> done.
        </p>
      </Section>

      <Section title="5. Interview question bank">
        <p>All {interviewQuestions.length} questions from the course. Answer out loud, in under a minute, before revealing the model answer. Use the drill to get them in random order.</p>
        <div className="career-filters">
          <select value={topic} onChange={(e) => { setTopic(e.target.value); setDrill(null); }} aria-label="Filter by topic" className="search" style={{ flex: '0 1 280px', minWidth: 0 }}>
            <option value="all">All topics</option>
            {topics.map((t) => <option key={t} value={t}>{topicLabel(t)}</option>)}
          </select>
          <Toggle value={level} onChange={(v) => { setLevel(v); setDrill(null); }} options={[{ value: 'all', label: 'All' }, { value: 'core', label: 'First round' }, { value: 'stretch', label: 'Stretch' }]} />
          <input className="search" type="search" placeholder="Search questions…" value={query} onChange={(e) => { setQuery(e.target.value); setDrill(null); }} />
          <button type="button" className="button" onClick={nextDrill} disabled={shown.length === 0}>
            {drill === null ? 'Start a drill' : 'Next random question'}
          </button>
          {drill !== null && <button type="button" className="link-button" onClick={() => setDrill(null)}>Show all</button>}
        </div>
        {shown.length === 0 && <p className="muted">No questions match.</p>}
        {drill !== null && shown[drill] ? (
          <InterviewCard key={shown[drill].q} q={shown[drill].q} a={shown[drill].a} level={shown[drill].level} topicLabel={topicLabel(shown[drill].topic)} />
        ) : (
          shown.map((x) => <InterviewCard key={x.q} q={x.q} a={x.a} level={x.level} topicLabel={topicLabel(x.topic)} />)
        )}
      </Section>

      <Section title="6. A four-week plan">
        <div className="table-wrap">
          <table className="data">
            <thead><tr><th>Week</th><th className="wrap">Learn</th><th className="wrap">Do</th></tr></thead>
            <tbody>
              <tr><td>1</td><td className="wrap"><Link to="/basics">Modules 0</Link>–<Link to="/exposure">2</Link></td><td className="wrap">Daily drill; start a levels log every morning (Brent, gasoil, a Singapore fuel price, curve shape); build the exposure ladder in Excel</td></tr>
              <tr><td>2</td><td className="wrap"><Link to="/futures">Modules 3</Link>–<Link to="/hedging">5</Link></td><td className="wrap">Explain a swap hedge of a fixed-price sale to a friend in two minutes; do the Module 5 hedge-ratio exercise on real price data if you can get it</td></tr>
              <tr><td>3</td><td className="wrap"><Link to="/spreads">Modules 6</Link>–<Link to="/risk">8</Link></td><td className="wrap">Write three morning notes; follow one bunker-market news source daily; price a cap and a collar and explain them</td></tr>
              <tr><td>4</td><td className="wrap"><Link to="/desk">Module 9</Link> and the question bank</td><td className="wrap">Twenty requests in the Module 9 request desk with clean tickets; mock interviews with the drill above; research the company and its team</td></tr>
            </tbody>
          </table>
        </div>
        <Example title="Good questions to ask them">
          <ul style={{ margin: '4px 0 0', paddingLeft: 20 }}>
            <li>What is OneBook, and how does the hedging team work with it day to day?</li>
            <li>Which benchmarks and instruments make up most of the hedging book: swaps, futures, options?</li>
            <li>How do you handle exposure from pricing windows whose dates are not yet known?</li>
            <li>What does a junior own after three and after twelve months?</li>
            <li>Which tools and systems does the team use, and what would you most like to improve?</li>
          </ul>
        </Example>
        <Note title="Use your own work">
          Your economics background, a quantitative thesis, and the labs you have built are good talking points. Be ready to explain one thing
          you built and one thing it taught you about hedging, in plain words, in under a minute.
        </Note>
      </Section>

      <Takeaways
        items={[
          'Every line of the ad maps to a concrete task: exposure, hedging, requests, risk reports, booking, market monitoring.',
          'They will teach you oil; they test numeracy, precision, structure and communication.',
          'For any case: exposure (sign, month, size) → hedge → residual risk → booking and checks.',
          'Practise desk arithmetic daily and know today’s market with one reason for the latest move.',
        ]}
      />
      <LessonFooter id="career" />
    </article>
  );
}
