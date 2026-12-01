const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = 'projects/industrial-plc-iot-integration.html';

test('case study provides addressable sections and all evidence in their relevant sections', () => {
  const html = read(page);
  const placements = { overview: ['E01', 'E02'], problem: [], architecture: ['E03'], 'register-mapping': ['E04', 'E07'], 'modbus-testing': ['E05', 'E06'], 'plc-integration': ['E08', 'E09'], 'broker-integration': ['E10', 'E11'], dashboard: ['E12'], 'database-analytics': ['E13', 'E14', 'E15', 'E16'], capabilities: [], outcome: ['E17', 'E18'] };
  assert.equal([...html.matchAll(/data-evidence-id="E\d{2}"/g)].length, 18);
  for (const [id, evidence] of Object.entries(placements)) {
    const section = html.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0];
    assert.ok(section, id);
    for (const item of evidence) {
      const card = section.match(new RegExp(`<article[^>]*data-evidence-id="${item}"[\\s\\S]*?</article>`))?.[0];
      assert.ok(card, `${item} belongs in ${id}`);
      for (const label of ['Expected evidence', 'Engineering capability', 'Evidence to be added']) assert.ok(card.includes(label), `${item}: ${label}`);
    }
  }
  assert.match(html, /id="contribution"/);
});

test('active surfaces link to the replacement and retirement notice remains usable without JavaScript', () => {
  for (const file of ['index.html', 'projects.html', 'projects/smart-iot-datalogger.html']) {
    const html = read(file);
    assert.ok(html.includes('industrial-plc-iot-integration.html'), file);
    assert.doesNotMatch(html, /smart-rice-machine|Smart Rice|Asnaf|rice distribution|pengagihan beras/i, file);
  }
  const notice = read('projects/smart-rice-machine.html');
  assert.match(notice, /name="robots" content="noindex,follow"/);
  assert.match(notice, /href="industrial-plc-iot-integration.html"/);
  assert.doesNotMatch(notice, /http-equiv="refresh"/i);
  const sitemap = read('sitemap.xml');
  assert.ok(sitemap.includes('industrial-plc-iot-integration.html'));
  assert.ok(!sitemap.includes('smart-rice-machine.html'));
});

test('new case study exposes consistent canonical and social URLs, diagram and separate statuses', () => {
  const html = read(page);
  const url = 'https://nazursyahmi.github.io/projects/industrial-plc-iot-integration.html';
  assert.ok(html.includes(`rel="canonical" href="${url}"`));
  assert.ok(html.includes(`property="og:url" content="${url}"`));
  assert.match(html, /End-to-End System Architecture/);
  assert.match(html, /Engineering project status/);
  assert.match(html, /Supporting portfolio documentation/);
  assert.match(html, /Completed/);
  assert.match(html, /To be added/);
  for (let level = 1; level <= 5; level++) assert.ok(html.includes(`Level ${level}`));
  const resources = html.match(/<aside[^>]*class="commissioning-resources"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(resources);
  for (const name of ['ModScan', 'Modpoll', 'datasheets']) assert.ok(resources.includes(name));
  const operational = html.match(/<div class="plc-architecture"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(operational, 'operational diagram exists');
  for (const component of ['Industrial Modbus Sensors', 'PLC', 'IoT Broker', 'Live Dashboard', 'Backend Data Subscriber', 'Database', 'Historical Analytics']) assert.ok(operational.includes(component), component);
  assert.doesNotMatch(operational, /ModScan|Modpoll/);
  assert.doesNotMatch(html, /MQTT/, 'unconfirmed broker protocol is not attributed to this project');
});
