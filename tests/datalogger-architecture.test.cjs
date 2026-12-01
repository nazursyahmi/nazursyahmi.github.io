const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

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
  assert.match(guide, /Present locally; review and publication approval pending/);
  assert.match(guide, /e03-system-wiring\.jpeg/);
  assert.doesNotMatch(page, /href="[^"\n]*\/e\d\d-|src="[^"\n]*\/e\d\d-/);
});
