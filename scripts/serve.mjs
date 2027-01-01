// Shows the site on this computer: npm start, or node scripts/serve.mjs <port>. No packages, so the guide's Markdown is
// shown as it is typed; GitHub Pages formats it.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docPage } from '../kit/doc-page.mjs';
import { esc } from '../kit/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), port = Number(process.argv[2]) || 4340;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8' };
http.createServer((req, res) => {
  const no = () => res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found');
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { return no(); }
  const file = path.join(root, rel.endsWith('/') ? rel + 'index.html' : rel);
  if (!file.startsWith(root) || rel.split('/').some(p => p.startsWith('.'))) return no();
  if (fs.existsSync(file) && fs.statSync(file).isFile()) return res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(file));
  const md = rel.endsWith('/') ? rel + 'README.md' : /\.html$/.test(rel) && rel.replace(/\.html$/, '.md');
  const page = md && docPage(root, path.join(root, md), { render: t => `<h1>${esc(/^# (.+)/m.exec(t)?.[1])}</h1><pre>${esc(t)}</pre>`, slug: s => s.toLowerCase().replace(/\W+/g, '-') });
  return page ? res.writeHead(200, { 'content-type': TYPES['.html'] }).end(page) : no();
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}/`));
