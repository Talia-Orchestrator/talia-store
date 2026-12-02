'use strict';
/** Test del gate di pubblicazione del contratto `discovery` (fail-closed). */
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const { HOST_DISCOVERY_SUPPORT_VERSION, assertDiscoveryPublishable, discoveryPackages } = require('../scripts/discovery-publish-gate.cjs');

function fixture({ discovery = true, minHostVersion = '0.15.0', scope = 'repository' } = {}) {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-gate-'));
  const manifest = { schemaVersion: 1, id: 'talia-connectors/fixture', auth: 'user_choice', scope,
    operations: [{ id: 'list', method: 'GET', route: '/2.0/repositories/{scope}/pullrequests' }] };
  if (discovery) {
    manifest.discovery = { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud', query: { role: 'member' } }] };
  }
  fs.writeFileSync(path.join(directory, 'connector.json'), JSON.stringify({ schemaVersion: 1, independent_connector: manifest }, null, 2) + '\n');
  fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify({ id: 'talia-connectors/fixture', kind: 'connector', version: '1.4.0', name: 'Fixture', description: 'Fixture', publisher: 'talia-connectors', license: 'MIT', minHostVersion }, null, 2) + '\n');
  return directory;
}

test('la costante reale di produzione è la build prerelease esatta della release host (0.18.0-main.49.1)', () => {
  assert.equal(HOST_DISCOVERY_SUPPORT_VERSION, '0.18.0-main.49.1');
});

test('discoveryPackages individua solo i pacchetti con discovery', () => {
  const withDiscovery = fixture();
  const without = fixture({ discovery: false });
  try {
    const found = discoveryPackages([withDiscovery, without]);
    assert.equal(found.length, 1);
    assert.equal(found[0].manifest.id, 'talia-connectors/fixture');
  } finally {
    fs.rmSync(withDiscovery, { recursive: true, force: true });
    fs.rmSync(without, { recursive: true, force: true });
  }
});

test('gate fail-closed: senza supportVersion dichiarato (null) la pubblicazione resta bloccata', () => {
  const directory = fixture();
  try {
    assert.throws(() => assertDiscoveryPublishable([directory], null), /Pubblicazione bloccata/);
    assert.throws(() => assertDiscoveryPublishable([directory], null), /nessuna release host supporta ancora il contratto/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('gate di produzione: minHostVersion stabile 0.18.0 o build precedente bloccano, build esatta 0.18.0-main.49.1 passa', () => {
  const stable = fixture({ minHostVersion: '0.18.0' });
  const olderBuild = fixture({ minHostVersion: '0.18.0-main.49.0' });
  const current = fixture({ minHostVersion: '0.18.0-main.49.1' });
  try {
    assert.throws(() => assertDiscoveryPublishable([stable]), /non corrisponde alla release host con supporto discovery/);
    assert.throws(() => assertDiscoveryPublishable([olderBuild]), /non corrisponde alla release host con supporto discovery/);
    assert.doesNotThrow(() => assertDiscoveryPublishable([current]));
  } finally {
    fs.rmSync(stable, { recursive: true, force: true });
    fs.rmSync(olderBuild, { recursive: true, force: true });
    fs.rmSync(current, { recursive: true, force: true });
  }
});

test('a supporto dichiarato, il gate richiede minHostVersion >= release host', () => {
  const tooOld = fixture({ minHostVersion: '0.15.0' });
  const exact = fixture({ minHostVersion: '0.18.0' });
  const missing = fixture({ discovery: false });
  try {
    assert.throws(() => assertDiscoveryPublishable([tooOld], '0.18.0'), /non corrisponde alla release host con supporto discovery/);
    assert.doesNotThrow(() => assertDiscoveryPublishable([exact], '0.18.0'));
    assert.doesNotThrow(() => assertDiscoveryPublishable([exact, missing], '0.18.0'));
    assert.doesNotThrow(() => assertDiscoveryPublishable([missing]));
  } finally {
    fs.rmSync(tooOld, { recursive: true, force: true });
    fs.rmSync(exact, { recursive: true, force: true });
    fs.rmSync(missing, { recursive: true, force: true });
  }
});

test('regressione 2026-12-02: build esatta passa, stabile 0.18.0 o build precedente bloccano (fix via Store, no rebuild app)', () => {
  const exact = fixture({ minHostVersion: '0.18.0-main.49.1' });
  const olderBuild = fixture({ minHostVersion: '0.18.0-main.49.0' });
  const stable = fixture({ minHostVersion: '0.18.0' });
  try {
    assert.doesNotThrow(() => assertDiscoveryPublishable([exact]));
    assert.throws(() => assertDiscoveryPublishable([olderBuild]), /non corrisponde alla release host con supporto discovery/);
    assert.throws(() => assertDiscoveryPublishable([stable]), /non corrisponde alla release host con supporto discovery/);
  } finally {
    for (const directory of [exact, olderBuild, stable]) fs.rmSync(directory, { recursive: true, force: true });
  }
});
