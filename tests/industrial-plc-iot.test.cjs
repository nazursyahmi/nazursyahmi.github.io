const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const page = 'projects/industrial-plc-iot-integration.html';

test('case study preserves sections and canonical evidence associations', () => {
  const html = read(page);
  for (const id of ['overview','problem','architecture','register-mapping','modbus-testing','plc-integration','broker-integration','dashboard','database-analytics','capabilities','outcome']) assert.match(html,new RegExp('id="'+id+'"'));
  assert.equal([...html.matchAll(/data-evidence-id="E\d{2}"/g)].length,18);
  assert.match(html,/id="contribution"/);
  assert.match(html,/data-context="architecture"/);
  assert.match(html,/id="evidence-e06"[^>]*data-classification="software-reference"/);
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
  assert.match(html, /id="documentation-status"[^>]*hidden/);
  assert.match(html, /Completed/);
  assert.match(html, /In progress/);
  for (let level = 1; level <= 5; level++) assert.ok(html.includes(`Level ${level}`));
  const resources = html.match(/<aside[^>]*class="commissioning-resources"[\s\S]*?<\/aside>/)?.[0];
  assert.ok(resources);
  for (const name of ['ModScan', 'Modbus Poll', 'Datasheets']) assert.ok(resources.includes(name));
  const operational = html.match(/<div class="plc-architecture"[\s\S]*?<\/figure>/)?.[0];
  assert.ok(operational, 'operational diagram exists');
  for (const component of ['Industrial Modbus Sensors', 'PLC Controller', 'MQTT Broker', 'Live Dashboard', 'Backend Data Subscriber', 'Database', 'Historical Analytics']) assert.ok(operational.includes(component), component);
  assert.doesNotMatch(operational, /ModScan|Modpoll/);
  assert.match(html, /MQTT/);
  assert.equal([...html.matchAll(/data-connection=/g)].length, 6);
});

test('graphical presentation retains technical interpretation and evidence approval boundaries', () => {
  const html = read(page);
  for (const key of ['plc.mapping.address.body', 'plc.mapping.function.body', 'plc.mapping.parameters.body', 'plc.mapping.type.body', 'plc.mapping.order.body', 'plc.mapping.scaling.body', 'plc.mapping.process', 'plc.testing.limit', 'plc.plc.limit', 'plc.broker.protocol', 'plc.dashboard.limit', 'plc.database.limit', 'plc.s2.limits']) {
    assert.ok(html.includes(`data-i18n-text="${key}"`), key);
  }
  assert.match(html, /<details class="case-disclosure"/);
  assert.match(html, /data-register-table/);
  assert.doesNotMatch(html, /(?:href|src|data-asset)="[^"\n]*(?:e03-system-wiring|e04-sensor-datasheet|e07-register-mapping|e10-broker-communication|e11-broker-payload\.json|e12-realtime-dashboard)/);
  assert.equal([...html.matchAll(/data-publication="cleared"/g)].length,8);
  assert.equal([...html.matchAll(/data-evidence-record/g)].length, 18);
});
