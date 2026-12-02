#!/usr/bin/env node
'use strict';
/** CLI del gate di pubblicazione discovery: esito esplicito, exit code per la QA. */
const fs = require('node:fs');
const path = require('node:path');
const { includeConnectorPackage } = require('./connector-selection.cjs');
const { HOST_DISCOVERY_SUPPORT_VERSION, assertDiscoveryPublishable, discoveryPackages } = require('./discovery-publish-gate.cjs');
const storeRoot = path.resolve(__dirname, '..');
const connectorRoot = path.join(storeRoot, 'packages', 'connectors');
const directories = fs.readdirSync(connectorRoot)
  .filter(name => fs.statSync(path.join(connectorRoot, name)).isDirectory() && includeConnectorPackage(name))
  .map(name => path.join(connectorRoot, name));
try {
  const withDiscovery = discoveryPackages(directories);
  assertDiscoveryPublishable(directories);
  if (!withDiscovery.length) {
    process.stdout.write('Nessun pacchetto dichiara discovery: gate non applicabile.\n');
    return;
  }
  const minHostOf = entry => {
    try {
      const extension = JSON.parse(fs.readFileSync(path.join(entry.directory, 'talia-extension.json'), 'utf8'));
      return extension.minHostVersion ?? 'assente';
    } catch (_) { return 'assente'; }
  };
  process.stdout.write(
    `Gate discovery OK: ${withDiscovery.map(entry => `${entry.manifest.id} (minHostVersion ${minHostOf(entry)})`).join(', ')} ` +
    `compatibili con la release host di supporto ${HOST_DISCOVERY_SUPPORT_VERSION}.\n`
  );
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
}
