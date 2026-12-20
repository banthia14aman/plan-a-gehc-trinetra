import { useEffect, useMemo, useState } from 'react';
import MapView from './components/MapView';
import { CHARTER, EDGES, EVENTS, GATE_LABEL, NODES, type CharterArticle, type GateId } from './data/scenario';
import { arbitrate, criticize, generateOptions, plan, rescore } from './engine/rules';
import { AI_AUDIT, SAMPLES, validate } from './engine/intake';
import { chain, type AuditEntry } from './engine/audit';
import { boxFromLonLat } from './lib/geo';

const ym = (t: string) => t.slice(0, 7);
const VERDICT_LABEL = { approved: 'APPROVED', conditional: 'CONDITIONAL', blocked: 'BLOCKED' } as const;

export default function App({ initialAudit = [] }: { initialAudit?: AuditEntry[] }) {
  const [cursor, setCursor] = useState(EVENTS.length - 1);
  const [playing, setPlaying] = useState(false);
  const [charter, setCharter] = useState<CharterArticle[]>(CHARTER);
  const [sample, setSample] = useState(SAMPLES[0].id);
  const [selected, setSelected] = useState<string | null>('plt:api');
  const [approved, setApproved] = useState(false);
  const [audit, setAudit] = useState<AuditEntry[]>(initialAudit);

  const minCover = charter.find((a) => a.param_key === 'min_cover_days')?.param_value ?? 45;
  const applied = EVENTS.slice(0, cursor + 1);
  const world = useMemo(() => rescore(applied, minCover), [cursor, minCover]); // eslint-disable-line react-hooks/exhaustive-deps
  const options = useMemo(() => generateOptions(world), [world]);
  const objections = useMemo(() => criticize(options, world, charter), [options, world, charter]);
  const arb = useMemo(() => arbitrate(options, objections), [options, objections]);
  const pl = useMemo(() => plan(arb, minCover), [arb, minCover]);
  const s = SAMPLES.find((x) => x.id === sample)!;
  const intake = useMemo(() => validate(s.id, s.extracted), [s]);
  const current = EVENTS[cursor];
  const activeGates = (Object.entries(world.gates) as [GateId, string][]).filter(([, v]) => v !== 'off');

  useEffect(() => { setApproved(false); }, [cursor, charter]);
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => setCursor((c) => { if (c >= EVENTS.length - 1) { setPlaying(false); return c; } return c + 1; }), 1400);
    return () => clearInterval(id);
  }, [playing]);
  useEffect(() => {
    chain([
      { actor: 'ai_extractor', action: 'extract+validate', payload: intake.accepted, note: `${intake.checks.filter((c) => !c.ok).length} fields rejected at gate` },
      { actor: 'engine', action: 'rescore', payload: { gates: world.gates, cover: world.gdCover }, note: `Gd cover ${world.gdCover} d` },
      { actor: 'engine', action: 'generate_options', payload: options.map((o) => o.id), note: `${options.length} options, 5 levers` },
      { actor: 'critic', action: 'criticize', payload: objections.map((o) => o.id), note: `${objections.length} objections (zero LLM)` },
      { actor: 'arbiter', action: 'arbitrate', payload: arb.map((o) => [o.id, o.verdict]), note: `${arb.filter((o) => o.verdict === 'approved').length} approved` },
      { actor: 'ai_auditor', action: 'rule_audit', payload: AI_AUDIT, note: 'advisory only' },
      ...(approved ? [{ actor: 'human', action: 'approve', payload: pl.picks.map((p) => p.id), note: 'Planner sign-off' }] : []),
    ]).then(setAudit);
  }, [intake, world, options, objections, arb, approved, pl]);

  const focus = current.gate === 'cn_export_ree' ? boxFromLonLat({ lonMin: -10, lonMax: 125, latMin: 5, latMax: 62 }, 0.08) : null;
  const sel = NODES.find((n) => n.id === selected);
  const selItem = sel ? EDGES.find((e) => e.from === sel.id || e.to === sel.id)?.item ?? null : null;
  const setParam = (id: string, v: number) => setCharter((c) => c.map((a) => (a.id === id ? { ...a, param_value: v } : a)));
  const coverCls = world.gdCover < minCover ? 'bad' : 'good';

  return (
    <div className="app">
      <header className="hdr">
        <div className="brand"><div className="logo">◉</div><div><div className="wm">TRINETRA<span>·MED</span></div><div className="sub">GE HealthCare supply resilience · AI-assisted rules engine</div></div></div>
        <div className="team">Team <b>Plan A</b> · Aman Banthia · Vidhi</div>
        <div className="kpis">
          <div className={`kpi k-${coverCls}`}><b>{world.gdCover} d</b><span>Gd contrast cover · floor {minCover} d</span></div>
          <div className={`kpi k-${world.belowFloor.length ? 'warn' : 'good'}`}><b>{world.belowFloor.length}</b><span>SKUs below floor</span></div>
          <div className="kpi"><b>{activeGates.length}</b><span>active rule gates</span></div>
          <div className={`kpi k-${approved ? 'good' : 'warn'}`}><b>{approved ? 'Approved' : 'Awaiting'}</b><span>human decision</span></div>
        </div>
      </header>

      <div className="flow">
        {[['1', 'AI sense-making', 'LLM reads notices & mail', 'ai'], ['2', 'Validation gate', 'schema + domain rules', 'rule'], ['3', 'Predict & re-score', 'ML inputs + exposure graph', 'rule'], ['4', 'Decision Charter', 'critic + arbiter · zero LLM', 'rule'], ['5', 'Human approval', 'signed, hash-chained', 'human']].map(([n, t, d, k], i) => (
          <div key={n} className={`step ${k}`}><i>{n}</i><div><b>{t}</b><span>{d}</span></div>{i < 4 && <em>›</em>}</div>
        ))}
      </div>

      <div className="timeline card">
        <div className="tl-ctl">
          <button onClick={() => setCursor((c) => Math.max(0, c - 1))}>◀</button>
          <button className="primary" onClick={() => { if (cursor >= EVENTS.length - 1) setCursor(0); setPlaying((p) => !p); }}>{playing ? '❚❚ Pause' : '▶ Replay rule changes'}</button>
          <button onClick={() => setCursor((c) => Math.min(EVENTS.length - 1, c + 1))}>▶</button>
        </div>
        <div className="tl-track">
          {EVENTS.map((e, i) => (
            <button key={e.id} className={`tick ${i <= cursor ? 'on' : ''} ${i === cursor ? 'cur' : ''} ${e.prov === 'S' ? 'syn' : ''}`} onClick={() => setCursor(i)} title={e.headline}>
              <span>{ym(e.t)}</span><small>{e.source}</small>
            </button>
          ))}
        </div>
        <div className="tl-now"><span className={`prov ${current.prov}`}>{current.prov === 'R' ? 'REAL' : 'SYNTH'}</span><b>{current.headline}</b><small>{current.detail}</small></div>
      </div>

      <main className="grid">
        <section className="col">
          <div className="card feed">
            <h3>Rule-change feed <small>{applied.length} of {EVENTS.length} applied</small></h3>
            {[...applied].reverse().map((e) => (
              <div key={e.id} className={`ev ${e.id === current.id ? 'cur' : ''}`}>
                <div className="ev-top"><span className="src">{e.source}</span><span className="date">{ym(e.t)}</span>{e.gate && <span className={`gate ${world.gates[e.gate]}`}>{GATE_LABEL[e.gate]}</span>}</div>
                <div className="ev-h">{e.headline}</div>
              </div>
            ))}
          </div>
          <div className="card intake">
            <h3>① AI sense-making → ② validation gate <small className="tag ai">LLM · advisory</small></h3>
            <div className="seg">{SAMPLES.map((x) => <button key={x.id} className={sample === x.id ? 'on' : ''} onClick={() => setSample(x.id)}>{x.label}</button>)}</div>
            <div className="raw">{s.text}</div>
            <table><tbody>{intake.checks.map((c) => (
              <tr key={c.key} className={c.ok ? 'ok' : 'no'}><td className="k">{c.key}</td><td>{c.value}</td><td className="r">{c.ok ? '✓' : '✗'} {c.reason}</td></tr>
            ))}</tbody></table>
            <p className="note">Only ✓ fields reach scoring. The model can't add a score or an unsourced fact.</p>
          </div>
        </section>

        <section className="col center">
          <div className="card mapcard">
            <h3>③ Exposure map · deterministic re-score <small className="tag rule">zero LLM</small>{sel && <span className="selinfo">Selected: <b>{sel.name}</b>{sel.sbu ? ` · ${sel.sbu}` : ''}{sel.note ? ` · ${sel.note}` : ''}</span>}</h3>
            <MapView nodeStatus={world.nodeStatus} edgeStatus={world.edgeStatus} highlightItem={selItem} focus={focus} selected={selected} onSelect={(id) => setSelected((c) => (c === id ? null : id))} />
          </div>
          <div className="row2">
            <div className="card cover">
              <h3>Gd contrast cover after plan</h3>
              <div className="cov-num"><b className={pl.meetsFloor ? 'good' : 'bad'}>{pl.cover} d</b><span>vs floor {minCover} d · now {world.gdCover} d</span></div>
              <div className="bars">
                <div className="bar" style={{ width: `${Math.min(100, (world.gdCover / 110) * 100)}%`, background: 'var(--red)' }} title="on hand + pipeline" />
                {pl.cover > world.gdCover && <div className="bar" style={{ width: `${((pl.cover - world.gdCover) / 110) * 100}%`, background: 'var(--green)' }} title="approved levers" />}
                <div className="floor" style={{ left: `${(minCover / 110) * 100}%` }}><span>floor</span></div>
              </div>
              <div className="legend"><span><i style={{ background: 'var(--red)' }} />on hand + pipeline</span><span><i style={{ background: 'var(--green)' }} />approved levers</span></div>
            </div>
            <div className="card predict">
              <h3>Predictive inputs <small className="tag rule">ML · read-only into scoring</small></h3>
              <ul>
                <li><b>Demand</b> hospital-level contrast forecast <span className="prov E">E</span></li>
                <li><b>Licence lead time</b> model on past approvals <span className="prov E">E</span></li>
                <li><b>Installed base</b> OnWatch-style failure → parts demand <span className="prov E">E</span></li>
                <li><b>Supplier risk</b> multi-tier news & trade signals <span className="prov S">S</span></li>
              </ul>
            </div>
          </div>
        </section>

        <section className="col">
          <div className="card charter">
            <h3>④ Decision Charter <small className="tag human">human-written · edit live</small></h3>
            {charter.map((a) => (
              <div key={a.id} className="art" title={a.description}>
                <span className="aid">{a.id}</span><span className="at">{a.title}</span>
                {a.param_key ? <label><input type="number" value={a.param_value} onChange={(e) => setParam(a.id, Number(e.target.value))} />{a.unit}</label> : <span className="hard">hard rule</span>}
              </div>
            ))}
          </div>
          <div className="card options">
            <h3>Option cards · arbitrated <small>{arb.length} options</small></h3>
            {arb.map((o) => (
              <div key={o.id} className={`opt ${o.verdict}`}>
                <div className="ot"><b>{o.title}</b><span className={`pill ${o.verdict}`}>{VERDICT_LABEL[o.verdict]}</span></div>
                <div className="om">cover → <b>{o.coverAfter} d</b> · CN share <b>{Math.round(o.cnShareAfter * 100)}%</b> · cost <b>${o.costUsdM}M</b>{o.requalMonths ? <> · re-qual <b>{o.requalMonths} mo</b></> : null}</div>
                {o.conditions.map((c) => <div key={c} className="cond">▲ {c}{o.bridgedBy ? ' → bridged by pre-buy' : ''}</div>)}
              </div>
            ))}
          </div>
          <div className="card critic">
            <h3>Critic · pure validators <small className="tag rule">zero LLM</small></h3>
            {objections.filter((o) => o.severity === 'block').map((o) => (
              <div key={o.id} className="obj block"><b>{o.article} · BLOCK</b> {arb.find((a) => a.id === o.option)?.title}<small>{o.message} · {o.rule} · {o.evidence}</small></div>
            ))}
            <div className="aiaudit"><b>AI rule audit (advisory, can't change a score)</b>{AI_AUDIT.map((x) => <div key={x}>• {x}</div>)}</div>
          </div>
        </section>
      </main>

      <footer className="card auditbar">
        <div className="chain">
          <b>⑤ Audit trail</b>
          {audit.map((a) => <span key={a.seq} className={`blk ${a.actor}`} title={`${a.action} · prev ${a.prev.slice(0, 8)}`}><i>{a.action}</i>#{a.out.slice(0, 8)}</span>)}
        </div>
        <div className="approve">
          <span>Plan: {pl.picks.map((p) => p.title.split(' ').slice(0, 3).join(' ')).join(' + ') || '—'}</span>
          <button className={approved ? 'done' : 'primary'} onClick={() => setApproved(true)} disabled={approved}>{approved ? '✓ Approved by planner' : 'Approve plan (human)'}</button>
        </div>
      </footer>
      <div className="disclaimer">Illustrative prototype for a case competition. Rule events are real (2025–26, public sources); network, volumes, shares, cover days and costs are synthetic. Not GE HealthCare data.</div>
    </div>
  );
}
