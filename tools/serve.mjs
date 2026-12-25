// Shows the built web version on this computer: node tools/serve.mjs  then open http://localhost:8090
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, normalize, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL(`../app/${process.argv[2] ?? 'dist'}/`, import.meta.url));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.ttf': 'font/ttf', '.png': 'image/png', '.ico': 'image/x-icon', '.css': 'text/css' };
createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([\\/]|\.\.)+/, '');
  let body, type = types[extname(p)] ?? 'application/octet-stream';
  let status = 200;
  for (const f of p ? [p, `${p}.html`, '404.html'] : ['index.html']) {
    try { body = await readFile(join(root, f)); type = types[extname(f)] ?? type; if (f === '404.html') status = 404; break; } catch { /* try the next name */ }
  }
  r.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(body);
}).listen(+(process.env.PORT ?? 8090), '127.0.0.1', () => console.log('Open http://localhost:8090'));
