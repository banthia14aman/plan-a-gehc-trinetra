// TRINETRA-MED scenario data. Rule events carry REAL dates and sources (prov 'R');
// network volumes, shares, cover days and costs are SYNTHETIC (prov 'S') for the case.
// Site locations are illustrative and do not describe GE HealthCare's actual network.

export type Prov = 'R' | 'E' | 'S';
export type NodeType = 'supplier' | 'plant' | 'region' | 'chokepoint';
export type NodeStatus = 'ok' | 'stressed' | 'critical';
export type EdgeStatus = 'open' | 'risk' | 'closed';
export type GateId = 'cn_export_ree' | 'us_tariff' | 'eu_ipi' | 'cn_procurement' | 'us_sec232_dev' | 'us_sec232_pharma';

export interface MedNode { id: string; type: NodeType; name: string; lat: number; lon: number; sbu?: string; note?: string; lp?: 'l' | 'r' | 't' | 'b'; }
export interface MedEdge {
  id: string; from: string; to: string; via: string[]; item: string; share?: number; // share of the item's input supply
  gates: GateId[]; mode: 'sea' | 'air' | 'road';
}
export interface RuleEvent {
  id: string; t: string; source: string; headline: string; prov: Prov;
  gate?: GateId; effect: 'activate' | 'soften' | 'close' | 'note'; detail: string; url?: string;
}

export const NODES: MedNode[] = [
  // tier-2 inputs
  { id: 'sup:gd-a', lp: 'l', type: 'supplier', name: 'Gd oxide refiner A (CN)', lat: 40.65, lon: 109.84, note: 'rare-earth separation' },
  { id: 'sup:gd-b', lp: 'l', type: 'supplier', name: 'Gd oxide refiner B (CN)', lat: 25.83, lon: 114.93, note: 'rare-earth separation' },
  { id: 'sup:gd-c', lp: 'r', type: 'supplier', name: 'Gd source C (non-CN)', lat: 59.4, lon: 27.76, note: 'qualified alternate' },
  { id: 'sup:he-qa', lp: 'l', type: 'supplier', name: 'Helium (Qatar)', lat: 25.9, lon: 51.55, note: 'MR magnet cooling' },
  { id: 'sup:he-us', lp: 'b', type: 'supplier', name: 'Helium (US)', lat: 38.5, lon: -98.0, note: 'MR magnet cooling' },
  { id: 'sup:mo99', lp: 'r', type: 'supplier', name: 'Mo-99 reactor (NL)', lat: 52.78, lon: 4.67, note: 'nuclear imaging isotope' },
  { id: 'sup:chips', lp: 'r', type: 'supplier', name: 'Semiconductors (TW)', lat: 24.8, lon: 120.97, note: 'boards, detectors' },
  { id: 'sup:det', lp: 't', type: 'supplier', name: 'Detector parts (JP)', lat: 35.67, lon: 139.39, note: 'CT detectors' },
  // GE HealthCare-style plants (illustrative)
  { id: 'plt:api', lp: 'r', type: 'plant', name: 'Contrast API plant (NO)', lat: 58.03, lon: 7.15, sbu: 'PDx' },
  { id: 'plt:fill-eu', lp: 'l', type: 'plant', name: 'Contrast fill-finish (IE)', lat: 51.9, lon: -8.47, sbu: 'PDx' },
  { id: 'plt:fill-cn', lp: 'r', type: 'plant', name: 'Contrast fill-finish (CN)', lat: 31.23, lon: 121.47, sbu: 'PDx' },
  { id: 'plt:mr', lp: 'r', type: 'plant', name: 'MR magnets (US)', lat: 34.2, lon: -79.76, sbu: 'AIS' },
  { id: 'plt:ct', lp: 'r', type: 'plant', name: 'CT systems (US)', lat: 43.01, lon: -88.23, sbu: 'AIS' },
  { id: 'plt:fr', lp: 'b', type: 'plant', name: 'Mammography / IGS (FR)', lat: 48.77, lon: 2.12, sbu: 'AIS' },
  { id: 'plt:cn', lp: 't', type: 'plant', name: 'Imaging systems (CN)', lat: 39.9, lon: 116.4, sbu: 'AIS' },
  { id: 'plt:in', lp: 'l', type: 'plant', name: 'Imaging & ultrasound (IN)', lat: 12.97, lon: 77.59, sbu: 'AIS/PCS' },
  // demand regions
  { id: 'reg:amer', lp: 't', type: 'region', name: 'Global Mkts · Americas', lat: 46.0, lon: -108.0 },
  { id: 'reg:emea', lp: 'r', type: 'region', name: 'Global Mkts · EMEA', lat: 47.0, lon: 15.0 },
  { id: 'reg:apac', lp: 'b', type: 'region', name: 'Global Mkts · APAC & India', lat: 20.0, lon: 80.0 },
  { id: 'reg:cn', lp: 'l', type: 'region', name: 'China region', lat: 33.0, lon: 108.0 },
  // physical chokepoints (for routing)
  { id: 'cp:malacca', type: 'chokepoint', name: 'Malacca', lat: 2.5, lon: 101.3 },
  { id: 'cp:suez', type: 'chokepoint', name: 'Suez', lat: 30.0, lon: 32.5 },
  { id: 'cp:hormuz', lp: 'r', type: 'chokepoint', name: 'Hormuz', lat: 26.6, lon: 56.3 },
];

export const EDGES: MedEdge[] = [
  { id: 'e:gd-a', from: 'sup:gd-a', to: 'plt:api', via: ['cp:malacca', 'cp:suez'], item: 'gd', share: 0.62, gates: ['cn_export_ree'], mode: 'sea' },
  { id: 'e:gd-b', from: 'sup:gd-b', to: 'plt:api', via: ['cp:malacca', 'cp:suez'], item: 'gd', share: 0.23, gates: ['cn_export_ree'], mode: 'sea' },
  { id: 'e:gd-c', from: 'sup:gd-c', to: 'plt:api', via: [], item: 'gd', share: 0.15, gates: [], mode: 'sea' },
  { id: 'e:api-ie', from: 'plt:api', to: 'plt:fill-eu', via: [], item: 'api', gates: [], mode: 'sea' },
  { id: 'e:api-cn', from: 'plt:api', to: 'plt:fill-cn', via: ['cp:suez', 'cp:malacca'], item: 'api', gates: [], mode: 'sea' },
  { id: 'e:ie-emea', from: 'plt:fill-eu', to: 'reg:emea', via: [], item: 'contrast', gates: [], mode: 'sea' },
  { id: 'e:ie-amer', from: 'plt:fill-eu', to: 'reg:amer', via: [], item: 'contrast', gates: ['us_tariff', 'us_sec232_pharma'], mode: 'air' },
  { id: 'e:cn-cn', from: 'plt:fill-cn', to: 'reg:cn', via: [], item: 'contrast', gates: [], mode: 'road' },
  { id: 'e:he-qa', from: 'sup:he-qa', to: 'plt:mr', via: ['cp:hormuz', 'cp:suez'], item: 'helium', share: 0.4, gates: ['us_tariff'], mode: 'sea' },
  { id: 'e:he-us', from: 'sup:he-us', to: 'plt:mr', via: [], item: 'helium', share: 0.6, gates: [], mode: 'sea' },
  { id: 'e:mo99', from: 'sup:mo99', to: 'reg:emea', via: [], item: 'isotope', gates: [], mode: 'air' },
  { id: 'e:chips-ct', from: 'sup:chips', to: 'plt:ct', via: [], item: 'chips', gates: ['us_tariff', 'us_sec232_dev'], mode: 'air' },
  { id: 'e:chips-in', from: 'sup:chips', to: 'plt:in', via: ['cp:malacca'], item: 'chips', gates: [], mode: 'sea' },
  { id: 'e:det-ct', from: 'sup:det', to: 'plt:ct', via: [], item: 'detectors', gates: ['us_tariff', 'us_sec232_dev'], mode: 'air' },
  { id: 'e:mr-amer', from: 'plt:mr', to: 'reg:amer', via: [], item: 'mr', gates: [], mode: 'road' },
  { id: 'e:ct-amer', from: 'plt:ct', to: 'reg:amer', via: [], item: 'ct', gates: [], mode: 'road' },
  { id: 'e:fr-cn', from: 'plt:fr', to: 'reg:cn', via: ['cp:suez', 'cp:malacca'], item: 'mammo', gates: ['cn_procurement'], mode: 'sea' },
  { id: 'e:cn-emea', from: 'plt:cn', to: 'reg:emea', via: ['cp:malacca', 'cp:suez'], item: 'imaging', gates: ['eu_ipi'], mode: 'sea' },
  { id: 'e:cn-cnreg', from: 'plt:cn', to: 'reg:cn', via: [], item: 'imaging', gates: [], mode: 'road' },
  { id: 'e:in-apac', from: 'plt:in', to: 'reg:apac', via: [], item: 'ultrasound', gates: [], mode: 'road' },
];

export const GATE_LABEL: Record<GateId, string> = {
  cn_export_ree: 'CN rare-earth export licence',
  us_tariff: 'US import tariff',
  eu_ipi: 'EU IPI tender limit',
  cn_procurement: 'CN tender limit (EU devices)',
  us_sec232_dev: 'US Sec. 232 devices (open)',
  us_sec232_pharma: 'US Sec. 232 pharma',
};

// Real rule events (dates and facts from public sources), plus one synthetic supplier signal.
export const EVENTS: RuleEvent[] = [
  { id: 'ev01', t: '2025-04-02', source: 'US WHITE HOUSE', prov: 'R', gate: 'us_tariff', effect: 'activate', headline: 'Reciprocal tariffs announced under IEEPA', detail: 'Imported components and finished goods into the US face new duties.' },
  { id: 'ev02', t: '2025-04-04', source: 'MOFCOM', prov: 'R', gate: 'cn_export_ree', effect: 'activate', headline: 'Export licence required for 7 rare earths incl. gadolinium, lutetium', detail: 'Gd oxide from CN needs a licence; supply becomes licence-dependent.' },
  { id: 'ev03', t: '2025-06-20', source: 'EU COMMISSION', prov: 'R', gate: 'eu_ipi', effect: 'activate', headline: 'IPI: Chinese medical devices limited in EU tenders > €5M', detail: 'CN-made imaging systems face limits in large EU public tenders.' },
  { id: 'ev04', t: '2025-07-06', source: 'CHINA MOF', prov: 'R', gate: 'cn_procurement', effect: 'activate', headline: 'EU-origin devices limited in China tenders > RMB 45M', detail: 'EU-made systems restricted in large Chinese public tenders.' },
  { id: 'ev05', t: '2025-09-26', source: 'US BIS', prov: 'R', gate: 'us_sec232_dev', effect: 'activate', headline: 'Sec. 232 probe: medical devices, PPE, consumables (open)', detail: 'No tariff set yet; outcome uncertain. Treated as risk, not as a duty.' },
  { id: 'ev06', t: '2026-02-20', source: 'US SUPREME COURT', prov: 'R', gate: 'us_tariff', effect: 'soften', headline: 'IEEPA tariffs struck down → 10% Sec. 122 tariff', detail: 'Duty level changes; exposure stays but is lower.' },
  { id: 'ev07', t: '2026-04-02', source: 'US PROCLAMATION', prov: 'R', gate: 'us_sec232_pharma', effect: 'note', headline: 'Sec. 232 pharma: 100% default duty on patented drugs', detail: 'Rule engine checks scope: off-patent contrast agents are out of scope → no change to plan.' },
  { id: 'ev08', t: '2026-09-30', source: 'US CBP', prov: 'R', effect: 'note', headline: 'Filing guidance revised 3× in ~3 months', detail: 'Customs codes changed; trade-compliance rules re-validated.' },
  { id: 'ev09', t: '2026-12-15', source: 'SUPPLIER MAIL', prov: 'S', gate: 'cn_export_ree', effect: 'close', headline: 'Refiner A: "licence review ~45 working days, can\'t promise Q1 volumes"', detail: 'SYNTHETIC signal: CN Gd treated as unavailable for the planning window.' },
];

export interface CharterArticle { id: string; title: string; param_key?: string; param_value?: number; unit?: string; hard?: boolean; description: string; }
export const CHARTER: CharterArticle[] = [
  { id: 'A1', title: 'Patient-critical sites served first', param_key: 'min_tier1_fill', param_value: 100, unit: '%', description: 'No plan may cut fill rate to tier-1 (emergency / oncology) sites below this.' },
  { id: 'A2', title: 'Cover floor: contrast & isotopes', param_key: 'min_cover_days', param_value: 45, unit: 'd', description: 'Every PDx input must keep at least this many days of cover.' },
  { id: 'A3', title: 'Concentration cap per country', param_key: 'max_country_share', param_value: 40, unit: '%', description: 'No single country may supply more than this share of a critical input.' },
  { id: 'A4', title: 'Re-qualification must fit the gap', param_key: 'max_requal_months', param_value: 3, unit: 'mo', description: 'An option that needs supplier re-validation longer than this must be bridged.' },
  { id: 'A5', title: 'Trade compliance (export, tariff, tender)', hard: true, description: 'No option may move goods through an active export-control or tender restriction.' },
  { id: 'A6', title: 'Human approval + signed audit', hard: true, description: 'Every decision is approved by a named planner and hash-chained.' },
];

export const BASE = { gd_on_hand_days: 24, gd_pipeline_days: 54 };
