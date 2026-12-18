'use strict';

const { buildCatalogV3 } = require('./talia-catalog-pack.cjs');

// Il packer convalida i file locali. Non esportare ricevute, configurazioni o allegati.
function connectorTemplate(directory, { readOnly = false } = {}) {
  const { artifacts } = buildCatalogV3([directory]);
  const [pkg] = JSON.parse(artifacts[0].bytes).packages;
  if (pkg.kind !== 'connector' || !pkg.files['connector.json']) throw new Error('Pacchetto connettore richiesto');
  const manifest = JSON.parse(pkg.files['connector.json']).independent_connector;
  if (!manifest || manifest.id !== pkg.id) throw new Error('Connettore HTTP dichiarativo richiesto');
  if (readOnly) {
    manifest.operations = manifest.operations.filter(op => op.method === 'GET');
    if (!manifest.operations.length) throw new Error('Nessuna operazione di lettura');
    if (manifest.field_help) delete manifest.field_help.writes;
    if (manifest.field_help && !Object.keys(manifest.field_help).length) delete manifest.field_help;
    if (manifest.ui) delete manifest.ui.writeLabel;
  }
  const doc = { format: 'talia-connector-sdk', version: 2, display_name: pkg.name, independent_connector: manifest };
  if (!pkg.name.trim() || pkg.name.length > 100 || /[\x00-\x1f\x7f]/.test(pkg.name)
      || Buffer.byteLength(JSON.stringify(doc, null, 2)) > 256 * 1024) throw new Error('Documento SDK v2 non valido');
  return doc;
}

if (require.main === module) {
  const [directory, flag, ...rest] = process.argv.slice(2);
  if (!directory || (flag !== undefined && flag !== '--read-only') || rest.length) {
    throw new Error('node tools/connector-template.cjs <directory> [--read-only]');
  }
  process.stdout.write(JSON.stringify(connectorTemplate(directory, { readOnly: flag === '--read-only' }), null, 2) + '\n');
}
module.exports = { connectorTemplate };
