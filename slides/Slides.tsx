// Team Plan A · ThinkAloud 2026 · GE HealthCare case — 3 slides as React components (static render → WeasyPrint PDF).
import type { ReactNode } from 'react';

const TEAM = <div className="team">Team <b>Plan A</b> · Aman Banthia · Vidhi</div>;

function Top({ q, text }: { q: string; text: string }) {
  return <div className="top"><div className="qtag"><span className="qnum">{q}</span><span className="qtext">“{text}”</span></div>{TEAM}</div>;
}
function Frame({ children, n, src }: { children: ReactNode; n: number; src: string }) {
  return (
    <section className="slide">
      <div className="stripe" /><div className="blob b1" /><div className="blob b2" />
      {children}
      <div className="foot"><span className="src">{src}</span><span>ThinkAloud 2026 · GE HealthCare · Team Plan A · {n}/3</span></div>
    </section>
  );
}
const Icon = ({ d, bg = '#5b2c8f' }: { d: string; bg?: string }) => (
  <svg width="56" height="56" viewBox="0 0 56 56"><rect width="56" height="56" rx="16" fill={bg} /><path d={d} fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

/* ---------------- Slide 1 ---------------- */
const EVENTS = [
  { d: 'Apr 2025', s: 'US · White House', t: 'Reciprocal tariffs under IEEPA', h: 'All SBUs · US imports' },
  { d: 'Apr 2025', s: 'China · MOFCOM', t: 'Export licence on 7 rare earths incl. gadolinium', h: 'Risk to PDx MRI contrast', hot: true },
  { d: 'Jun 2025', s: 'EU · IPI', t: 'Chinese devices limited in EU tenders > €5M', h: 'China-made AIS → EMEA' },
  { d: 'Jul 2025', s: 'China · MOF', t: 'EU-origin devices limited in tenders > RMB 45M', h: 'EU-made AIS → China', hot: true },
  { d: 'Sep 2025', s: 'US · BIS', t: 'Sec. 232 probe on devices & consumables (open)', h: 'All US-bound flows' },
  { d: 'Dec 2025', s: 'EU Commission', t: 'MDR / IVDR revision proposed', h: 'EU certification' },
  { d: 'Feb 2026', s: 'US Supreme Court', t: 'IEEPA tariffs struck down → 10% Sec. 122 tariff', h: 'Landed cost, re-plan' },
  { d: 'Feb 2026', s: 'US FDA', t: 'QMSR (ISO 13485-aligned) takes effect', h: 'Supplier change control' },
  { d: 'Apr 2026', s: 'US · Sec. 232', t: '100% default duty on patented drugs', h: 'PDx scope check' },
  { d: 'Jul–Sep 2026', s: 'US CBP', t: 'Filing guidance revised 3× in ~3 months', h: 'Customs codes', hot: true },
];
export function Slide1() {
  return (
    <Frame n={1} src="Sources: MOFCOM (4 Apr 2025); EU IPI & China MOF notices (Jun–Jul 2025, via CMS, Sidley); SPS Commerce on Sec. 232 (Oct 2026); MedTech Dive (Apr 2026); EC MDR/IVDR proposal (Dec 2025); FDA QMSR. Count & ranking: Team Plan A analysis.">
      <Top q="Q1" text="What are the key supply chain risks… and which are most critical to building a resilient and efficient supply chain?" />
      <h1>The most critical risk is now <em>the speed of rule change</em>: 10 material trade and regulatory shifts in 18 months hit GE HealthCare's Global and China regions</h1>
      <div className="ribbon">
        <div className="rline" />
        {EVENTS.map((e, i) => (
          <div key={i} className={`ev ${i % 2 ? 'dn' : 'up'} ${e.hot ? 'hot' : ''}`} style={{ left: `${i * 177}px` }}>
            <div className="dot" />
            <div className="card"><div className="d">{e.d}</div><div className="s">{e.s}</div><div className="t">{e.t}</div><div className="h">▸ {e.h}</div></div>
          </div>
        ))}
      </div>
      <div className="row3">
        <div className="stat"><div className="n">~7 wks</div><div className="l">between material rule changes that touch GE HealthCare's supply chain</div><div className="m">10 events, Apr 2025 – Sep 2026 (timeline above)</div></div>
        <div className="rank">
          <h3>Critical risks, ranked by patient impact × likelihood</h3>
          <div className="ri"><span className="no r">1</span><span className="tx"><b>Regulatory & trade volatility</b> — rules move faster than quarterly S&OP</span><span className="bar" style={{ width: 230 }} /><span className="tag">All SBUs · Global + China</span></div>
          <div className="ri"><span className="no r">2</span><span className="tx"><b>Single-source critical inputs</b> — Gd, Mo-99, helium, chips, detectors</span><span className="bar" style={{ width: 205 }} /><span className="tag">PDx · AIS</span></div>
          <div className="ri"><span className="no">3</span><span className="tx"><b>Service-parts availability</b> for a 10+ year installed base</span><span className="bar" style={{ width: 170, background: '#e39b14' }} /><span className="tag">AIS · PCS</span></div>
          <div className="ri"><span className="no">4</span><span className="tx"><b>Shelf-life & decay-limited supply</b> (contrast, isotopes)</span><span className="bar" style={{ width: 140, background: '#e39b14' }} /><span className="tag">PDx</span></div>
          <div className="ri"><span className="no" style={{ background: '#0f8b8d' }}>⚙</span><span className="tx"><b>Root cause: fragmented data</b> — each rule is re-analysed by hand in spreadsheets</span></div>
          <div className="also">Also tracked, lower ranked: logistics disruption · cyber & data governance · obsolescence · sustainability</div>
        </div>
        <div className="quotes">
          <h3>What practitioners say</h3>
          <div className="q"><span className="mk">“</span>You have this mosaic of tariffs that medical device manufacturers have to navigate.<small>Trade attorney, MedTech Dive, Apr 2026</small></div>
          <div className="q"><span className="mk">“</span>Leaders treat variables like tariffs… and political uncertainty as expected operating conditions.<small>KPMG, MedTech Dive, Apr 2026</small></div>
        </div>
      </div>
      <div className="sowhat"><span className="k">SO WHAT</span>Resilience now means re-deciding in hours, not re-planning every quarter, and with a record regulators can audit.</div>
    </Frame>
  );
}

/* ---------------- Slide 2 ---------------- */
const CASES = [
  { who: 'Medtronic', uc: 'AI demand & supply planning', big: '+10–15%', bl: 'forecast accuracy in ~2 years; 9 planning systems → 1, 1M SKUs on one data layer', rel: <><b>For GEHC:</b> PCS & ultrasound planning across Global Markets and China</>, ic: 'M14 40 L22 28 L30 34 L42 18 M36 18 L42 18 L42 24' },
  { who: 'GE HealthCare · OnWatch Predict', uc: 'Predictive maintenance at fleet scale', big: '>60% MR', bl: 'and ~58% CT less unplanned downtime (GEHC estimates)', rel: <><b>For GEHC:</b> already in-house; extend from uptime to <b>service-parts</b> planning</>, ic: 'M14 30 L20 30 L24 20 L30 38 L34 26 L42 26', bg: '#0f8b8d' },
  { who: 'Global retailer (McKinsey)', uc: 'Supply-chain digital twin', big: '>10%', bl: 'lower fulfilment + inventory-holding cost; 5% less air freight', rel: <><b>For GEHC:</b> AIS bills of materials; Global vs China network what-ifs</>, ic: 'M16 16 H40 V40 H16 Z M16 28 H40 M28 16 V40' },
  { who: 'Risk platforms (e.g., Everstream, Resilinc)', uc: 'Multi-tier supplier risk sensing', big: 'Earlier', bl: 'warning on sub-tier events from news, weather and trade data', rel: <><b>For GEHC:</b> sole-source Gd, Mo-99, helium, chips, detectors</>, ic: 'M28 14 A14 14 0 1 0 28.1 14 M28 22 V30 M28 34 V35', bg: '#e39b14' },
];
export function Slide2() {
  return (
    <Frame n={2} src="Sources: EY case study, Medtronic supply chain transformation; GE HealthCare OnWatch Predict page (vendor estimates); McKinsey, Creating value from AI and digital capabilities in logistics operations.">
      <Top q="Q2" text="How are leading companies… using AI to strengthen supply chain resilience beyond pilot implementations? What use cases have demonstrated measurable value?" />
      <h1>Leaders scale AI that <em>predicts</em> demand, failures and supplier risk with measurable value, but none of it <em>checks the rulebook</em>, so decisions still wait</h1>
      <div className="cards">
        {CASES.map((c) => (
          <div key={c.who} className="c2">
            <Icon d={c.ic} bg={c.bg} />
            <div className="who">{c.who}</div><div className="uc">{c.uc}</div>
            <div className="big">{c.big}</div><div className="bl">{c.bl}</div>
            <div className="rel">{c.rel}</div>
            <div className="chk"><span className="pill p-grn">✓ Predicts at scale</span><span className="pill p-red">✗ Checks the rulebook</span></div>
          </div>
        ))}
      </div>
      <div className="gap">
        <div className="gapl">
          <h3>The gap no one has closed: prediction without the rulebook</h3>
          <p><b>A forecast is not a decision.</b> None of these systems tests its answer against export licences, tariffs, tender limits or FDA / MDR re-qualification.</p>
          <p><b>So the bottleneck is people agreeing:</b> sourcing, regulatory, trade and medical affairs each re-run the numbers.</p>
          <p><b>And plain GenAI can't be trusted here:</b> it can invent a rule or a number, and a regulated company must show why it decided.</p>
        </div>
        <div className="gapr">
          <h3>What took these cases beyond pilots</h3>
          <span className="chip"><b>1</b> One KPI with a business owner</span><span className="chip"><b>2</b> Data foundation first (Medtronic: one data layer)</span>
          <span className="chip"><b>3</b> Human oversight & decision rights</span><span className="chip"><b>4</b> Output inside the planner's workflow</span>
          <span className="chip"><b>5</b> Governance: monitored, secure, auditable</span>
        </div>
      </div>
      <div className="sowhat"><span className="k">SO WHAT</span>GE HealthCare can lead by joining AI prediction and a written rulebook in one loop: a compliant decision the day a rule changes.</div>
    </Frame>
  );
}

/* ---------------- Slide 3 ---------------- */
const STEPS = [
  { c: 'ai', t: 'AI sense-making', d: 'LLM reads regulator notices, supplier mail, news → candidate facts', w: <span className="pill p-amb">AI · advisory</span> },
  { c: 'rl', t: 'Validation gate', d: 'Schema + domain rules drop invented facts; AI can never set a score', w: <span className="pill p-teal">Rules</span> },
  { c: 'rl', t: 'Predict & re-score', d: 'ML forecasts (demand, licence lead time, failures) + exposure graph → days of cover, option cards', w: <span className="pill p-teal">ML + rules</span> },
  { c: 'rl', t: 'Decision Charter', d: 'Human-written rules (cover floor, country cap, re-qualification, trade) enforced by a zero-AI critic & arbiter', w: <span className="pill p-teal">Zero LLM</span> },
  { c: 'hu', t: 'Human approval', d: 'Planner signs off; every step SHA-256 hash-chained and replayable', w: <span className="pill p-vio">Human</span> },
];
export function Slide3({ shot }: { shot: string | null }) {
  return (
    <Frame n={3} src="Built on Team Plan A's TRINETRA prototype (ET Hackathon). Dashboard rule events are real; network, volumes and costs are synthetic, not GE HealthCare data. KPI targets illustrative.">
      <Top q="Q3" text="Recommend AI-enabled supply chain opportunities GE HealthCare should prioritize to… anticipate disruptions and enable timely decision-making." />
      <h1>Prioritise <em>TRINETRA·MED</em>, an AI-assisted rules engine: AI anticipates, a deterministic rulebook decides what is allowed, a human approves</h1>
      <div className="s3">
        <div className="left3">
          {STEPS.map((s, i) => (
            <div key={s.t} className={`st ${s.c}`}><span className="n">{i + 1}</span><div><div className="tt">{s.t}</div><div className="dd">{s.d}</div></div><span className="who">{s.w}</span></div>
          ))}
          <div className="prio"><b>Why this first:</b> highest patient impact × data we already have × rules that change fastest. Prediction alone exists (Q2); the rulebook layer is the missing piece.</div>
          <div className="proof"><b>Why it holds up:</b> AI can't invent a rule or a score · every option cites its rule and evidence · the audit trail fits FDA QMSR / ISO 13485 records · Global and China data stay in region.</div>
          <div className="kpis">
            <div className="kp"><div className="v">&lt; 24 h</div><div className="l">rule change → approved plan</div><div className="i">ILLUSTRATIVE TARGET</div></div>
            <div className="kp"><div className="v">100%</div><div className="l">critical PDx SKUs at cover floor</div><div className="i">ILLUSTRATIVE TARGET</div></div>
            <div className="kp"><div className="v">100%</div><div className="l">non-compliant options blocked</div><div className="i">ILLUSTRATIVE TARGET</div></div>
          </div>
          <div className="road">
            <div className="ph3" style={{ background: '#5b2c8f' }}><div className="w">① 0–6 mo · PDx</div><div className="x">Rule-aware supply risk for Gd & isotope contrast</div></div>
            <div className="ph3" style={{ background: '#6d3fc0' }}><div className="w">② 6–12 mo · AIS + PCS</div><div className="x">Predictive service parts (OnWatch) + tariff rules</div></div>
            <div className="ph3" style={{ background: '#8a63c4' }}><div className="w">③ 12–24 mo · All SBUs</div><div className="x">Global vs China network what-ifs, one tower</div></div>
          </div>
        </div>
        <div>
          <div className="browser">
            <div className="bbar"><span className="bd" style={{ background: '#ff5f57' }} /><span className="bd" style={{ background: '#febc2e' }} /><span className="bd" style={{ background: '#28c840' }} /><span className="url">🔒 banthia14aman.github.io/plan-a-gehc-trinetra</span></div>
            {shot ? <img className="shot" src={shot} alt="TRINETRA·MED live dashboard" /> : <div className="ph">Live dashboard · banthia14aman.github.io/plan-a-gehc-trinetra</div>}
          </div>
          <div className="cap">Live demo: <b>https://banthia14aman.github.io/plan-a-gehc-trinetra/</b> · Code: <b>github.com/banthia14aman/plan-a-gehc-trinetra</b> · China's gadolinium export-licence rule re-scores MRI contrast supply; the critic blocks a non-compliant option.</div>
        </div>
      </div>
      <div className="sowhat s3b"><span className="k">SO WHAT</span>From pilot to scale with built-in governance: faster, compliant, auditable decisions, patient-critical supply first.</div>
    </Frame>
  );
}
