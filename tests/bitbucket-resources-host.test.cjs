'use strict';
/** Test del wrapper host per il campo Risorse Bitbucket (integration). */
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const host = require('../docs/bitbucket-resources-ui/host-integration/resources-chip-field-host.js');

test('Bitbucket resources: serialize usa una risorsa per riga (formato host)', () => {
  assert.equal(host.serialize(['acme-mobile/app', 'acme-mobile/api']), 'acme-mobile/app\nacme-mobile/api');
  assert.equal(host.serialize([]), '');
  // serialize preserva i tag dati (già normalizzati dal chip); parseSaved fa il trim.
  assert.equal(host.serialize(['acme-mobile/app', '', 'x']), 'acme-mobile/app\nx');
});

test('Bitbucket resources: parseSaved ricostruisce i tag da una config salvata preservando le voci', () => {
  const parsed = host.parseSaved('acme-mobile/app\nacme-mobile/api', 'cloud');
  assert.deepEqual(parsed.tags, ['acme-mobile/app', 'acme-mobile/api']);
  assert.equal(parsed.validCount, 2);
  assert.equal(parsed.invalidCount, 0);
});

test('Bitbucket resources: parseSaved non scarta voci invalide ma le segnala', () => {
  const parsed = host.parseSaved('acme-mobile/app\nnot-a-format\nhttps://x/y', 'cloud');
  assert.equal(parsed.tags.length, 3);
  assert.equal(parsed.validCount, 1);
  assert.equal(parsed.invalidCount, 2);
  assert.deepEqual(parsed.invalid.map((e) => e.value), ['not-a-format', 'https://x/y']);
});

test('Bitbucket resources: round-trip saved <-> serialize preserva le config esistenti', () => {
  const saved = 'acme-mobile/app\nacme-mobile/api';
  const parsed = host.parseSaved(saved, 'cloud');
  assert.equal(host.serialize(parsed.tags), saved);
});

test('Bitbucket resources: la sola chiave di progetto non è valida per Data Center', () => {
  assert.equal(host.isSyntaxValid('datacenter', 'PAY'), false);
  assert.equal(host.isSyntaxValid('datacenter', 'PAY/repo-pagamenti'), true);
});

test('Bitbucket resources: il progetto-da-solo resta non valido anche in Cloud (serve repo)', () => {
  assert.equal(host.isSyntaxValid('cloud', 'acme-mobile'), false);
  assert.equal(host.isSyntaxValid('cloud', 'acme-mobile/app'), true);
});

test('Bitbucket resources: la modalità datacenter usa progetto/repository', () => {
  const parsed = host.parseSaved('PAY/repo-pagamenti', 'datacenter');
  assert.equal(parsed.validCount, 1);
  assert.equal(parsed.invalidCount, 0);
  assert.equal(host.serialize(parsed.tags), 'PAY/repo-pagamenti');
});