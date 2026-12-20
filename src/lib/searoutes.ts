// Maritime routing (adapted from TRINETRA): each edge is drawn as the shortest WATER path over a
// bundled sea-lane network, stitched through its mandatory chokepoints. Inland sites connect to
// their landing port with a dashed overland leg. Presentation-only; never touches scoring.
import net from '../data/sea-network.json' with { type: 'json' };

export type LL = [number, number];
const PTS = (net as { pts: { lat: number; lon: number }[] }).pts;
const ADJ = (net as unknown as { adj: [number, number][][] }).adj;

/** Inland site → coastal landing port (overland leg drawn dashed). */
export const LANDING: Record<string, LL> = {
  'sup:gd-a': [38.98, 117.75], // Baotou → Tianjin
  'sup:gd-b': [22.5, 113.9], // Ganzhou → Shenzhen
  'sup:he-us': [29.3, -94.8], // Kansas → Houston
  'sup:det': [35.6, 139.8], // → Tokyo port
  'plt:mr': [32.78, -79.93], // → Charleston
  'plt:ct': [40.6, -74.05], // → New York / New Jersey
  'plt:cn': [38.98, 117.75], // Beijing → Tianjin
  'plt:in': [13.08, 80.29], // Bengaluru → Chennai
  'plt:fr': [49.48, 0.1], // → Le Havre
  'reg:amer': [40.6, -74.05],
  'reg:emea': [51.95, 4.1], // → Rotterdam
  'reg:apac': [18.95, 72.85], // → Mumbai
  'reg:cn': [31.3, 121.6], // → Shanghai
};

const d2 = (a: LL, p: { lat: number; lon: number }) => (a[0] - p.lat) ** 2 + (a[1] - p.lon) ** 2;
function nearest(a: LL): number { let b = 0; let bd = Infinity; PTS.forEach((p, i) => { const x = d2(a, p); if (x < bd) { bd = x; b = i; } }); return b; }
function shortest(s: number, t: number): number[] {
  const dist = new Array(PTS.length).fill(Infinity); const prev = new Array(PTS.length).fill(-1); const done = new Array(PTS.length).fill(false);
  dist[s] = 0;
  for (;;) {
    let u = -1; let bd = Infinity;
    for (let i = 0; i < PTS.length; i += 1) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0 || u === t) break;
    done[u] = true;
    for (const [v, w] of ADJ[u]) if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
  }
  const path: number[] = []; for (let u = t; u >= 0; u = prev[u]) path.unshift(u);
  return path[0] === s ? path : [s, t];
}
function waterLeg(a: LL, b: LL): LL[] {
  const na = nearest(a); const nb = nearest(b);
  const idx = na === nb ? [na] : shortest(na, nb);
  return [a, ...idx.map((i) => [PTS[i].lat, PTS[i].lon] as LL), b];
}
export function seaRoute(points: LL[]): LL[] {
  const out: LL[] = [];
  for (let i = 0; i < points.length - 1; i += 1) for (const p of waterLeg(points[i], points[i + 1])) {
    const l = out[out.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) out.push(p);
  }
  return out;
}
