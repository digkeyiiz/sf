/**
 * The recorded sounds: real firearms, footsteps, voices, weather. Packed as MP3 clips back to back, one file per group,
 * decoded in the background in the order they are needed. Until a clip is ready (or if the files are missing) its key
 * answers null and the caller falls back to the synthesiser.
 */
export type Group = 'gun' | 'step' | 'hit' | 'voice' | 'amb' | 'dead' | 'mot';
/** `kept`, `own`: the engine speed a ring turns at when played as it is, and the one it was recorded at. */
type Entry = [at: number, size: number, sec: number, onset: number, kept?: number, own?: number];
type Index = Record<Group, { size: number; clips: Record<string, Entry> }> & { v: string };
export interface Clip { buf: AudioBuffer; off: number; sec: number; turn?: [kept: number, own: number] }

const HARD = /^(own|near|mid|hush|hit|snap|boom\.near|case|step\.(stone|wood|metal))\./;
const BASE = '/assets/br/';
let index: Promise<Index | null> | null = null;
const files = new Map<Group, Promise<ArrayBuffer | null>>();
const clips = new Map<string, Clip>();
const sets = new Map<string, string[]>();
const last = new Map<string, number>();
const asked = new Map<Group, Promise<void>>();

const getIndex = () => (index ??= fetch(BASE + 'snd.json', { cache: 'no-cache' }).then((r) => (r.ok ? (r.json() as Promise<Index>) : null)).catch(() => null));
export const hasBank = () => Promise.all([getIndex(), files.get('gun') ?? Promise.resolve(null)]).then(([i, f]) => !!i && !!f);
/** Starts the downloads; decoding waits for an audio context. */
export function fetchBank(groups: Group[] = ['gun', 'step', 'hit', 'voice', 'mot', 'amb']) {
  void getIndex();
  for (const g of groups) if (!files.has(g)) files.set(g, getIndex().then((ix) => (ix ? fetch(`${BASE}snd-${g}.bin?v=${ix.v}`) : null)).then((r) => (r?.ok ? r.arrayBuffer() : null)).catch(() => null));
}

/**
 * MP3 decoders disagree on whether the encoder's lead-in is cut off, so the first loud sample decides where a clip starts.
 * A blast also smears a little noise ahead of itself in the codec; `hard` ones begin at the blast.
 */
function onset(b: AudioBuffer, hard: boolean): number {
  const d = b.getChannelData(0);
  const n = Math.min(d.length, Math.floor(b.sampleRate * 0.12));
  let pk = 0;
  for (let i = 0; i < d.length; i += 3) pk = Math.max(pk, Math.abs(d[i]));
  for (let i = 0; i < n; i++) if (Math.abs(d[i]) > pk * (hard ? 0.16 : 0.03)) return Math.max(0, i / b.sampleRate - 0.0012);
  return 0;
}
/** Blends the end of a loop into its beginning. */
function seam(ctx: AudioContext, b: AudioBuffer, sec: number): AudioBuffer {
  const sr = b.sampleRate;
  const cut = Math.floor(sr * 0.06); // whatever silence the codec put at the ends
  const N = b.length - cut * 2;
  const X = Math.min(Math.floor(sr * sec), N >> 2);
  const out = ctx.createBuffer(b.numberOfChannels, N - X, sr);
  for (let c = 0; c < b.numberOfChannels; c++) {
    const s = b.getChannelData(c);
    const d = out.getChannelData(c);
    d.set(s.subarray(cut, cut + N - X));
    for (let i = 0; i < X; i++) {
      const k = (i / X) * (Math.PI / 2);
      d[i] = s[cut + i] * Math.sin(k) + s[cut + N - X + i] * Math.cos(k);
    }
  }
  return out;
}

/** An engine ring has its ends repeated outside of itself: any stretch of exactly its length closes without a seam. */
function round(ctx: AudioContext, b: AudioBuffer, sec: number): AudioBuffer {
  const n = Math.round(sec * b.sampleRate);
  const at = Math.max(0, Math.min(b.length - n, Math.floor(b.sampleRate * 0.1)));
  const out = ctx.createBuffer(1, n, b.sampleRate);
  out.copyToChannel(b.getChannelData(0).subarray(at, at + n), 0);
  return out;
}

export function decodeBank(ctx: AudioContext, groups: Group[] = ['gun', 'step', 'hit', 'voice', 'amb']): Promise<void> {
  fetchBank(groups);
  let line: Promise<void> = Promise.resolve();
  for (const g of groups) {
    let p = asked.get(g);
    if (!p) {
      const before = line;
      asked.set(g, (p = (async () => {
        const [ix, file] = await Promise.all([getIndex(), files.get(g)!]);
        await before;
        if (!ix?.[g] || !file) return;
        const todo = Object.entries(ix[g].clips);
        const work = async () => {
          for (let q = todo.shift(); q; q = todo.shift()) {
            const [key, [at, size, sec, on, kept, own]] = q;
            try {
              const b = await ctx.decodeAudioData(file.slice(at, at + size));
              clips.set(key, g === 'mot' && !on ? { buf: round(ctx, b, sec), off: 0, sec, ...(kept && own ? { turn: [kept, own] as [number, number] } : {}) } : on ? { buf: b, off: onset(b, HARD.test(key)), sec } : { buf: seam(ctx, b, key.startsWith('eng') ? 0.12 : 1.4), off: 0, sec });
              const fam = key.replace(/\.\d+$/, '');
              if (fam !== key) sets.set(fam, [...(sets.get(fam) ?? []), key]);
            } catch {
              /* this one stays synthesised */
            }
          }
        };
        await Promise.all([work(), work(), work()]);
        files.delete(g);
      })()));
    }
    line = p;
  }
  return line;
}
export const clip = (key: string): Clip | null => clips.get(key) ?? null;
/** One of the takes of a sound, never the same twice in a row. */
export function pick(fam: string): Clip | null {
  const s = sets.get(fam);
  if (!s) return clip(fam);
  let i = Math.floor(Math.random() * s.length);
  if (s.length > 1 && i === last.get(fam)) i = (i + 1) % s.length;
  last.set(fam, i);
  return clip(s[i]);
}
