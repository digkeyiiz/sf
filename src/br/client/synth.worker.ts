import { Synth } from './synth';

const post = (m: unknown, t: Transferable[] = []) => (self as unknown as { postMessage(m: unknown, t: Transferable[]): void }).postMessage(m, t);
let S: Synth | null = null;
const flush = () => {
  for (const [key, data] of S!.bank) post({ key, data }, [data.buffer]);
  S!.bank.clear();
};
/** First a sample rate: echoes and passing rounds. Then -1 for every other sound as well, or 0 when they are not needed. */
self.onmessage = (e: MessageEvent<number>) => {
  if (e.data > 0) {
    S = new Synth(e.data);
    const pair = (a: number, b: number, c: number) => [S!.echo(a, b, c), S!.echo(a, b, c)];
    const echoes = { room: pair(0.55, 0.5, 0), valley: pair(2.4, 0.16, 1) };
    post({ echoes }, [...echoes.room, ...echoes.valley].map((x) => x.buffer));
    S.whip();
    S.hiss();
    return flush();
  }
  if (e.data < 0) {
    const all = S!.all();
    while (!all.next().done) flush();
    flush();
  }
  post('end');
};
