// AI-ASSIST layer: the ONLY non-deterministic step. The LLM extracts candidate facts (here: cached
// build-time output so the demo replays byte-identically); a strict zod schema + domain rules
// decide what may reach scoring. The LLM sets no score.
import { z } from 'zod';

export const SAMPLES = [
  { id: 'mofcom', label: 'Regulator notice + supplier email',
    text: '"…the items listed shall not be exported without a licence… includes gadolinium oxide and compounds… effective immediately." Supplier: "licence filed, review ~45 working days, can\'t promise Q1 volumes."',
    extracted: { material: 'gadolinium oxide', origin: 'CN', effective: '2025-04-04', licence_lead_days: 45, total_export_ban: true, score: 0.92 } },
  { id: 'halluc', label: '⚠ Hallucination test',
    text: 'Rumour on a forum: "China banning ALL contrast exports tomorrow, helium price x40."',
    extracted: { material: 'iodinated contrast', origin: 'CN', effective: '2026-12-21', licence_lead_days: 400, helium_price_mult: 40 } },
];

const Fact = z.object({
  material: z.string(), origin: z.enum(['CN', 'US', 'EU', 'JP', 'TW', 'IN', 'QA', 'NO']),
  effective: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), licence_lead_days: z.number().int().min(0).max(180),
}).strict();

const BOM_MATERIALS = ['gadolinium oxide', 'helium', 'molybdenum-99', 'semiconductors'];
const SOURCE_SAYS: Record<string, string[]> = { mofcom: ['material', 'origin', 'effective', 'licence_lead_days'], halluc: ['material', 'origin', 'effective'] };

export interface FieldCheck { key: string; value: string; ok: boolean; reason: string; }
export function validate(sampleId: string, cand: Record<string, unknown>): { checks: FieldCheck[]; accepted: Record<string, unknown> } {
  const shape = Fact.shape as Record<string, z.ZodTypeAny>;
  const checks: FieldCheck[] = []; const accepted: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(cand)) {
    let ok = true; let reason = 'schema ✓';
    if (!(k in shape)) { ok = false; reason = k === 'score' ? 'LLM may not score' : 'field not in schema'; }
    else if (!shape[k].safeParse(v).success) { ok = false; reason = 'out of range'; }
    else if (k === 'material' && !BOM_MATERIALS.includes(String(v))) { ok = false; reason = 'not in GEHC BOM'; }
    else if (!(SOURCE_SAYS[sampleId] ?? []).includes(k)) { ok = false; reason = 'not in source text'; }
    else if (sampleId === 'halluc') { ok = false; reason = 'source unverified (forum)'; }
    else reason = k === 'material' ? 'in BOM ✓' : 'schema + domain ✓';
    if (k === 'total_export_ban') { ok = false; reason = 'not in source text'; }
    checks.push({ key: k, value: String(v), ok, reason });
    if (ok) accepted[k] = v;
  }
  return { checks, accepted };
}

export const AI_AUDIT = [
  'Rule gap: no charter article covers Lu-177 / Mo-99 isotopes for therapy and nuclear-imaging sites.',
  'Missing data: historical MOFCOM licence approval rate and time-to-approve.',
  'Unsupported assumption: source C contract ceiling taken from 2025 terms (E).',
];
