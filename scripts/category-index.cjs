#!/usr/bin/env node
'use strict';

// Indice firmato delle categorie di agenti e skill. È separato da catalog.json perché i client
// rilasciati validano l'indice v3 a chiavi chiuse: una chiave `category` lo renderebbe invalido.
// Come routing-index, l'indice è legato all'hash esatto del catalogo e alla stessa chiave Ed25519.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { RESOURCE_CATEGORIES } = require('../tools/talia-catalog-pack.cjs');

const FORMAT = 'talia-resource-categories-v1';
const ENVELOPE_FORMAT = 'talia-resource-categories-signature-v1';
const PAYLOAD_FILE = 'category-index.json';
const SIGNATURE_FILE = 'category-index.signature.json';
const CATEGORIZED_KINDS = ['agent', 'skill'];

function sha256(bytes) {
  return `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`;
}

/** Mappa id → manifest dei sorgenti dello Store per i tipi che portano una categoria. */
function sourceManifests(root) {
  const manifests = new Map();
  for (const folder of ['agents', 'skills']) {
    const base = path.join(root, 'packages', folder);
    if (!fs.existsSync(base)) continue;
    for (const name of fs.readdirSync(base).sort()) {
      const file = path.join(base, name, 'talia-extension.json');
      if (!fs.existsSync(file)) continue;
      const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (manifests.has(manifest.id)) throw new Error(`${manifest.id}: duplicate source manifest`);
      manifests.set(manifest.id, manifest);
    }
  }
  return manifests;
}

/** Costruisce il payload deterministico a partire da catalog.json e dai manifest sorgente. */
function buildCategoryIndex(root) {
  const catalogBytes = fs.readFileSync(path.join(root, 'catalog.json'));
  const catalog = JSON.parse(catalogBytes);
  const manifests = sourceManifests(root);
  const parents = new Set(RESOURCE_CATEGORIES.filter(entry => entry.parent).map(entry => entry.parent));
  const codes = new Set(RESOURCE_CATEGORIES.map(entry => entry.code).filter(code => !parents.has(code)));
  const packages = [];
  for (const item of catalog.packages.filter(entry => CATEGORIZED_KINDS.includes(entry.kind))) {
    const manifest = manifests.get(item.id);
    if (!manifest || manifest.version !== item.version || manifest.kind !== item.kind) {
      throw new Error(`${item.id}: source manifest is missing or differs from catalog.json`);
    }
    // Ogni skill pubblicata deve essere raggruppabile; per gli agenti la categoria resta facoltativa.
    if (manifest.category === undefined && item.kind === 'skill') throw new Error(`${item.id}: skill category is required`);
    if (manifest.category === undefined) continue;
    if (!codes.has(manifest.category)) throw new Error(`${item.id}: unknown category ${manifest.category}`);
    packages.push({ id: item.id, kind: item.kind, version: item.version, category: manifest.category });
  }
  packages.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  // Solo le categorie con almeno un agente o una skill pubblicati: gli utenti non vedono categorie vuote.
  // Un genitore è incluso se ha almeno una figlia usata; `parent` compare solo sulle figlie.
  const used = new Set(packages.map(row => row.category));
  const visible = RESOURCE_CATEGORIES.filter(entry => used.has(entry.code) || RESOURCE_CATEGORIES.some(child => child.parent === entry.code && used.has(child.code)));
  const categories = visible.map(({ code, sort_order, label_en, label_it, parent }) => ({ code, sort_order, label_en, label_it, ...(parent ? { parent } : {}) }));
  const payload = { format: FORMAT, catalog_sha256: sha256(catalogBytes), categories, packages };
  return Buffer.from(`${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

function signCategoryIndex(root, payload, privateKeyPem) {
  const signature = crypto.sign(null, payload, privateKeyPem);
  const envelope = { format: ENVELOPE_FORMAT, payload_base64: payload.toString('base64'), signature_base64: signature.toString('base64') };
  fs.writeFileSync(path.join(root, PAYLOAD_FILE), payload);
  fs.writeFileSync(path.join(root, SIGNATURE_FILE), `${JSON.stringify(envelope, null, 2)}\n`);
}

/**
 * Verifica l'indice firmato. Senza firma restituisce 'unsigned' (lo Store resta pubblicabile senza
 * categorie, i client le nascondono); con `requireSignature` l'assenza è un errore.
 */
function verifyCategoryIndex(root, payload, { requireSignature = false } = {}) {
  const signedPath = path.join(root, SIGNATURE_FILE);
  if (!fs.existsSync(signedPath)) {
    if (requireSignature) throw new Error(`${SIGNATURE_FILE} is missing; run npm run build:category-index with the Store signing key`);
    return 'unsigned';
  }
  const envelope = JSON.parse(fs.readFileSync(signedPath, 'utf8'));
  if (!envelope || Object.keys(envelope).sort().join(',') !== 'format,payload_base64,signature_base64'
    || envelope.format !== ENVELOPE_FORMAT) throw new Error('category index envelope is invalid');
  const signed = Buffer.from(envelope.payload_base64, 'base64');
  if (!signed.equals(payload)) throw new Error('category index is stale; rebuild and sign it after catalog.json');
  const payloadPath = path.join(root, PAYLOAD_FILE);
  if (!fs.existsSync(payloadPath) || !fs.readFileSync(payloadPath).equals(payload)) throw new Error(`${PAYLOAD_FILE} differs from the signed payload`);
  const key = crypto.createPublicKey(fs.readFileSync(path.join(root, 'public-key.txt'), 'utf8'));
  const signature = Buffer.from(envelope.signature_base64, 'base64');
  if (key.asymmetricKeyType !== 'ed25519' || signature.length !== 64 || !crypto.verify(null, payload, key, signature)) {
    throw new Error('category index signature is invalid');
  }
  return 'signed';
}

function main(argv) {
  const root = path.resolve(__dirname, '..');
  const payload = buildCategoryIndex(root);
  const count = JSON.parse(payload).packages.length;
  if (argv[0] === 'build') {
    const keyPath = process.env.TALIA_STORE_SIGNING_KEY_FILE;
    if (!keyPath) throw new Error('TALIA_STORE_SIGNING_KEY_FILE is required');
    signCategoryIndex(root, payload, fs.readFileSync(keyPath));
    verifyCategoryIndex(root, payload, { requireSignature: true });
    console.log(`Signed category index for ${count} packages`);
  } else if (argv[0] === 'check') {
    const state = verifyCategoryIndex(root, payload, { requireSignature: argv.includes('--require-signature') });
    console.log(state === 'signed'
      ? `Category index matches catalog and signature (${count} packages)`
      : `Category index valid for ${count} packages; not signed yet, clients will hide categories until npm run build:category-index`);
  } else {
    throw new Error('Usage: node scripts/category-index.cjs build|check [--require-signature]');
  }
}

if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch (error) {
    process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    process.exitCode = 1;
  }
}

module.exports = { FORMAT, ENVELOPE_FORMAT, PAYLOAD_FILE, SIGNATURE_FILE, buildCategoryIndex, signCategoryIndex, verifyCategoryIndex };
