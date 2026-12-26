import fs from 'node:fs';
import path from 'node:path';

export interface ActivityEntry {
  ts: number;
  type: string;
  accountId: string;
  name: string;
  detail: Record<string, unknown>;
}

const MAX_MEM = 2500;
const MAX_FILE_BYTES = 6 * 1024 * 1024;

/**
 * Lightweight persistent JSONL activity logger + in-memory ring buffer.
 * Writes under `data/activity.jsonl` (gitignored) and survives restarts.
 */
export function createAuditLog(filePath: string) {
  const entries: ActivityEntry[] = [];
  const lastSeen = new Map<string, number>();

  // Load recent tail from disk on boot
  try {
    if (fs.existsSync(filePath)) {
      const stat = fs.statSync(filePath);
      const readBytes = Math.min(stat.size, 1024 * 1024); // last 1 MB
      const fd = fs.openSync(filePath, 'r');
      try {
        const buf = Buffer.alloc(readBytes);
        fs.readSync(fd, buf, 0, readBytes, stat.size - readBytes);
        const lines = buf.toString('utf8').split(/\r?\n/);
        // Drop first partial line if we started mid-file
        if (stat.size > readBytes && lines.length > 0) lines.shift();
        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const e = JSON.parse(line) as ActivityEntry;
            if (e && typeof e.ts === 'number' && typeof e.type === 'string') {
              entries.push(e);
              if (e.accountId) lastSeen.set(e.accountId, Math.max(lastSeen.get(e.accountId) ?? 0, e.ts));
            }
          } catch {
            /* skip malformed line */
          }
        }
      } finally {
        fs.closeSync(fd);
      }
      if (entries.length > MAX_MEM) entries.splice(0, entries.length - MAX_MEM);
    }
  } catch {
    /* ignore read errors */
  }

  let pending: string[] = [];
  let flushTimer: ReturnType<typeof setTimeout> | null = null;

  const flush = () => {
    flushTimer = null;
    if (!pending.length) return;
    const chunk = pending.join('');
    pending = [];
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.appendFileSync(filePath, chunk, 'utf8');
      // Rotate once if file grows past limit
      try {
        const st = fs.statSync(filePath);
        if (st.size > MAX_FILE_BYTES) {
          const keep = entries.slice(-1500).map((e) => JSON.stringify(e) + '\n').join('');
          fs.writeFileSync(`${filePath}.tmp`, keep, 'utf8');
          fs.renameSync(`${filePath}.tmp`, filePath);
        }
      } catch {
        /* ignore rotation errors */
      }
    } catch {
      /* read-only disk */
    }
  };

  function log(type: string, accountId: string, name: string, detail: Record<string, unknown> = {}) {
    const ts = Date.now();
    const entry: ActivityEntry = {
      ts,
      type,
      accountId: accountId || '',
      name: name || '',
      detail,
    };
    entries.push(entry);
    if (entries.length > MAX_MEM) entries.shift();
    if (accountId) lastSeen.set(accountId, ts);
    pending.push(JSON.stringify(entry) + '\n');
    flushTimer ??= setTimeout(flush, 400);
  }

  function query(opts: { accountId?: string; type?: string; q?: string; limit?: number } = {}) {
    const limit = Math.max(1, Math.min(500, opts.limit ?? 150));
    const acc = opts.accountId?.trim().toUpperCase() || '';
    const typ = opts.type?.trim().toLowerCase() || '';
    const q = opts.q?.trim().toLowerCase() || '';
    const out: ActivityEntry[] = [];
    for (let i = entries.length - 1; i >= 0 && out.length < limit; i--) {
      const e = entries[i];
      if (acc && e.accountId.toUpperCase() !== acc) continue;
      if (typ && !e.type.toLowerCase().startsWith(typ)) continue;
      if (q) {
        const hay = `${e.accountId} ${e.name} ${e.type} ${JSON.stringify(e.detail)}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      out.push(e);
    }
    return out;
  }

  return {
    log,
    query,
    lastSeenOf: (accountId: string) => lastSeen.get(accountId) ?? 0,
    totalInMemory: () => entries.length,
    flush: () => {
      if (flushTimer) {
        clearTimeout(flushTimer);
        flush();
      }
    },
  };
}
