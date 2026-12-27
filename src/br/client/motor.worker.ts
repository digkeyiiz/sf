import { MAKES, hornOf, revolve, type Make } from './motor';

/** Builds every engine and horn away from the page, one message each, the ones a match meets first. */
self.onmessage = (e: MessageEvent<number>) => {
  const post = (m: unknown, t: Transferable[]) => (self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage(m, t);
  for (const kind of Object.keys(MAKES).sort((a, b) => Number(b === 'tail') - Number(a === 'tail')) as Make[]) {
    const loops = MAKES[kind].rpm.map((_, k) => revolve(kind, k, e.data));
    const horn = hornOf(kind, e.data);
    post({ kind, loops, horn }, [...loops.map((l) => l.buffer), ...(horn ? [horn.buffer] : [])]);
  }
  post('end', []);
};
