// TRINETRA-MED rules engine — PURE, deterministic, ZERO LLM.
// rescore (events → gates → edge/node status → cover days) → generateOptions → criticize → arbitrate.
import { BASE, EDGES, NODES, type CharterArticle, type EdgeStatus, type GateId, type NodeStatus, type RuleEvent } from '../data/scenario';

export type GateState = 'off' | 'risk' | 'closed';
export interface World {
  gates: Record<GateId, GateState>;
  edgeStatus: Record<string, EdgeStatus>;
  nodeStatus: Record<string, NodeStatus>;
  gdCover: number; // days of Gd input cover at the contrast API plant
  cnShare: number; // CN share of Gd supply (0..1)
  belowFloor: string[];
}

const ALL_GATES: GateId[] = ['cn_export_ree', 'us_tariff', 'eu_ipi', 'cn_procurement', 'us_sec232_dev', 'us_sec232_pharma'];

export function rescore(events: RuleEvent[], minCover: number): World {
  const gates = Object.fromEntries(ALL_GATES.map((g) => [g, 'off'])) as Record<GateId, GateState>;
  for (const ev of events) {
    if (!ev.gate) continue;
    if (ev.effect === 'activate') gates[ev.gate] = 'risk';
    if (ev.effect === 'close') gates[ev.gate] = 'closed';
    if (ev.effect === 'soften' && gates[ev.gate] !== 'off') gates[ev.gate] = 'risk';
  }
  const edgeStatus: Record<string, EdgeStatus> = {};
  for (const e of EDGES) {
    const states = e.gates.map((g) => gates[g]);
    edgeStatus[e.id] = states.includes('closed') ? 'closed' : states.includes('risk') ? 'risk' : 'open';
  }
  // Gd cover: on-hand + pipeline × effective share (open 1, licence pending 0.5, closed 0)
  const factor: Record<EdgeStatus, number> = { open: 1, risk: 0.5, closed: 0 };
  const gdEdges = EDGES.filter((e) => e.item === 'gd');
  const eff = gdEdges.reduce((s, e) => s + (e.share ?? 0) * factor[edgeStatus[e.id]], 0);
  const gdCover = Math.round(BASE.gd_on_hand_days + BASE.gd_pipeline_days * eff);
  const cnShare = gdEdges.filter((e) => e.from !== 'sup:gd-c').reduce((s, e) => s + (e.share ?? 0), 0);

  const nodeStatus: Record<string, NodeStatus> = {};
  for (const n of NODES) {
    const inbound = EDGES.filter((e) => e.to === n.id || e.from === n.id).map((e) => edgeStatus[e.id]);
    nodeStatus[n.id] = inbound.includes('closed') ? 'stressed' : inbound.includes('risk') && n.type !== 'chokepoint' ? 'stressed' : 'ok';
  }
  const belowFloor: string[] = [];
  if (gdCover < minCover) {
    nodeStatus['plt:api'] = 'critical';
    nodeStatus['plt:fill-eu'] = nodeStatus['plt:fill-cn'] = 'stressed';
    belowFloor.push('Gd-based MRI contrast (EU fill)', 'Gd-based MRI contrast (CN fill)', 'Gd contrast API');
  }
  return { gates, edgeStatus, nodeStatus, gdCover, cnShare, belowFloor };
}

export type Lever = 'prebuy_alt' | 'qualify_alt' | 'allocate_tier' | 'airfreight_cn' | 'fill_from_cn' | 'hold';
export interface Option {
  id: string; lever: Lever; title: string; summary: string;
  coverAfter: number; cnShareAfter: number; tier1Fill: number; requalMonths: number; costUsdM: number;
  usesGates: GateId[]; bridgedBy?: string;
}

export function generateOptions(w: World): Option[] {
  const base = w.gdCover;
  return [
    { id: 'opt:prebuy_alt', lever: 'prebuy_alt', title: 'Pre-buy 120 days of Gd from source C', summary: 'Draw the qualified non-CN source to its contract ceiling and hold safety stock.', coverAfter: base + 44, cnShareAfter: w.cnShare, tier1Fill: 100, requalMonths: 0, costUsdM: 1.9, usesGates: [] },
    { id: 'opt:qualify_alt', lever: 'qualify_alt', title: 'Qualify source C up to 45% share', summary: 'Raise the alternate source share; needs supplier change validation under QMS.', coverAfter: base + 18, cnShareAfter: 0.4, tier1Fill: 100, requalMonths: 6, costUsdM: 0.8, usesGates: [], bridgedBy: 'opt:prebuy_alt' },
    { id: 'opt:allocate_tier', lever: 'allocate_tier', title: 'Allocate contrast by site tier during the gap', summary: 'Tier-1 sites at 100%; elective volume deferred at tier-3 sites.', coverAfter: base + 12, cnShareAfter: w.cnShare, tier1Fill: 100, requalMonths: 0, costUsdM: 0.1, usesGates: [] },
    { id: 'opt:airfreight_cn', lever: 'airfreight_cn', title: 'Air-freight CN Gd stock now', summary: 'Fastest volume, but ships under an unresolved export licence.', coverAfter: base + 30, cnShareAfter: w.cnShare, tier1Fill: 100, requalMonths: 0, costUsdM: 0.6, usesGates: ['cn_export_ree'] },
    { id: 'opt:fill_from_cn', lever: 'fill_from_cn', title: 'Supply EMEA from CN fill-finish', summary: 'Re-route finished contrast from the CN plant into EMEA tenders.', coverAfter: base + 8, cnShareAfter: w.cnShare, tier1Fill: 100, requalMonths: 4, costUsdM: 0.4, usesGates: ['eu_ipi'] },
    { id: 'opt:hold', lever: 'hold', title: 'Hold: wait for the licence', summary: 'No action; rely on the licence arriving in time.', coverAfter: base, cnShareAfter: w.cnShare, tier1Fill: 85, requalMonths: 0, costUsdM: 0, usesGates: [] },
  ];
}

export type Severity = 'block' | 'flag';
export interface Objection { id: string; option: string; article: string; rule: string; severity: Severity; message: string; evidence: string; }

const param = (c: CharterArticle[], key: string, d: number): number => c.find((a) => a.param_key === key)?.param_value ?? d;

/** The critic: pure validators, one per charter article. Cannot hallucinate a veto. */
export function criticize(opts: Option[], w: World, charter: CharterArticle[]): Objection[] {
  const minFill = param(charter, 'min_tier1_fill', 100);
  const minCover = param(charter, 'min_cover_days', 45);
  const maxShare = param(charter, 'max_country_share', 40) / 100;
  const maxReq = param(charter, 'max_requal_months', 3);
  const out: Objection[] = [];
  for (const o of opts) {
    const push = (article: string, rule: string, severity: Severity, message: string, evidence: string) =>
      out.push({ id: `${rule}:${o.id}`, option: o.id, article, rule, severity, message, evidence });
    if (o.tier1Fill < minFill) push('A1', 'A1.tier1_fill', 'block', `Tier-1 fill ${o.tier1Fill}% < ${minFill}%.`, 'allocation model (S)');
    if (o.coverAfter < minCover) push('A2', 'A2.cover_floor', o.lever === 'hold' ? 'block' : 'flag', `Cover ${o.coverAfter} d < floor ${minCover} d on its own.`, 'rescore · Gd cover');
    if (o.cnShareAfter > maxShare && (o.lever === 'hold' || o.usesGates.includes('cn_export_ree'))) push('A3', 'A3.country_cap', 'flag', `CN share ${Math.round(o.cnShareAfter * 100)}% > cap ${Math.round(maxShare * 100)}%.`, 'BOM supplier split (S)');
    if (o.requalMonths > maxReq) push('A4', 'A4.requal', 'flag', `Needs ~${o.requalMonths} mo validation > ${maxReq} mo.${o.bridgedBy ? ' Valid only if bridged.' : ''}`, 'QMS change control (E)');
    for (const g of o.usesGates) if (w.gates[g] !== 'off') push('A5', `A5.${g}`, 'block', `Moves goods through an active restriction (${g}).`, 'rule feed');
  }
  return out;
}

export type Verdict = 'approved' | 'conditional' | 'blocked';
export interface Arbitrated extends Option { verdict: Verdict; conditions: string[]; }
/** Severity lattice: any block → blocked; any flag → conditional (with the flags as conditions). */
export function arbitrate(opts: Option[], objs: Objection[]): Arbitrated[] {
  const rank: Record<Verdict, number> = { approved: 0, conditional: 1, blocked: 2 };
  return opts.map((o) => {
    const mine = objs.filter((x) => x.option === o.id);
    const verdict: Verdict = mine.some((x) => x.severity === 'block') ? 'blocked' : mine.length ? 'conditional' : 'approved';
    return { ...o, verdict, conditions: mine.filter((x) => x.severity === 'flag').map((x) => `${x.article}: ${x.message}`) };
  }).sort((a, b) => rank[a.verdict] - rank[b.verdict] || b.coverAfter - a.coverAfter);
}

/** Recommended plan = every approved option + conditional options whose flags are all bridged. */
export function plan(arb: Arbitrated[], minCover: number): { picks: Arbitrated[]; cover: number; meetsFloor: boolean } {
  const approved = arb.filter((o) => o.verdict === 'approved');
  const bridged = arb.filter((o) => o.verdict === 'conditional' && o.bridgedBy && approved.some((a) => a.id === o.bridgedBy));
  const picks = [...approved.filter((o) => o.lever !== 'hold'), ...bridged];
  const base = arb.find((o) => o.lever === 'hold')?.coverAfter ?? 0;
  const cover = base + approved.filter((o) => o.lever === 'prebuy_alt').reduce((s, o) => s + (o.coverAfter - base), 0);
  return { picks, cover, meetsFloor: cover >= minCover };
}
