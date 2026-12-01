const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const api = () => require('../assets/js/certificates.js');
const fixture = () => ['C19', 'C01', 'C03'].map((id, index) => ({ id, category: 'hardware', hidden: false, featuredOrder: String(index + 1), displayOrder: String(index), href: `doc/certifications/public/${id}.pdf`, downloadHref: `doc/certifications/public/${id}.pdf`, format: 'pdf', preview: `assets/evidence/certifications/${id}.webp` }));

test('manual featured positions determine order and hidden ordinary records do not inflate counts', () => {
  const records = fixture().reverse();
  records.push({ ...records[0], id: 'C20', hidden: true, featuredOrder: '' });
  assert.deepEqual(api().validateInventory(records), []);
  const summary = api().summarizeInventory(records);
  assert.equal(summary.total, 3);
  assert.deepEqual(summary.featured.map(record => record.id), ['C19', 'C01', 'C03']);
  assert.equal(summary.categories.hardware, 3);
});

test('duplicate IDs, duplicate or missing positions and hidden featured records are rejected', () => {
  for (const mutate of [r => r.push({...r[0]}), r => r[1].featuredOrder = '1', r => r[1].featuredOrder = '', r => r[1].hidden = true, r => r[1].featuredOrder = '4']) {
    const records = fixture(); mutate(records);
    assert.ok(api().validateInventory(records).length, 'invalid selection must not be silently repaired');
  }
});

test('PDF, JPG, JPEG and PNG are supported case-insensitively; inconsistent paths and missing previews fail', () => {
  for (const format of ['pdf', 'JPG', 'jpeg', 'PNG']) {
    const records = fixture();
    records[0].format = format;
    records[0].href = records[0].downloadHref = `doc/certifications/public/approved.${format}`;
    assert.deepEqual(api().validateInventory(records), []);
  }
  for (const mutate of [r => r[0].format = 'svg', r => r[0].downloadHref = 'different.pdf', r => r[0].preview = '', r => r[0].href = '', r => r[0].displayOrder = 'bad']) {
    const records = fixture(); mutate(records);
    assert.ok(api().validateInventory(records).length);
  }
});

test('source HTML provides exactly twenty unique, correctly categorized credentials and approved feature order', () => {
  const html = read('index.html');
  const expected = {
    'electronics-hardware': ['C01','C11','C12','C13','C19'],
    'embedded-iot': ['C02','C04','C05','C06','C07'],
    'industrial-communication': ['C03','C08','C09','C10'],
    'software-dashboard': ['C14','C15','C16','C17'],
    'reliability-development': ['C18','C20']
  };
  const ids = [...html.matchAll(/data-certificate-id="(C\d{2})"/g)].map(m => m[1]);
  assert.equal(ids.length, 20); assert.equal(new Set(ids).size, 20);
  assert.match(html, /data-cert-total>20</);
  const positions = [];
  for (const [category, values] of Object.entries(expected)) {
    const group = html.match(new RegExp(`<details[^>]*data-cert-category="${category}"[\\s\\S]*?</details>`))?.[0];
    assert.ok(group, category);
    assert.deepEqual([...group.matchAll(/data-certificate-id="(C\d{2})"/g)].map(m => m[1]).sort(), values.slice().sort());
    assert.ok(group.includes(`data-category-count>${values.length}<`), category);
    for (const match of group.matchAll(/<li[^>]*data-certificate-id="(C\d{2})"[^>]*data-featured-order="([123])"/g)) positions.push([Number(match[2]), match[1]]);
  }
  assert.deepEqual(positions.sort().map(p => p[1]), ['C19','C01','C03']);
  assert.ok(html.indexOf('src="assets/js/certificates.js"') < html.indexOf('src="assets/js/i18n.js"'));
});

test('all public view/download and preview paths exist, match formats, and use sanitized EasyEDA assets', () => {
  const html = read('index.html');
  const records = [...html.matchAll(/<li[^>]*data-certificate-id="(C\d{2})"[\s\S]*?<\/li>/g)];
  assert.equal(records.length, 20);
  for (const [card, id] of records) {
    const view = card.match(/<a[^>]*data-cert-view[^>]*>/)?.[0];
    const download = card.match(/<a[^>]*data-cert-download[^>]*>/)?.[0];
    assert.ok(view && download, id);
    const href = tag => tag.match(/href="([^"]+)"/)[1];
    assert.equal(href(view), href(download), id);
    assert.match(download, /\bdownload/);
    assert.match(view, /target="_blank"/);
    for (const ref of [href(view), card.match(/data-preview="([^"]+)"/)?.[1]].filter(Boolean)) assert.ok(fs.existsSync(path.join(root, decodeURIComponent(ref))), ref);
    assert.match(href(view), /\.(pdf|jpe?g|png)$/i);
    if (id === 'C19') assert.match(href(view), /public\/easyeda-professional\.jpg$/);
  }
  assert.doesNotMatch(html, /4355963A/);
});

test('credential types and date semantics do not promote attendance or preparation into certification', () => {
  const html = read('index.html');
  const record = id => html.match(new RegExp(`<li[^>]*data-certificate-id="${id}"[\\s\\S]*?</li>`))[0];
  assert.match(record('C19'), /data-credential-type="examination-pass"/);
  assert.match(record('C20'), /data-credential-type="attendance"/);
  assert.match(record('C13'), /data-credential-type="preparation"/);
  assert.match(record('C01'), /data-date-type="exam"/);
  assert.match(record('C04'), /data-date-type="training"/);
  assert.match(record('C03'), /data-date-type="document"/);
});
