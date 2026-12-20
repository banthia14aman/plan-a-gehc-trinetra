// Static render of the dashboard (for screenshots / print). Runs the same pure engine.
import { renderToStaticMarkup } from 'react-dom/server';
import App from '../src/App';
import { EVENTS, CHARTER } from '../src/data/scenario';
import { arbitrate, criticize, generateOptions, rescore } from '../src/engine/rules';
import { AI_AUDIT, SAMPLES, validate } from '../src/engine/intake';
import { chain } from '../src/engine/audit';

export async function render(): Promise<string> {
  const w = rescore(EVENTS, 45); const o = generateOptions(w); const ob = criticize(o, w, CHARTER); const a = arbitrate(o, ob);
  const iv = validate(SAMPLES[0].id, SAMPLES[0].extracted);
  const audit = await chain([
    { actor: 'ai_extractor', action: 'extract+validate', payload: iv.accepted, note: '' },
    { actor: 'engine', action: 'rescore', payload: { gates: w.gates, cover: w.gdCover }, note: '' },
    { actor: 'engine', action: 'generate_options', payload: o.map((x) => x.id), note: '' },
    { actor: 'critic', action: 'criticize', payload: ob.map((x) => x.id), note: '' },
    { actor: 'arbiter', action: 'arbitrate', payload: a.map((x) => [x.id, x.verdict]), note: '' },
    { actor: 'ai_auditor', action: 'rule_audit', payload: AI_AUDIT, note: '' },
  ]);
  return renderToStaticMarkup(<App initialAudit={audit} />);
}
