const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('project and credential images use the evidence folders without duplicate source assets', () => {
  const root = path.join(__dirname, '..');
  const expected = {
    'smart-iot-datalogger': ['circuit', 'dashboard', 'database', 'datalogger1', 'datalogger2', 'foundation', 'pcb', 'system_architecture'].flatMap(name => [name + '.png', name + '.webp']),
    certifications: ['arduino.webp', 'easyeda.webp', 'favoriot-fundamentals.webp', 'smart-factory.webp']
  };
  for (const [group, names] of Object.entries(expected)) {
    assert.equal(fs.existsSync(path.join(root, 'assets/images', group)), false, 'retired source folder');
    assert.deepEqual(fs.readdirSync(path.join(root, 'assets/evidence', group)).sort(), names.sort());
  }
  for (const file of ['index.html', 'projects.html', 'projects/smart-iot-datalogger.html']) {
    assert.doesNotMatch(read(file), /assets\/images\/(?:smart-iot-datalogger|certifications)\//);
  }
  const previews = [...read('index.html').matchAll(/data-preview="([^"]+)"/g)].map(match => match[1]);
  assert.equal(previews.length, 4);
  previews.forEach(ref => assert.match(ref, /^assets\/evidence\/certifications\//));
});

test('datalogger architecture preserves its anchor, evidence image and independent ESP32 branches', () => {
  const page = read('projects/smart-iot-datalogger.html');
  const architecture = page.match(/<section[^>]*id="architecture"[\s\S]*?<\/section>/)[0];
  assert.match(architecture, /data-i18n-text="copy.268">System Architecture</);
  assert.match(page, /href="#architecture"/);
  const diagram = architecture.match(/<figure class="plc-diagram system-diagram"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(diagram, 'accessible native diagram replaces the sequential strip');
  assert.match(diagram, /aria-labelledby="datalogger-architecture-title"/);
  assert.equal((diagram.match(/&#8595;/g) || []).length, 6, 'six directional arrows remain renderable');
  assert.doesNotMatch(diagram, />\?<\/div>|Level \d+ \?/);
  const branches = [...diagram.matchAll(/data-datalogger-path="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(branches, ['storage', 'control', 'remote']);
  assert.match(diagram, /SD Card Storage/);
  assert.match(diagram, /Digital Outputs/);
  assert.match(diagram, /Wi-Fi.*GSM.*LoRa/);
  assert.match(diagram, /HTTP POST.*MQTT/);
  assert.doesNotMatch(diagram, /\bPLC\b|IoT Broker|Historical Analytics/);
  assert.match(architecture, /system_architecture\.webp/);
  assert.match(page, /learning-focused proof of concept/);
});

test('evidence guide maps every placeholder without publishing unreviewed files', () => {
  const guide = read('assets/evidence/industrial-plc-iot-integration/README.md');
  const page = read('projects/industrial-plc-iot-integration.html');
  for (let n = 1; n <= 18; n++) {
    const id = `E${String(n).padStart(2, '0')}`;
    assert.match(guide, new RegExp(`\\| ${id} \\|`));
    assert.match(guide, new RegExp(`e${String(n).padStart(2, '0')}-`));
    assert.match(page, new RegExp(`data-evidence-id="${id}"`));
  }
  assert.match(guide, /D26/);
  assert.match(guide, /8 approved/);
  assert.match(guide, /2 excluded/);
  assert.match(guide, /e03-system-wiring\.jpeg/);
  assert.doesNotMatch(page, /(?:href|src|data-asset)="[^"\n]*(?:e04-sensor-datasheet|e07-register-mapping|e10-broker-communication|e11-broker-payload\.json|e12-realtime-dashboard)/);
});
