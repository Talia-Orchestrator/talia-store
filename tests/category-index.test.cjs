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

test('every published skill has a registered category and the registry matches the agreed list', () => {
  const payload = JSON.parse(categoryIndex.buildCategoryIndex(root));
  assert.deepEqual(packer.RESOURCE_CATEGORIES.map(entry => entry.code),
    ['security', 'development', 'data', 'marketing', 'documents', 'design', 'health', 'travel']);
  assert.deepEqual(packer.RESOURCE_CATEGORIES.map(entry => entry.label_it),
    ['Security', 'Sviluppo', 'Dati', 'Marketing', 'Documenti', 'Design', 'Salute', 'Viaggi']);
  assert.equal(packer.RESOURCE_CATEGORIES.some(entry => /it-security|IT\/Security/i.test(JSON.stringify(entry))), false);
  const known = new Set(packer.RESOURCE_CATEGORIES.map(entry => entry.code));
  const byId = new Map(payload.packages.map(row => [row.id, row]));
  for (const item of catalog.packages.filter(pkg => pkg.kind === 'skill')) {
    assert.ok(byId.has(item.id), item.id);
    assert.ok(known.has(byId.get(item.id).category), item.id);
    assert.equal(byId.get(item.id).version, item.version, item.id);
  }
  // Gli utenti non vedono categorie vuote: l'indice pubblica solo quelle con agenti o skill.
  const used = new Set(payload.packages.map(row => row.category));
  assert.deepEqual(payload.categories.map(entry => entry.code).sort(), [...used].sort());
  assert.ok(!payload.categories.some(entry => ['health', 'travel'].includes(entry.code)));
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
    write({ ...manifest, category: 'security' });
    assert.ok(packer.buildCatalogV3([skill]).catalogBytes.equals(plain));
    write({ ...manifest, category: 'hacking' });
    assert.throws(() => packer.buildCatalogV3([skill]), /category must be one of/);
    // Le categorie del vecchio elenco non sono più valide.
    for (const legacy of ['it-security', 'rnd', 'it']) {
      write({ ...manifest, category: legacy });
      assert.throws(() => packer.buildCatalogV3([skill]), /category must be one of/);
    }

    const agent = path.join(directory, 'agent');
    fs.mkdirSync(agent);
    fs.writeFileSync(path.join(agent, 'agent.json'), JSON.stringify({ name: 'Fixture', category: 'rnd', skill_list: [] }));
    fs.writeFileSync(path.join(agent, 'talia-extension.json'), JSON.stringify({ id: 'talia-agents/fixture', kind: 'agent',
      version: '1.0.0', name: 'Fixture', description: 'Agent fixture', publisher: 'talia-agents', license: 'MIT', category: 'security' }));
    // La categoria dello Store è indipendente da quella di agent.json usata dal marketplace del desktop.
    assert.doesNotThrow(() => packer.buildCatalogV3([agent]));
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('signed category index binds the exact catalog and fails closed when stale or tampered', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-category-index-'));
  try {
    const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
    fs.writeFileSync(path.join(directory, 'public-key.txt'), publicKey.export({ type: 'spki', format: 'pem' }));
    fs.mkdirSync(path.join(directory, 'packages', 'skills', 'scan'), { recursive: true });
    const manifest = { id: 'talia-skills/scan', kind: 'skill', version: '1.0.0', category: 'security' };
    fs.writeFileSync(path.join(directory, 'packages', 'skills', 'scan', 'talia-extension.json'), JSON.stringify(manifest));
    const writeCatalog = version => fs.writeFileSync(path.join(directory, 'catalog.json'),
      JSON.stringify({ format: 'talia-extension-catalog', version: 3, packages: [{ id: 'talia-skills/scan', kind: 'skill', version }] }));
    writeCatalog('1.0.0');

    const payload = categoryIndex.buildCategoryIndex(directory);
    assert.equal(categoryIndex.verifyCategoryIndex(directory, payload), 'unsigned');
    assert.throws(() => categoryIndex.verifyCategoryIndex(directory, payload, { requireSignature: true }), /missing/);
    categoryIndex.signCategoryIndex(directory, payload, privateKey.export({ type: 'pkcs8', format: 'pem' }));
    assert.equal(categoryIndex.verifyCategoryIndex(directory, payload, { requireSignature: true }), 'signed');
    // Solo la categoria usata è pubblicata, senza genitore perché l'elenco è piatto.
    assert.deepEqual(JSON.parse(payload).categories, [{ code: 'security', sort_order: 10, label_en: 'Security', label_it: 'Security' }]);
    assert.deepEqual(JSON.parse(payload).packages, [{ id: 'talia-skills/scan', kind: 'skill', version: '1.0.0', category: 'security' }]);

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
