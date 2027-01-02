// What the licenses add up to: recognized from their words, added up by rules, and never guessed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LICENSES, CLASHES, ROWS, readLicense, addUp, rows, licenseSums, report } from '../kit/licenses.mjs';

const here = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const MIT = fs.readFileSync(path.join(here, 'LICENSE'), 'utf8');
const DISCLAIM = 'THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.';
const BSD2 = `Copyright (c) 2020, A. Maker
All rights reserved.

Redistribution and use in source and binary forms, with or without modification, are permitted provided that the following conditions are met:

1. Redistributions of source code must retain the above copyright notice, this list of conditions and the following disclaimer.
2. Redistributions in binary form must reproduce the above copyright notice, this list of conditions and the following disclaimer in the documentation and/or other materials provided with the distribution.

${DISCLAIM}`;
const BSD3 = BSD2.replace('\n\nTHIS', '\n3. Neither the name of the Ink Company nor the names of its contributors may be used to endorse or promote products derived from this software without specific prior written permission.\n\nTHIS');
const ISC = 'ISC License\n\nCopyright 2020 B. Maker\n\nPermission to use, copy, modify, and/or distribute this software for any purpose with or without fee is hereby granted, provided that the above copyright notice and this permission notice appear in all copies.\n\nTHE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.';
const FILES = { LICENSE: MIT, mit: MIT, bsd2: BSD2, bsd3: BSD3, isc: ISC };
const read = f => { assert.ok(f in FILES, f); return FILES[f]; };
const ink = (more = {}) => ({ name: 'Ink', href: 'https://example.org/ink', license: 'MIT', text: 'mit', ships: true, ...more });
const site = (projects = [], decided = []) => ({ name: 'Atlas', license: { page: 'license.html', text: 'LICENSE', sums: { decided } }, uses: { projects } });
const asks = (p, d) => addUp(site(p, d), read).asks;
const with_ = (files, run) => { Object.assign(FILES, files); try { return run(); } finally { for (const k of Object.keys(files)) delete FILES[k]; } };

test('each short license is recognized, whoever made it and however it is wrapped, and alone', () => {
  for (const [id, text] of [['MIT', MIT], ['BSD-2-Clause', BSD2], ['BSD-3-Clause', BSD3], ['ISC', ISC], ['0BSD', ISC.replace(/, provided[^.]*/, '').replace('ISC License', '')]]) {
    for (const t of [text, text.replace(/\s+/g, ' '), text.replace(/^/gm, '// '), text.replace(/"/g, '“')]) {
      const r = readLicense(t);
      assert.deepEqual(r.found, [id], t.slice(0, 80));
      if (t === text) assert.deepEqual(r.rest, [], id);
    }
  }
});

test('several licenses in one file are each found, with nothing left over', () => {
  assert.deepEqual(readLicense([MIT, 'Ink 2.0', BSD3, 'Paper, https://example.org', ISC].join('\n\n')), { found: ['MIT', 'ISC', 'BSD-3-Clause'], rest: [], like: [] });
});

test('one word changed, and it is no longer that license', () => {
  for (const [from, to] of [['free of charge', 'for a small charge'], ['without restriction', 'without restriction, except for evil'], ['and/or sell', 'but not sell']]) {
    const r = readLicense(MIT.replace(from, to));
    assert.deepEqual(r.found, [], to);
    assert.ok(r.rest.length, to);
  }
  FILES.odd = BSD2.replace('THIS SOFTWARE IS', 'THIS IS');
  const [a] = asks([ink({ license: 'BSD-2-Clause', text: 'odd' })]);
  assert.match(a.says, /reads like BSD, and its words are not the standard ones/);
  assert.equal(asks([ink({ license: 'BSD-2-Clause', text: 'odd' })]).length, 1);
  delete FILES.odd;
});

test('terms beside a license are asked about; names, headings, and copyright lines are not', () => {
  assert.deepEqual(readLicense(`The MIT License (MIT)\n\n${MIT}`).rest, []);
  for (const extra of ['Not for commercial use.', 'You must send the author a postcard.', 'Licensed under the GPL.', 'The pictures are under another license.', 'Ink Pro License', 'GPL License', 'See TERMS for the rights you have.']) assert.deepEqual(readLicense(`${MIT}\n\n${extra}`).rest, [extra]);
});

test('what ships, which of two licenses, and a license with no file are asked, and not guessed', () => {
  assert.match(asks([ink({ ships: undefined })])[0].says, /Does Ink go out with Atlas\?/);
  assert.match(asks([ink({ license: 'MIT OR ISC' })])[0].says, /offers a choice: MIT or ISC/);
  assert.deepEqual(asks([ink({ license: 'MIT OR ISC', chosen: 'MIT' })]), []);
  assert.match(asks([ink({ text: undefined })])[0].says, /names no file with its license/);
  assert.match(asks([ink({ license: 'ISC' })]).map(a => a.says).join('\n'), /The config says Ink is ISC, and mit has MIT in it too/);
  const r = addUp(site([ink({ ships: false, text: undefined })]), read);
  assert.deepEqual([r.asks.length, r.out.map(p => p.name)], [0, ['Ink']]);
  FILES.both = MIT + '\n\n' + ISC;
  assert.deepEqual(addUp(site([ink({ license: 'MIT OR ISC', chosen: 'ISC', text: 'both' })]), read).parts.map(p => p.id), ['MIT', 'ISC']);   // Atlas's own, and the one taken
  delete FILES.both;
});

test('an unknown license waits for a person, whose answer lasts until its words change', () => {
  FILES.own = 'The Ink License\n\nYou may use this ink. You must not draw maps with it.';
  const p = ink({ license: 'Ink', text: 'own' }), [a, ...more] = asks([p]);
  assert.match(a.says, /not a license the kit knows/);
  assert.equal(more.length, 0);
  const d = { about: a.id, why: 'Read on 1 January 2027.', rows: [{ can: 'Draw maps with it', answer: 'No', know: 'Ask the maker first.' }] };
  assert.deepEqual(asks([{ ...p, license: undefined }], [d]), []);
  const html = licenseSums(site([{ ...p, license: undefined }], [d]), read);
  assert.match(html, /Draw maps with it<\/th><td>No<\/td><td>Ask the maker first\.<\/td><td>The license of Ink/);
  assert.match(html, /What a person decided[^]*Ink\. Read on 1 January 2027\./);
  assert.ok(!html.includes(a.id));
  FILES.own += ' Nor charts.';
  const again = asks([{ ...p, license: undefined }], [d]).map(x => x.says).join('\n');
  assert.match(again, /not a license the kit knows/);
  assert.match(again, /nothing asks that any more/);
  delete FILES.own;
});

test('an answer needs a reason, and a license the kit knows', () => {
  with_({ odd: MIT + '\n\nYou must be kind.' }, () => {
    const p = ink({ text: 'odd' }), about = asks([p])[0].id;
    assert.match(asks([p], [{ about }])[0].says, /has no why/);
    assert.throws(() => addUp(site([p], [{ about, why: 'x', as: 'NICE' }]), read), /isn’t one the kit knows/);
  });
});

test('the strictest answer counts, and says which license, where in it, and for what', () => {
  const t = Object.fromEntries(rows(addUp(site([ink(), ink({ name: 'Paper', license: 'BSD-3-Clause', text: 'bsd3' })]), read)).map(r => [r.can, r]));
  assert.equal(t['Use it at work, or in a product you sell'].answer, 'Yes');
  const e = t['Say the makers endorse your product'];
  assert.deepEqual([e.answer, e.says], ['Not without asking', [{ id: 'BSD-3-Clause', where: 'condition 3', who: ['Paper'] }]]);
  assert.ok(t['Leave out the notices'].all);
  assert.equal(t['Sell a part of it by itself'], undefined);   // no license here speaks of it
});

test('licenses that don’t go together are pointed out, and so is one that reaches the whole work', () => {
  // The long texts aren't in this repository, so a person's answer stands in for reading them.
  with_({ g: 'You must read G.', a: 'You must read A.' }, () => {
    const g = ink({ name: 'G', license: undefined, text: 'g' }), a = ink({ name: 'A', license: undefined, text: 'a' });
    const [x, y] = asks([g, a]).map(q => q.id), d = [{ about: x, why: 'Read.', as: 'GPL-2.0' }, { about: y, why: 'Read.', as: 'Apache-2.0' }];
    const says = asks([g, a], d).map(q => q.says).join('\n');
    assert.match(says, /GPL-2\.0 \(G\) and Apache-2\.0 \(A\) don’t go together in one work: https:\/\/www\.gnu\.org/);
    assert.match(says, /G is under GPL-2\.0, and Atlas isn’t/);
    assert.deepEqual(asks([g, a], [...d, { about: 'GPL-2.0 with Apache-2.0', why: 'Two programs.' }, { about: 'GPL-2.0 reaches', why: 'A program of its own.' }]), []);
  });
});

test('nothing is drawn while anything is left to decide, and the report says how to answer', () => {
  const s = site([ink({ ships: undefined })]);
  assert.throws(() => licenseSums(s, read), e => /Does Ink go out/.test(e.wrong[0]));
  assert.match(report(s, read), /To decide \(1\)[^]*give Ink ships: true/);
  assert.match(report(site([ink()]), read), /Nothing left to decide/);
  const html = licenseSums(site([ink()]), read);
  assert.match(html, /not legal advice/);
  assert.doesNotMatch(html, /undefined|\son[a-z]+=|style=/);
});

test('the table of licenses is whole: each row it has is one there is, with what to know and where it says so', () => {
  const keys = new Set(ROWS.map(r => r[0]));
  for (const [id, l] of Object.entries(LICENSES)) {
    assert.match(l.url, /^https:\/\//, id);
    for (const [k, v] of Object.entries(l)) if (keys.has(k) && v[0] > 0) assert.ok(v[1] && (v[2] || l.copyleft || l.lesser), `${id}: ${k}`);
  }
  for (const [pair, source] of CLASHES) { for (const id of pair) assert.ok(LICENSES[id]); assert.match(source, /^https:/); }
});

test('what a shipped project uses in its turn is asked about, until a license file here has its license', () => {
  const MIT = fs.readFileSync(new URL('../LICENSE', import.meta.url), 'utf8'), asks = (uses, more = {}, decided = []) => addUp(site([{ name: 'Ink', license: 'MIT', text: 'LICENSE', ships: true, uses, ...more }], decided), () => MIT).asks.map(a => a.id);
  assert.deepEqual(asks([{ name: 'Soot', license: 'MIT' }]), []);
  assert.deepEqual(asks([{ name: 'Soot', license: 'ISC' }]), ['Soot, in Ink']);
  assert.deepEqual(asks([{ name: 'Soot' }]), ['Soot, in Ink']);
  assert.deepEqual(asks([{ name: 'Soot', license: 'MIT', uses: [{ name: 'Wood', license: 'Zlib' }] }]), ['Wood, in Ink'], 'however deep');
  assert.deepEqual(asks([{ name: 'Soot', license: 'ISC', ships: false }]), []);
  assert.deepEqual(asks([{ name: 'Soot', license: 'ISC' }], { ships: false }), []);
  assert.deepEqual(asks([{ name: 'Soot', license: 'ISC' }], {}, [{ about: 'Soot, in Ink', why: 'It is left out of the build.' }]), []);
});
