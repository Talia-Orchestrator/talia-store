'use strict';
const fs = require('node:fs');
const { crc32 } = require('node:zlib');
const { validateConnectorTemplate } = require('./talia-catalog-pack.cjs');

// Un solo file pubblico senza percorsi. Nessuna lettura della configurazione locale.
function sdkDocument(doc) {
  if (doc?.schemaVersion !== 1 || !doc.template?.form || Object.keys(doc).length !== 2)
    throw Error('È richiesto un template MCP con form v1');
  const view = doc.template;
  validateConnectorTemplate(view, view.id);
  const fields = view.fields || [];
  return {
    format: 'talia-connector-sdk',
    version: 1,
    auth_mode: 'none',
    display_name: view.display_name,
    instructions: view.description_en,
    documentation_url: view.documentation_url,
    transport: {
      kind: 'stdio',
      command: view.command_hint,
      args: view.args,
      env: Object.fromEntries(fields.map((f) => [f.env, { $input: f.key }])),
    },
    fields: fields.map((f) => ({
      id: f.key,
      label: f.label_en,
      type: 'secret',
      secret: true,
      personal: true,
      required: !!f.required,
    })),
    form: view.form,
  };
}
function buildZip(doc) {
  const name = Buffer.from('connector.json');
  const bytes = Buffer.from(JSON.stringify(sdkDocument(doc), null, 2));
  if (bytes.length > 256 * 1024) throw Error('Modello troppo grande');
  const header = Buffer.alloc(30),
    central = Buffer.alloc(46),
    end = Buffer.alloc(22);
  header.writeUInt32LE(0x04034b50);
  header.writeUInt16LE(20, 4);
  header.writeUInt32LE(crc32(bytes), 14);
  header.writeUInt32LE(bytes.length, 18);
  header.writeUInt32LE(bytes.length, 22);
  header.writeUInt16LE(name.length, 26);
  central.writeUInt32LE(0x02014b50);
  central.writeUInt16LE(20, 4);
  header.copy(central, 6, 4, 30);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(1, 8);
  end.writeUInt16LE(1, 10);
  end.writeUInt32LE(central.length + name.length, 12);
  end.writeUInt32LE(header.length + name.length + bytes.length, 16);
  return Buffer.concat([header, name, bytes, central, name, end]);
}
if (require.main === module) {
  const [input, output] = process.argv.slice(2);
  if (!input || !output) throw Error('node tools/connector-form-zip.cjs connector.json output.zip');
  fs.writeFileSync(output, buildZip(JSON.parse(fs.readFileSync(input, 'utf8'))), { flag: 'wx' });
}
module.exports = { sdkDocument, buildZip };
