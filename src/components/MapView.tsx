// World map with a camera (adapted from TRINETRA). Bundled Natural Earth land, equirectangular
// projection shared with the supply nodes — no tiles, no tokens, no network.
import { useEffect, useMemo, useRef, useState } from 'react';
import { EDGES, NODES, type EdgeStatus, type MedNode, type NodeStatus } from '../data/scenario';
import { VIEW_H, VIEW_W, boxFromLonLat, greatCircleArc, landPath, project, routePath, type Box } from '../lib/geo';
import { LANDING, seaRoute, type LL } from '../lib/searoutes';
import worldGeo from '../assets/world-land.geo.json' with { type: 'json' };

const LAND_D = landPath(worldGeo as never);
const EDGE_STYLE: Record<EdgeStatus, { stroke: string; width: number; dash?: string; opacity: number }> = {
  open: { stroke: 'var(--ge-purple-2)', width: 1.4, opacity: 0.55 },
  risk: { stroke: 'var(--amber)', width: 2, dash: '5 4', opacity: 0.95 },
  closed: { stroke: 'var(--red)', width: 2.2, dash: '2 3', opacity: 0.95 },
};
const NODE_COLOR: Record<NodeStatus, string> = { ok: 'var(--green)', stressed: 'var(--amber)', critical: 'var(--red)' };

const seg = (a: LL, b: LL) => { const p = project(a[0], a[1]); const q = project(b[0], b[1]); return `M ${p.x} ${p.y} L ${q.x} ${q.y}`; };
function edgeGeometry(n: (id: string) => MedNode, e: (typeof EDGES)[number]): { d: string; land: string } {
  const A = n(e.from); const B = n(e.to);
  if (e.mode === 'air') return { d: greatCircleArc([A.lat, A.lon], [B.lat, B.lon], 0.16), land: '' };
  if (e.mode === 'road') return { d: '', land: seg([A.lat, A.lon], [B.lat, B.lon]) };
  const la = LANDING[A.id]; const lb = LANDING[B.id];
  const pts: LL[] = [la ?? [A.lat, A.lon], ...e.via.map((v) => [n(v).lat, n(v).lon] as LL), lb ?? [B.lat, B.lon]];
  const land = [la ? seg([A.lat, A.lon], la) : '', lb ? seg(lb, [B.lat, B.lon]) : ''].join(' ');
  return { d: routePath(seaRoute(pts)), land };
}

export default function MapView({ nodeStatus, edgeStatus, highlightItem, focus, onSelect, selected }: {
  nodeStatus: Record<string, NodeStatus>; edgeStatus: Record<string, EdgeStatus>;
  highlightItem: string | null; focus: Box | null; onSelect: (id: string) => void; selected: string | null;
}) {
  const byId = useMemo(() => new Map(NODES.map((x) => [x.id, x])), []);
  const get = (id: string) => byId.get(id)!;
  const routes = useMemo(() => EDGES.map((e) => ({ ...e, ...edgeGeometry(get, e) })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const HOME = boxFromLonLat({ lonMin: -112, lonMax: 146, latMin: -12, latMax: 68 }, 0.01);
  const [vb, setVb] = useState<Box>(HOME);
  const raf = useRef(0);
  useEffect(() => {
    const target = focus ?? HOME; const from = vb; const t0 = performance.now();
    const step = (now: number) => {
      const k = 1 - (1 - Math.min(1, (now - t0) / 650)) ** 3;
      setVb({ x: from.x + (target.x - from.x) * k, y: from.y + (target.y - from.y) * k, w: from.w + (target.w - from.w) * k, h: from.h + (target.h - from.h) * k });
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [focus?.x, focus?.y, focus?.w, focus?.h]); // eslint-disable-line react-hooks/exhaustive-deps
  const z = VIEW_W / vb.w; const s = (px: number) => px / z;
  const zoom = (f: number) => { const w = Math.max(80, Math.min(VIEW_W, vb.w * f)); const h = w * VIEW_H / VIEW_W; setVb({ w, h, x: Math.max(0, Math.min(VIEW_W - w, vb.x + (vb.w - w) / 2)), y: Math.max(0, Math.min(VIEW_H - h, vb.y + (vb.h - h) / 2)) }); };

  return (
    <div className="map-wrap">
      <svg viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`} className="map-svg" preserveAspectRatio="xMidYMid meet">
        <defs><style>{'@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}} .crit{animation:pulse 1.4s ease-in-out infinite}'}</style></defs>
        <rect x={0} y={0} width={VIEW_W} height={VIEW_H} fill="var(--sea)" />
        <path d={LAND_D} fill="var(--land)" stroke="var(--coast)" strokeWidth={s(0.5)} fillRule="evenodd" />
        {routes.map((r) => {
          const st = EDGE_STYLE[edgeStatus[r.id] ?? 'open'];
          const hi = highlightItem && r.item === highlightItem;
          const dim = highlightItem && !hi;
          const col = hi ? 'var(--ge-purple)' : st.stroke;
          const dash = st.dash ? st.dash.split(' ').map((v) => s(+v)).join(' ') : r.mode === 'air' ? `${s(1)} ${s(3)}` : undefined;
          return (
            <g key={r.id} opacity={dim ? 0.15 : st.opacity}>
              {r.d && <path d={r.d} fill="none" stroke={col} strokeWidth={s(hi ? 3 : st.width)} strokeDasharray={dash} strokeLinecap="round"><title>{`${r.item} · ${r.mode}`}</title></path>}
              {r.land && <path d={r.land} fill="none" stroke={col} strokeWidth={s(1.1)} strokeDasharray={`${s(2)} ${s(2.5)}`} />}
            </g>
          );
        })}
        {NODES.map((n) => {
          const p = project(n.lat, n.lon); const st = nodeStatus[n.id] ?? 'ok'; const col = NODE_COLOR[st];
          const sel = selected === n.id;
          const lp = n.lp ?? 'r';
          const lx = lp === 'l' ? p.x - s(8) : lp === 'r' ? p.x + s(8) : p.x; const ly = lp === 't' ? p.y - s(9) : lp === 'b' ? p.y + s(15) : p.y + s(3.5);
          const anchor = lp === 'l' ? 'end' : lp === 'r' ? 'start' : 'middle';
          return (
            <g key={n.id} onClick={() => onSelect(n.id)} style={{ cursor: 'pointer' }}>
              {n.type === 'plant' && <rect className={st === 'critical' ? 'crit' : undefined} x={p.x - s(5)} y={p.y - s(5)} width={s(10)} height={s(10)} rx={s(2)} fill={col} stroke="#fff" strokeWidth={s(1.4)} />}
              {n.type === 'supplier' && <circle className={st === 'critical' ? 'crit' : undefined} cx={p.x} cy={p.y} r={s(4.2)} fill={st === 'ok' ? 'var(--ge-purple-2)' : col} stroke="#fff" strokeWidth={s(1.2)} />}
              {n.type === 'region' && <circle cx={p.x} cy={p.y} r={s(9)} fill="var(--ge-purple)" opacity={0.14} stroke="var(--ge-purple)" strokeWidth={s(1)} />}
              {n.type === 'chokepoint' && <rect x={p.x - s(3.5)} y={p.y - s(3.5)} width={s(7)} height={s(7)} fill="var(--teal)" transform={`rotate(45 ${p.x} ${p.y})`} />}
              {sel && <circle cx={p.x} cy={p.y} r={s(11)} fill="none" stroke="var(--ge-purple)" strokeWidth={s(2)} />}
              <text x={lx} y={ly} textAnchor={anchor} className="map-label"
                style={{ fontSize: s(n.type === 'region' ? 12.5 : 11), fontWeight: n.type === 'region' ? 700 : 500 }}
                fill={n.type === 'chokepoint' ? 'var(--teal)' : n.type === 'region' ? 'var(--ge-purple)' : 'var(--ink-2)'}>{n.name}</text>
            </g>
          );
        })}
      </svg>
      <div className="map-hud">
        <button onClick={() => zoom(0.7)}>+</button><button onClick={() => zoom(1.43)}>−</button><button onClick={() => setVb(focus ?? HOME)}>Fit ⤢</button>
      </div>
      <div className="map-legend">
        <span><i className="sq" style={{ background: 'var(--green)' }} />GEHC plant (colour = stress)</span>
        <span><i className="dot" style={{ background: 'var(--ge-purple-2)' }} />tier-2 supplier</span>
        <span><i className="dot ring" />demand region</span>
        <span><i className="dia" />sea chokepoint</span>
        <span><i className="ln solid" style={{ borderColor: 'var(--ge-purple-2)' }} />sea lane · ┄ overland · ⋯ air</span>
        <span><i className="ln" style={{ borderColor: 'var(--amber)' }} />rule risk <i className="ln" style={{ borderColor: 'var(--red)', marginLeft: 8 }} />blocked</span>
      </div>
    </div>
  );
}
