const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
const api = () => require('../assets/js/industrial-case.js');

test('architecture and field selection are independent, validated and remembered per variant', () => {
  let state = api().createState();
  assert.equal(state.variant, 'ascii');
  assert.equal(state.component, 'sensors');
  state = api().select(state, 'component', 'database');
  state = api().select(state, 'field', 'lrc');
  state = api().select(state, 'variant', 'tcp');
  state = api().select(state, 'field', 'length');
  state = api().select(state, 'variant', 'ascii');
  assert.equal(state.fields.ascii, 'lrc');
  assert.equal(state.fields.tcp, 'length');
  assert.equal(state.component, 'database');
  assert.equal(api().select(state, 'field', 'crc'), state);
  assert.equal(api().select(state, 'variant', 'unknown'), state);
  assert.equal(api().select(state, 'component', 'gateway'), state);
});

test('educational references have exactly the approved fields and preserve the MBAP boundary', () => {
  const html = read('projects/industrial-plc-iot-integration.html');
  const expected = {
    ascii: ['start', 'address', 'function', 'data', 'lrc', 'end'],
    rtu: ['address', 'function', 'data', 'crc'],
    tcp: ['transaction', 'protocol', 'length', 'unit', 'function', 'data']
  };
  for (const [variant, fields] of Object.entries(expected)) {
    const block = html.match(new RegExp(`<div[^>]*data-frame="${variant}"[\\s\\S]*?<!-- end-frame-${variant} -->`))?.[0];
    assert.ok(block, variant);
    assert.deepEqual([...block.matchAll(/data-frame-field="([^"]+)"/g)].map(m => m[1]), fields);
    assert.deepEqual(api().FRAME_FIELDS[variant], fields);
    for (const field of fields) assert.match(html, new RegExp(`id="frame-${variant}-${field}-detail"`));
  }
  assert.match(html, /MBAP header/);
  assert.match(html, /including Unit ID and the PDU/);
  assert.match(html, /Educational protocol reference/);
  assert.match(html, /actual project communication variant remains unconfirmed/i);
  assert.match(html, /value="ascii" checked/);
});

test('native fallback and seven component panels exist before enhancement', () => {
  const html = read('projects/industrial-plc-iot-integration.html');
  assert.deepEqual([...html.matchAll(/data-node-panel="([^"]+)"/g)].map(m => m[1]), ['sensors','plc','broker','dashboard','subscriber','database','analytics']);
  assert.equal([...html.matchAll(/data-frame-field="/g)].length, 16);
  assert.match(html, /data-protocol-controls hidden/);
  assert.match(html, /<table[^>]*data-register-table/);
  assert.match(html, /No approved register mapping rows available/);
  assert.doesNotMatch(html, /(?:href|src|data-asset)="[^"\n]*(?:e03-system-wiring|e04-sensor-datasheet|e07-register-mapping|e10-broker-communication|e11-broker-payload\.json|e12-realtime-dashboard)/);
  assert.equal([...html.matchAll(/data-evidence-fallback/g)].length,8);
  assert.ok(html.indexOf('src="../assets/js/industrial-case.js"') < html.indexOf('src="../assets/js/i18n.js"'));
  const sections = [...html.matchAll(/<section[^>]*class="card case-section"[\s\S]*?<\/section>/g)];
  assert.equal(sections.length, 11);
  assert.equal([...html.matchAll(/data-evidence-id="/g)].length, 18);
  assert.ok(sections.filter(([s]) => s.includes('<details')).length >= 10);
});

test('missing or incomplete markup keeps the static fallback instead of partially enhancing', () => {
  assert.equal(api().initialize({ querySelector: () => null }), null);
  const root = { querySelectorAll: () => [], querySelector: () => null };
  assert.equal(api().initialize({ querySelector: () => root }), null);
});
