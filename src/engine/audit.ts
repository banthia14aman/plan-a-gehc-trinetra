import { canonicalJson, sha256Hex } from '../lib/canonical';
export interface AuditEntry { seq: number; actor: string; action: string; out: string; prev: string; note: string; }
export async function chain(steps: { actor: string; action: string; payload: unknown; note: string }[]): Promise<AuditEntry[]> {
  const out: AuditEntry[] = []; let prev = 'GENESIS';
  for (const [i, s] of steps.entries()) {
    const h = await sha256Hex(canonicalJson({ prev, action: s.action, payload: s.payload }));
    out.push({ seq: i, actor: s.actor, action: s.action, out: h, prev, note: s.note }); prev = h;
  }
  return out;
}
