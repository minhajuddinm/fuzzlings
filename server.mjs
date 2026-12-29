// Serves the game to this computer only: http://localhost:8090  (the Quest reaches it over USB, see start-quest.ps1)
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), port = 8090, T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.woff2': 'font/woff2' };
http.createServer((q, s) => { let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') p = '/index.html'; const f = path.normalize(path.join(root, p)); if (!f.startsWith(root + path.sep)) { s.writeHead(403); return s.end(); }
  fs.readFile(f, (e, b) => { if (e) { s.writeHead(404); return s.end('Not found'); } s.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); s.end(b); }); }).listen(port, '127.0.0.1', () => console.log(`Fuzzlings: http://localhost:${port}`));
