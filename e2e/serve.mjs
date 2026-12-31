/** Serves the finished builds for the browser tests: the demo on 4181, the real app on 4182, and the real app with a login on 4183. */
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
const serve = (dir, port) => createServer(async (req, res) => {
  const path = normalize(new URL(req.url ?? '/', 'http://x').pathname);
  const file = path === '/' ? '/index.html' : path;
  try {
    const body = await readFile(join(import.meta.dirname, '..', dir, file));
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404).end(); }
}).listen(port, '127.0.0.1');
serve('dist-demo', 4181);
serve('dist', 4182);
serve('dist-login', 4183);
