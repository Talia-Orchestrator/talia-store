const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { buildCatalogV3 } = require('../tools/talia-catalog-pack.cjs');
const { validateForm, normalize } = require('../tools/connector-form.cjs');
const demo = require('../examples/connector-forms/browser-profiles.json');
const other = require('../examples/connector-forms/workspaces.json');
test('Una definizione per profili e una per team senza adattatori nel packer', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-form-'));
  try {
    for (const doc of [demo, other]) {
      const { id, display_name: name } = doc.template;
      for (const file of ['LICENSE', 'NOTICE', 'README.md'])
        fs.writeFileSync(path.join(tmp, file), 'Example');
      fs.writeFileSync(path.join(tmp, 'connector.json'), JSON.stringify(doc));
      const manifest = {
        kind: 'connector',
        id,
        name,
        version: '1.0.0',
        publisher: id.split('/')[0],
        description: 'Form example',
        license: 'MIT',
      };
      const save = () => fs.writeFileSync(path.join(tmp, 'talia-extension.json'), JSON.stringify(manifest));
      save();
      assert.throws(() => buildCatalogV3([tmp]), /minHostVersion/);
      manifest.minHostVersion = '99.0.0';
      save();
      assert.equal(buildCatalogV3([tmp]).artifacts.length, 1);
      const { assertFormSupport } = require('../scripts/discovery-publish-gate.cjs');
      assert.throws(() => assertFormSupport([tmp], null), /versione host/);
      manifest.minHostVersion = '0.26.3';
      save();
      assert.throws(() => assertFormSupport([tmp]), /versione host/);
      manifest.minHostVersion = '0.26.4-alfa.1';
      save();
      if (doc === demo) {
        assert.throws(() => assertFormSupport([tmp]), /choices/);
        manifest.minHostVersion = '0.26.4-alfa.2';
        save();
        assert.throws(() => assertFormSupport([tmp]), /choices.secret/);
        manifest.minHostVersion = '0.26.4-alfa.3';
        save();
      }
      assert.doesNotThrow(() => assertFormSupport([tmp]));
      assert.throws(() => assertFormSupport([tmp], '98.0.0'), /versione host/);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
test('Versioni ignote, chiavi pericolose, esecuzione e valori non dichiarati sono respinti', () => {
  for (const patch of [{ version: 2 }, { script: 'x' }, { groups: [] }]) {
    assert.throws(() => validateForm({ ...demo.template.form, ...patch }));
  }
  for (const patch of [
    { type: 'script' },
    { key: 'constructor' },
    { key: '__proto__' },
    { max: 999 },
    { primary: 'bad' },
    { unique: ['missing'] },
  ]) {
    const f = structuredClone(demo.template.form);
    Object.assign(f.groups[0].fields[0], patch);
    assert.throws(() => validateForm(f));
  }
  const input = {
    timeout: 30,
    permissions: ['read'],
    teams: { items: [{ code: 'a', endpoint: 'https://example.org', folder: '' }], default: 'a' },
  };
  assert.deepEqual(normalize(other.template.form, input), input);
  for (const patch of [
    { timeout: 0 },
    { permissions: ['all'] },
    { permissions: ['read', 'read'] },
    { bad: 'x' },
    { teams: { items: [] } },
  ]) {
    assert.throws(() => normalize(other.template.form, { ...input, ...patch }));
  }
});
test('Il programma usa esattamente il profilo selezionato dal modulo', async () => {
  const { fromHost } = await import('../tools/browser-profiles/host-form.mjs');
  const { policyFor } = await import('../tools/browser-profiles/settings.mjs');
  const data = {
    profiles: { items: [{ alias: 'social', name: 'Social', kind: 'firefox' }], default: 'social' },
    strict: false,
  };
  const result = policyFor(fromHost(JSON.stringify(normalize(demo.template.form, data))));
  assert.equal(result.resolve().profile.kind, 'firefox');
  assert.throws(() => result.resolve('other'));
  assert.throws(() => fromHost('{'));
});
test('ZIP riproducibile con soli riferimenti ai segreti e trasporto validato', () => {
  const { sdkDocument, buildZip } = require('../tools/connector-form-zip.cjs');
  const sdk = sdkDocument(other);
  assert.deepEqual(sdk.transport.env.WORKSPACE_TOKEN, { $input: 'token' });
  assert.deepEqual(buildZip(other), buildZip(other));
  for (const patch of [
    { args: ['--token=abc'] },
    { command_hint: '/tmp/x' },
    { fields: [{ input: 'secret', env: 'TALIA_MCP_FORM_V1' }] },
  ]) {
    assert.throws(() => buildZip({ ...demo, template: { ...demo.template, ...patch } }));
  }
});
test('Chrome esistente senza nome usa la scelta locale, anche per più alias', async () => {
  const { fromHost } = await import('../tools/browser-profiles/host-form.mjs');
  const { policyFor } = await import('../tools/browser-profiles/settings.mjs');
  const items = ['lavoro', 'casa'].map(alias => ({ alias, kind: 'chrome', name: '' }));
  const data = normalize(demo.template.form, { profiles: {items, default:'lavoro'}, strict:false });
  assert.deepEqual(policyFor(fromHost(JSON.stringify(data))).resolve().profile, {kind:'chrome',name:''});
  const initial = demo.template.form.groups[0].fields[0].initial;
  assert.equal(policyFor(fromHost(JSON.stringify({profiles:initial,strict:false}))).resolve().profile.name,'Talia');
});

test('Le colonne secret richiedono Alfa.4 e non ammettono valori nel pacchetto', () => {
  const doc = require('../examples/connector-forms/accounts.json');
  const { assertFormSupport } = require('../scripts/discovery-publish-gate.cjs');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'accounts-'));
  try {
    fs.writeFileSync(path.join(tmp,'connector.json'), JSON.stringify(doc));
    const set = minHostVersion => fs.writeFileSync(path.join(tmp,'talia-extension.json'), JSON.stringify({minHostVersion}));
    set('0.26.4-alfa.3');
    assert.throws(() => assertFormSupport([tmp]), /colonne secret/);
    set('0.26.4-alfa.4');
    assert.doesNotThrow(() => assertFormSupport([tmp]));
    validateForm(doc.template.form);
    for (const patch of [{initial:'bad'}, {bindTo:[]}, {bindTo:['api_key']}, {bindTo:['missing']}, {bindTo:['code','code']}]) {
      const form = structuredClone(doc.template.form);
      Object.assign(form.groups[0].fields[0].columns[3],patch);
      assert.throws(() => validateForm(form));
    }
  } finally { fs.rmSync(tmp, {recursive:true,force:true}); }
});
