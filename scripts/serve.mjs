#!/usr/bin/env node
// Shows the site on your own computer, close to how GitHub Pages will (the guide's Markdown is shown as it is typed):
//   npm start               → http://localhost:4340/  (and opens it in your browser)
//   npm start -- 8080       → on that port, and no other
//   npm start -- -v         → also says which folder it serves (MASTHEAD_VERBOSE=1 does the same)
// When the port is busy: a server already running for this same folder is asked to stop, and this one takes its place
// (it was showing the same files); if another program has the port, the next free one is used, and it says so.
// Plain Node, no dependencies. Only your computer can reach it (it listens on 127.0.0.1).
import http from 'node:http';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

// MASTHEAD_ROOT: bin/serve runs a copy of this from outside the repository, on whichever branch is checked out.
const root = path.resolve(process.env.MASTHEAD_ROOT || path.join(path.dirname(fileURLToPath(import.meta.url)), '..'));
const args = process.argv.slice(2);
const verbose = Boolean(process.env.MASTHEAD_VERBOSE) || args.some(a => a === '-v' || a === '--verbose');
const asked = Number(args.find(a => /^\d+$/.test(a))) || 0;   // a port named on the command line: that one or none
const FIRST = 4340, TRIES = 10;
// One slash where there are several, and none after a file's name; what follows ? or # is left as it is.
const tidyPath = url => { const [, p, rest] = /^([^?#]*)(.*)$/s.exec(url); return ('/' + p).replace(/[\\/]+/g, '/').replace(/(\.(?:html|md|js|css|json|svg|png))\/$/i, '$1') + rest; };
const page = tidyPath(process.env.MASTHEAD_PAGE || '/');   // the page to open first
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.yml': 'application/yaml; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp'
};

// Which folder a server shows, and how a newer one asks it to stop. Only from this computer by name (no other site's
// page can reach it by pointing a domain here), and stopping needs a header a page on another site can't send.
const ABOUT = '/__masthead-serve';
const owner = Number(process.env.MASTHEAD_OWNER) || process.pid;   // bin/serve's own process, which switches the branch back

const server = http.createServer((req, res) => {
  if (req.url === ABOUT && /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || '')) {
    if (req.method === 'POST' && req.headers['x-masthead-serve'] === 'stop') {
      res.writeHead(200, { connection: 'close' }).end('stopping', () => {
        console.log('Stopped: a newer one for this folder took its place.');
        process.exit(0);
      });
      return;
    }
    res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store', connection: 'close' }).end(JSON.stringify({ app: 'masthead.inator', root, owner }));
    return;
  }
  // An address with a slash too many (//kit/, /site//cite.html, page.html/), easily pasted by mistake: to the right one.
  const tidy = tidyPath(req.url);
  if (tidy !== req.url) { res.writeHead(302, { location: tidy, 'cache-control': 'no-store' }).end(); return; }
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch { res.writeHead(400).end(); return; }
  let file = path.join(root, rel);
  if (!file.startsWith(root + path.sep) && file !== root) { res.writeHead(403).end(); return; }   // nothing outside the repository
  if (path.relative(root, file).split(path.sep).some(p => p.startsWith('.') && p.length > 1)) { res.writeHead(404).end(); return; }  // no .git
  try {
    if (fs.statSync(file).isDirectory()) {
      // /kit → /kit/, as GitHub Pages does, so the page's relative links (kit.css) resolve.
      if (!rel.endsWith('/')) { res.writeHead(301, { location: rel + '/' + new URL(req.url, 'http://localhost').search }).end(); return; }
      file = path.join(file, 'index.html');
    }
  } catch { /* falls through to 404 */ }
  fs.readFile(file, async (error, body) => {
    if (error) {
      // A document's page (CHANGELOG.html, or kit/ for its README), which GitHub Pages makes from the Markdown.
      const md = file.endsWith(`${path.sep}index.html`) ? path.join(path.dirname(file), 'README.md') : file.replace(/\.html$/, '.md');
      if (file.endsWith('.html') && fs.existsSync(md)) {
        try {
          const from = f => import(pathToFileURL(path.join(root, f)));   // the kit of the branch being shown
          const [{ docPage }, { esc }] = await Promise.all([from('kit/doc-page.mjs'), from('kit/build.mjs')]);
          const html = docPage(root, md, { render: t => `<h1>${esc(/^# (.+)/m.exec(t)?.[1] || '')}</h1><pre>${esc(t)}</pre>`, slug: s => s.toLowerCase().replace(/\W+/g, '-') });
          if (html) { res.writeHead(200, { 'content-type': TYPES['.html'], 'cache-control': 'no-store' }).end(html); return; }
        } catch { /* a branch whose kit has no doc-page.mjs: not found */ }
      }
      res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found: ' + rel);
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' });
    res.end(body);
  });
});

const say = m => console.error(m);
const pause = ms => new Promise(done => setTimeout(done, ms));
const free = port => new Promise(done => {
  const probe = net.createServer();
  probe.once('error', () => done(false));
  probe.listen(port, '127.0.0.1', () => probe.close(() => done(true)));
});
const ask = (port, method = 'GET') => new Promise(done => {
  const req = http.request({ host: '127.0.0.1', port, path: ABOUT, method, timeout: 800, agent: false, headers: { 'x-masthead-serve': method === 'POST' ? 'stop' : 'about' } }, res => {
    let body = '';
    res.on('data', d => { body += d; if (body.length > 4096) req.destroy(); }).on('end', () => done(body)).on('error', () => done(''));
  });
  req.on('timeout', () => req.destroy()).on('error', () => done('')).end();
});
const running = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };   // signal 0 only looks

/** Stop a server for this same folder on `port`, if there is one, and wait until it (and its bin/serve) has finished. */
async function takeOver(port) {
  let it;
  try { it = JSON.parse(await ask(port)); } catch { return; }
  if (it?.app !== 'masthead.inator' || it.root !== root) return;
  await ask(port, 'POST');
  // Its bin/serve switches the branch back as it ends: wait for that, so two never switch branches at once.
  for (let i = 0; i < 50 && ((Number.isInteger(it.owner) && it.owner > 0 && running(it.owner)) || !await free(port)); i++) await pause(100);
}

/** The port to use, or 0 when there is none (and it has said why). */
async function pick(wanted) {
  const ports = wanted ? [wanted] : Array.from({ length: TRIES }, (_, i) => FIRST + i);
  for (const port of ports) {
    if (!await free(port)) await takeOver(port);
    if (await free(port)) {
      if (port !== ports[0]) say(`Another program is using port ${ports[0]}, so this is on ${port}.`);
      return port;
    }
  }
  say(wanted ? `Another program is using port ${wanted}. Choose another, or leave the port out and a free one is found.`
    : `Ports ${FIRST} to ${FIRST + TRIES - 1} are all in use. Stop one of those programs, or name another port.`);
  return 0;
}

function start(port) {
  server.on('error', e => { say(e.code === 'EADDRINUSE' ? `Port ${port} was just taken by another program. Run this again.` : e.message); process.exit(1); });
  server.listen(port, '127.0.0.1', () => {
    const url = `http://localhost:${port}${page}`;
    console.log(verbose ? `masthead.inator: ${url}\nServing ${root}. Press Ctrl+C to stop.` : `${url}   (Ctrl+C to stop)`);
    if (!process.env.NO_OPEN) {
      const opener = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'explorer' : 'xdg-open';
      execFile(opener, [url], () => {});   // if there's no browser to open, the address above is enough
    }
  });
}

// --pick (bin/serve, before it switches branches): stop any server for this folder, print the port to use, and end.
if (args.includes('--pick')) {
  for (const port of new Set([...(asked ? [asked] : []), ...Array.from({ length: TRIES }, (_, i) => FIRST + i)])) if (!await free(port)) await takeOver(port);
  const port = await pick(asked);
  if (port) console.log(port);
  process.exit(port ? 0 : 1);
}
const port = await pick(asked);
if (port) start(port); else process.exitCode = 1;
