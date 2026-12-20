// World map with a camera (adapted from TRINETRA). Bundled Natural Earth land, equirectangular
// projection shared with the supply nodes — no tiles, no tokens, no network.
import { useEffect, useMemo, useRef, useState } from 'react';
import { EDGES, NODES, type EdgeStatus, type MedNode, type NodeStatus } from '../data/scenario';
import { VIEW_H, VIEW_W, WORLD_BOX, greatCircleArc, landPath, project, type Box } from '../lib/geo';
import worldGeo from '../assets/world-land.geo.json' with { type: 'json' };

const LAND_D = landPath(worldGeo as never);
const EDGE_STYLE: Record<EdgeStatus, { stroke: string; width: number; dash?: string; opacity: number }> = {
  open: { stroke: 'var(--ge-purple-2)', width: 1.4, opacity: 0.55 },
  risk: { stroke: 'var(--amber)', width: 2, dash: '5 4', opacity: 0.95 },
  closed: { stroke: 'var(--red)', width: 2.2, dash: '2 3', opacity: 0.95 },
};
const NODE_COLOR: Record<NodeStatus, string> = { ok: 'var(--green)', stressed: 'var(--amber)', critical: 'var(--red)' };

function legPath(n: (id: string) => MedNode, ids: string[]): string {
  const pts = ids.map((id) => n(id));
  return pts.slice(1).map((b, i) => greatCircleArc([pts[i].lat, pts[i].lon], [b.lat, b.lon], 0.1)).join(' ');
}

export default function MapView({ nodeStatus, edgeStatus, highlightItem, focus, onSelect, selected }: {
  nodeStatus: Record<string, NodeStatus>; edgeStatus: Record<string, EdgeStatus>;
  highlightItem: string | null; focus: Box | null; onSelect: (id: string) => void; selected: string | null;
}) {
  const byId = useMemo(() => new Map(NODES.map((x) => [x.id, x])), []);
  const get = (id: string) => byId.get(id)!;
  const routes = useMemo(() => EDGES.map((e) => ({ ...e, d: legPath(get, [e.from, ...e.via, e.to]) })), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [vb, setVb] = useState<Box>(WORLD_BOX);
  const raf = useRef(0);
  useEffect(() => {
    const target = focus ?? WORLD_BOX; const from = vb; const t0 = performance.now();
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
          return <path key={r.id} d={r.d} fill="none" stroke={hi ? 'var(--ge-purple)' : st.stroke} strokeWidth={s(hi ? 3 : st.width)}
            strokeDasharray={st.dash ? st.dash.split(' ').map((v) => s(+v)).join(' ') : undefined} opacity={dim ? 0.15 : st.opacity} strokeLinecap="round" />;
        })}
        {NODES.map((n) => {
          const p = project(n.lat, n.lon); const st = nodeStatus[n.id] ?? 'ok'; const col = NODE_COLOR[st];
          const sel = selected === n.id;
          const left = n.lon > 95 || (n.type === 'region' && n.lon < -60);
          return (
            <g key={n.id} onClick={() => onSelect(n.id)} style={{ cursor: 'pointer' }}>
              {n.type === 'plant' && <rect className={st === 'critical' ? 'crit' : undefined} x={p.x - s(5)} y={p.y - s(5)} width={s(10)} height={s(10)} rx={s(2)} fill={col} stroke="#fff" strokeWidth={s(1.4)} />}
              {n.type === 'supplier' && <circle className={st === 'critical' ? 'crit' : undefined} cx={p.x} cy={p.y} r={s(4.2)} fill={st === 'ok' ? 'var(--ge-purple-2)' : col} stroke="#fff" strokeWidth={s(1.2)} />}
              {n.type === 'region' && <circle cx={p.x} cy={p.y} r={s(9)} fill="var(--ge-purple)" opacity={0.14} stroke="var(--ge-purple)" strokeWidth={s(1)} />}
              {n.type === 'chokepoint' && <rect x={p.x - s(3.5)} y={p.y - s(3.5)} width={s(7)} height={s(7)} fill="var(--teal)" transform={`rotate(45 ${p.x} ${p.y})`} />}
              {sel && <circle cx={p.x} cy={p.y} r={s(11)} fill="none" stroke="var(--ge-purple)" strokeWidth={s(2)} />}
              <text x={left ? p.x - s(8) : p.x + s(8)} y={p.y + s(3.5)} textAnchor={left ? 'end' : 'start'} className="map-label"
                style={{ fontSize: s(n.type === 'region' ? 10.5 : 9.5), fontWeight: n.type === 'region' ? 700 : 500 }}
                fill={n.type === 'chokepoint' ? 'var(--teal)' : n.type === 'region' ? 'var(--ge-purple)' : 'var(--ink-2)'}>{n.name}</text>
            </g>
          );
        })}
      </svg>
      <div className="map-hud">
        <button onClick={() => zoom(0.7)}>+</button><button onClick={() => zoom(1.43)}>−</button><button onClick={() => setVb(focus ?? WORLD_BOX)}>Fit ⤢</button>
      </div>
      <div className="map-legend">
        <span><i className="sq" style={{ background: 'var(--green)' }} />GEHC plant (colour = stress)</span>
        <span><i className="dot" style={{ background: 'var(--ge-purple-2)' }} />tier-2 supplier</span>
        <span><i className="dot ring" />demand region</span>
        <span><i className="dia" />sea chokepoint</span>
        <span><i className="ln" style={{ borderColor: 'var(--amber)' }} />rule risk <i className="ln" style={{ borderColor: 'var(--red)', marginLeft: 8 }} />blocked</span>
      </div>
    </div>
  );
}
