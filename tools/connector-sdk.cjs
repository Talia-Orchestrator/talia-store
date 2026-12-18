'use strict';

const fs = require('node:fs');
const { validIndependentConnector } = require('./talia-catalog-pack.cjs');

// Converte solo il documento pubblico esportato e già revisionato in Talia.
function storeDefinition(doc) {
  const manifest = doc?.independent_connector;
  if (doc?.format !== 'talia-connector-sdk' || doc.version !== 2 ||
      Object.keys(doc).sort().join(',') !== 'display_name,format,independent_connector,version' ||
      typeof doc.display_name !== 'string' || !doc.display_name.trim() || doc.display_name.length > 100 ||
      /[\x00-\x1f\x7f]/.test(doc.display_name) || Buffer.byteLength(JSON.stringify(doc, null, 2)) > 256 * 1024 ||
      !validIndependentConnector(manifest, manifest?.id)) throw new Error('Documento SDK v2 non valido');
  return { schemaVersion: 1, independent_connector: manifest };
}

if (require.main === module) {
  const input = fs.readFileSync(process.argv[2] || 0, 'utf8');
  process.stdout.write(JSON.stringify(storeDefinition(JSON.parse(input)), null, 2) + '\n');
}
module.exports = { storeDefinition };
