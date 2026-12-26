import fs from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import zlib from 'node:zlib';
import type { NextFunction, Request, Response } from 'express';

const brotli = promisify(zlib.brotliCompress);
const gzip = promisify(zlib.gzip);
const TYPES: Record<string, string> = {
  '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.bin': 'application/octet-stream', '.glb': 'model/gltf-binary',
};

/**
 * Sends scripts and mesh data compressed (about 8 MB becomes 3 MB on a first visit).
 * Each file is packed once and kept in memory; anything it does not handle falls through to express.static.
 */
export function packed(root: string, maxAgeSec: number) {
  const base = path.resolve(root) + path.sep;
  const memo = new Map<string, Promise<Buffer>>();
  return async (req: Request, res: Response, next: NextFunction) => {
    const type = TYPES[path.extname(req.path)];
    const enc = req.acceptsEncodings('br', 'gzip');
    if (!type || !enc || req.headers.range || (req.method !== 'GET' && req.method !== 'HEAD')) return next();
    try {
      const file = path.resolve(base, '.' + decodeURIComponent(req.path));
      if (!file.startsWith(base)) return next();
      const st = await fs.stat(file);
      const tag = `"${st.size.toString(36)}-${Math.floor(st.mtimeMs).toString(36)}-${enc}"`;
      const key = file + tag;
      let body = memo.get(key);
      if (!body) {
        body = fs.readFile(file).then((b) => (enc === 'br' ? brotli(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }) : gzip(b)));
        memo.set(key, body);
        body.catch(() => memo.delete(key));
      }
      const immutable = Boolean(req.query.v) || /-[A-Za-z0-9_-]{8}\./.test(req.path);
      res.set({ 'Content-Type': type, 'Content-Encoding': String(enc), Vary: 'Accept-Encoding', ETag: tag, 'Cache-Control': `public, max-age=${maxAgeSec}${immutable ? ', immutable' : ''}` });
      if (req.headers['if-none-match'] === tag) return void res.status(304).end();
      const data = await body;
      res.set('Content-Length', String(data.length));
      if (req.method === 'HEAD') return void res.end();
      res.end(data);
    } catch {
      if (res.headersSent) return void res.end();
      for (const h of ['Content-Encoding', 'Content-Type', 'ETag', 'Cache-Control', 'Content-Length']) res.removeHeader(h);
      next();
    }
  };
}
