'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const packer = require('../tools/talia-catalog-pack.cjs');
const categoryIndex = require('../scripts/category-index.cjs');

const root = path.resolve(__dirname, '..');
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'catalog.json'), 'utf8'));

test('every published skill has a registered category and IT/security is in the registry', () => {
  const payload = JSON.parse(categoryIndex.buildCategoryIndex(root));
  const codes = new Set(packer.RESOURCE_CATEGORIES.map(entry => entry.code));
  assert.ok(codes.has('it-security'));
  // «IT» raggruppa Sviluppo e Sicurezza; i codici dei figli restano quelli storici di agent.json.
  const byCode = new Map(packer.RESOURCE_CATEGORIES.map(entry => [entry.code, entry]));
  assert.equal(byCode.get('it').parent, undefined);
  assert.equal(byCode.get('rnd').parent, 'it');
  assert.equal(byCode.get('it-security').parent, 'it');
  assert.equal(byCode.get('it-security').label_it, 'Sicurezza');
  const leaves = new Set(payload.categories.filter(entry => !payload.categories.some(other => other.parent === entry.code)).map(entry => entry.code));
  const byId = new Map(payload.packages.map(row => [row.id, row]));
  for (const item of catalog.packages.filter(pkg => pkg.kind === 'skill')) {
    assert.ok(byId.has(item.id), item.id);
    assert.ok(leaves.has(byId.get(item.id).category), item.id);
    assert.equal(byId.get(item.id).version, item.version, item.id);
  }
  assert.equal(payload.catalog_sha256, `sha256:${crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'catalog.json'))).digest('hex')}`);
  // Il catalogo firmato resta leggibile dai client rilasciati: nessuna categoria nell'indice v3.
  assert.equal(catalog.packages.some(item => Object.hasOwn(item, 'category')), false);
});

test('packer validates manifest categories without adding them to catalog bytes', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-category-'));
  try {
    const skill = path.join(directory, 'skill');
    fs.mkdirSync(skill);
    fs.writeFileSync(path.join(skill, 'SKILL.md'), '---\nname: fixture\n---\n# Fixture\n');
    const manifest = { id: 'talia-skills/fixture', kind: 'skill', version: '1.0.0', name: 'fixture',
      description: 'Category fixture', publisher: 'talia-skills', license: 'MIT' };
    const write = value => fs.writeFileSync(path.join(skill, 'talia-extension.json'), JSON.stringify(value));
    write(manifest);
    const plain = packer.buildCatalogV3([skill]).catalogBytes;
    write({ ...manifest, category: 'it-security' });
    assert.ok(packer.buildCatalogV3([skill]).catalogBytes.equals(plain));
    write({ ...manifest, category: 'hacking' });
    assert.throws(() => packer.buildCatalogV3([skill]), /category must be one of/);
    // Un genitore raggruppa soltanto: il pacchetto deve dichiarare una categoria figlia.
    write({ ...manifest, category: 'it' });
    assert.throws(() => packer.buildCatalogV3([skill]), /category must be one of/);

    const agent = path.join(directory, 'agent');
    fs.mkdirSync(agent);
    fs.writeFileSync(path.join(agent, 'agent.json'), JSON.stringify({ name: 'Fixture', category: 'rnd', skill_list: [] }));
    fs.writeFileSync(path.join(agent, 'talia-extension.json'), JSON.stringify({ id: 'talia-agents/fixture', kind: 'agent',
      version: '1.0.0', name: 'Fixture', description: 'Agent fixture', publisher: 'talia-agents', license: 'MIT', category: 'it-security' }));
    assert.throws(() => packer.buildCatalogV3([agent]), /agent\.json category must match/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('signed category index binds the exact catalog and fails closed when stale or tampered', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-category-index-'));
  try {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    fs.writeFileSync(path.join(directory, 'public-key.txt'), publicKey.export({ type: 'spki', format: 'pem' }));
    fs.mkdirSync(path.join(directory, 'packages', 'skills', 'scan'), { recursive: true });
    const manifest = { id: 'talia-skills/scan', kind: 'skill', version: '1.0.0', category: 'it-security' };
    fs.writeFileSync(path.join(directory, 'packages', 'skills', 'scan', 'talia-extension.json'), JSON.stringify(manifest));
    const writeCatalog = version => fs.writeFileSync(path.join(directory, 'catalog.json'),
      JSON.stringify({ format: 'talia-extension-catalog', version: 3, packages: [{ id: 'talia-skills/scan', kind: 'skill', version }] }));
    writeCatalog('1.0.0');

    const payload = categoryIndex.buildCategoryIndex(directory);
    assert.equal(categoryIndex.verifyCategoryIndex(directory, payload), 'unsigned');
    assert.throws(() => categoryIndex.verifyCategoryIndex(directory, payload, { requireSignature: true }), /missing/);
    categoryIndex.signCategoryIndex(directory, payload, privateKey.export({ type: 'pkcs8', format: 'pem' }));
    assert.equal(categoryIndex.verifyCategoryIndex(directory, payload, { requireSignature: true }), 'signed');
    // Il genitore è pubblicato nel registro solo per i figli; i top-level non hanno la chiave.
    const published = JSON.parse(payload).categories;
    assert.equal(published.find(entry => entry.code === 'it-security').parent, 'it');
    assert.equal(Object.hasOwn(published.find(entry => entry.code === 'it'), 'parent'), false);
    assert.deepEqual(JSON.parse(payload).packages, [{ id: 'talia-skills/scan', kind: 'skill', version: '1.0.0', category: 'it-security' }]);

    // Un catalogo ricostruito senza rifirmare l'indice rende l'indice obsoleto.
    fs.writeFileSync(path.join(directory, 'catalog.json'), `${fs.readFileSync(path.join(directory, 'catalog.json'), 'utf8')}\n`);
    assert.throws(() => categoryIndex.verifyCategoryIndex(directory, categoryIndex.buildCategoryIndex(directory)), /stale/);
    writeCatalog('1.0.0');

    const signedPath = path.join(directory, categoryIndex.SIGNATURE_FILE);
    const envelope = JSON.parse(fs.readFileSync(signedPath, 'utf8'));
    const forged = Buffer.from(envelope.signature_base64, 'base64');
    forged[0] ^= 1;
    fs.writeFileSync(signedPath, JSON.stringify({ ...envelope, signature_base64: forged.toString('base64') }));
    assert.throws(() => categoryIndex.verifyCategoryIndex(directory, payload), /signature is invalid/);

    writeCatalog('1.1.0');
    assert.throws(() => categoryIndex.buildCategoryIndex(directory), /differs from catalog/);
    writeCatalog('1.0.0');
    fs.writeFileSync(path.join(directory, 'packages', 'skills', 'scan', 'talia-extension.json'), JSON.stringify({ ...manifest, category: undefined }));
    assert.throws(() => categoryIndex.buildCategoryIndex(directory), /skill category is required/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});
