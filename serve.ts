// Local play server: `node serve.ts [--port 8123]`, then open the
// printed URL. Serves game/ only and refuses anything outside it.

import { readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = resolve(fileURLToPath(new URL('./game', import.meta.url)));
const portFlag = process.argv.indexOf('--port');
const port = portFlag >= 0 ? Number(process.argv[portFlag + 1]) || 8123 : 8123;

const mime: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

createServer((req, res) => {
  const path = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);
  const target = resolve(gameDir, '.' + (path.endsWith('/') ? path + 'index.html' : path));
  if (target !== gameDir && !target.startsWith(gameDir + sep)) {
    res.writeHead(403).end('outside game/');
    return;
  }
  try {
    if (!statSync(target).isFile()) throw new Error('not a file');
    res.writeHead(200, {
      'cache-control': 'no-store',
      'content-type': mime[extname(target).toLowerCase()] ?? 'application/octet-stream',
    });
    res.end(readFileSync(target));
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Gloamspire Descent: http://127.0.0.1:${port}/`);
});
