'use strict';

const crypto = require('node:crypto');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const catalogPath = path.join(root, 'catalog.json');
const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
const sha256 = (bytes) => `sha256:${crypto.createHash('sha256').update(bytes).digest('hex')}`;

test('app packer accepts the talia-app.json manifest and fails closed', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-app-manifest-'));
  try {
    const packer = require('../tools/talia-catalog-pack.cjs');
    const metadata = { id: 'talia-apps/fixture', kind: 'app', version: '1.0.0',
      name: 'Fixture', description: 'Manifest fixture', publisher: 'talia-apps', license: 'MIT' };
    fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify(metadata));
    for (const file of ['LICENSE', 'NOTICE', 'README.md']) fs.writeFileSync(path.join(directory, file), 'Fixture');
    fs.writeFileSync(path.join(directory, 'index.html'), '<!doctype html><title>Fixture</title>');
    const current = path.join(directory, 'talia-app.json');
    const valid = JSON.stringify({ sdkVersion: 1, capabilities: ['storage'] });
    const build = () => packer.buildCatalogV3([directory]);
    fs.writeFileSync(current, valid);
    assert.equal(JSON.parse(build().artifacts[0].bytes).packages[0].files['talia-app.json'], valid);
    fs.writeFileSync(current, '{ invalid current }');
    assert.throws(build, /talia-app\.json must be valid JSON/);
    fs.writeFileSync(current, JSON.stringify({ sdkVersion: 2, capabilities: [] }));
    assert.throws(build, /talia-app\.json must use the supported SDK v1/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('packer accepts only coordinated built-in CLI references', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-cli-reference-'));
  try {
    const metadata = { id: 'talia-connectors/feishu', kind: 'connector', version: '1.0.0',
      name: 'Feishu CLI', description: 'Built-in CLI setup', publisher: 'talia-connectors', license: 'MIT', minHostVersion: '0.10.0' };
    const connector = { schemaVersion: 1, catalog_reference: { id: metadata.id, catalog_id: 'feishu' } };
    fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify(metadata));
    for (const file of ['LICENSE', 'NOTICE', 'README.md']) fs.writeFileSync(path.join(directory, file), 'Fixture');
    const file = path.join(directory, 'connector.json');
    fs.writeFileSync(file, JSON.stringify(connector));
    const packer = require('../tools/talia-catalog-pack.cjs');
    assert.equal(JSON.parse(packer.buildCatalogV3([directory]).catalogBytes).packages[0].id, metadata.id);
    for (const catalog_id of ['xero', 'lark']) {
      fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, catalog_reference: { id: metadata.id, catalog_id } }));
      assert.throws(() => packer.buildCatalogV3([directory]), /invalid catalog reference/);
    }
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('packer validates scoped independent connector manifests', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-independent-connector-'));
  try {
    const metadata = { id: 'talia-connectors/fixture', kind: 'connector', version: '1.0.0',
      name: 'Fixture', description: 'HTTPS scoped connector', publisher: 'talia-connectors', license: 'MIT' };
    fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify(metadata));
    for (const file of ['LICENSE', 'NOTICE', 'README.md']) fs.writeFileSync(path.join(directory, file), 'Fixture');
    const manifest = { schemaVersion: 1, id: metadata.id, auth: 'bearer', scope: 'project',
      operations: [{ id: 'find', method: 'GET', route: '/api/projects/{scope}/items' }] };
    const file = path.join(directory, 'connector.json');
    const packer = require('../tools/talia-catalog-pack.cjs');
    const pack = definition => {
      fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, independent_connector: definition }));
      return packer.buildCatalogV3([directory]);
    };
    const result = pack(manifest);
    assert.equal(JSON.parse(result.catalogBytes).packages[0].id, metadata.id);
    assert.deepEqual(JSON.parse(JSON.parse(result.artifacts[0].bytes).packages[0].files['connector.json']).independent_connector, manifest);
    for (const candidate of [
      { ...manifest, id: 'talia-connectors/other' },
      { ...manifest, command: 'provider-runtime' },
      { ...manifest, operations: [{ ...manifest.operations[0], route: '/api/../{scope}' }] },
    ]) assert.throws(() => pack(candidate), /invalid independent connector manifest/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('Jira SDK example preserves the published operations and contains only localized guidance', () => {
  const doc = require('../examples/connector-sdk-v2/jira.json');
  const { field_help, ...contract } = doc.independent_connector;
  const { connectorTemplate } = require('../tools/connector-template.cjs');
  const source = path.join(root, 'packages/connectors/atlassian-jira');
  assert.deepEqual({ ...doc, independent_connector: contract }, connectorTemplate(source));
  const readOnly = connectorTemplate(source, { readOnly: true });
  assert.deepEqual(readOnly.independent_connector.operations, contract.operations.filter(op => op.method === 'GET'));
  assert.ok(contract.operations.some(op => op.method === 'POST'));
  assert.deepEqual(Object.keys(doc).sort(), ['display_name', 'format', 'independent_connector', 'version']);
  assert.equal(doc.format, 'talia-connector-sdk');
  assert.equal(doc.version, 2);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'jira-sdk-'));
  try {
    fs.cpSync(path.join(root, 'packages/connectors/atlassian-jira'), directory, { recursive: true });
    fs.writeFileSync(path.join(directory, 'connector.json'), JSON.stringify({
      schemaVersion: 1, independent_connector: doc.independent_connector,
    }));
    assert.equal(require('../tools/talia-catalog-pack.cjs').buildCatalogV3([directory]).artifacts.length, 1);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
  for (const key of ['instance_url', 'deployment', 'auth', 'username', 'token', 'resources', 'writes']) {
    assert.ok(field_help[key].it && field_help[key].en);
  }
  assert.doesNotMatch(JSON.stringify(doc), /https?:|@|authorization|resourceWrites|excludedResources/i);
});

test('packer accepts host-supported field_help guidance and guards it strictly', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-connector-help-'));
  try {
    const metadata = { id: 'talia-connectors/fixture', kind: 'connector', version: '1.0.0',
      name: 'Fixture', description: 'HTTPS scoped connector', publisher: 'talia-connectors', license: 'MIT' };
    fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify(metadata));
    for (const file of ['LICENSE', 'NOTICE', 'README.md']) fs.writeFileSync(path.join(directory, file), 'Fixture');
    const base = { schemaVersion: 1, id: metadata.id, auth: 'user_choice', scope: 'repository',
      operations: [{ id: 'list', method: 'GET', route: '/2.0/repositories/{owner}/{repository}/pullrequests' }] };
    const file = path.join(directory, 'connector.json');
    const packer = require('../tools/talia-catalog-pack.cjs');
    const pack = definition => {
      fs.writeFileSync(file, JSON.stringify({ schemaVersion: 1, independent_connector: definition }));
      return packer.buildCatalogV3([directory]);
    };
    const withHelp = { ...base,
      field_help: { resources: { it: 'Usa proprietario/repository (es. PROGETTO/repo)', en: 'Use owner/repository (e.g. PROJECT/repo)' } } };
    const result = pack(withHelp);
    const out = JSON.parse(JSON.parse(result.artifacts[0].bytes).packages[0].files['connector.json']).independent_connector;
    assert.deepEqual(out.field_help, withHelp.field_help);
    assert.equal(out.operations.length, base.operations.length);
    // i campi di aiuto difettosi devono essere rifiutati chiudendo il pacchetto.
    for (const candidate of [
      { ...withHelp, field_help: { resources: { XX: 'lang non valido' } } },
      { ...withHelp, field_help: { bogus: { it: 'field non ammesso' } } },
      { ...withHelp, field_help: { resources: { it: '' } } },
    ]) assert.throws(() => pack(candidate), /invalid independent connector manifest/);
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('public store includes only the approved categories and canonical agent set', () => {
  assert.deepEqual([catalog.format, catalog.version], ['talia-extension-catalog', 3]);
  const counts = Object.fromEntries(['agent', 'skill', 'connector', 'app', 'library'].map((kind) => [kind, catalog.packages.filter((pkg) => pkg.kind === kind).length]));
  assert.deepEqual(counts, { agent: 18, skill: 34, connector: 50, app: 3, library: 1 });
  const agents = new Set(catalog.packages.filter((pkg) => pkg.kind === 'agent').map((pkg) => pkg.id));
  assert.deepEqual([...agents].sort(), [
    'talia-agents/app-architetto',
    'talia-agents/app-frontend',
    'talia-agents/app-backend',
    'talia-agents/app-devops',
    'talia-agents/app-e2e-tester',
    'talia-agents/functional-analyst',
    'talia-agents/product-manager',
    'talia-agents/contentwriter', 'talia-agents/deepresearcher',
    'talia-agents/ecommerce-researcher', 'talia-agents/imagestudio',
    'talia-agents/officeworker', 'talia-agents/pptmaker', 'talia-agents/productdeveloper',
    'talia-agents/seogeoagent', 'talia-agents/uidesigner', 'talia-agents/videostudio',
    'talia-agents/security-engineer',
  ].sort());
  assert.equal([...agents].some((id) => /stockanalyser|ecommerceoperator|ecommercereviewer|ecommercewriter|ecommerceanalyzer/.test(id)), false);
});

test('signed sidecar routing tags stay compact and match their artifacts', () => {
  const index = JSON.parse(fs.readFileSync(path.join(root,'routing-index.json')));
  assert.equal(index.catalog_sha256,sha256(fs.readFileSync(catalogPath)));
  const routing = new Map(index.agents.map(row => [row.id,row]));
  for (const item of catalog.packages.filter(pkg => pkg.kind === 'agent')) {
    const row = routing.get(item.id);
    assert.equal(row.version,item.version);
    assert.ok(Array.isArray(row.tags) && row.tags.length > 0 && row.tags.length <= 16, item.id);
    const artifact = JSON.parse(fs.readFileSync(path.join(root, item.artifact.url), 'utf8')).packages[0];
    const definition = JSON.parse(artifact.files['agent.json']);
    assert.deepEqual(definition.routing_tags, row.tags, item.id);
  }
  assert.equal(routing.size,catalog.packages.filter(pkg => pkg.kind === 'agent').length);
});

test('senior app team references installable Store agent packages', () => {
  const template = JSON.parse(fs.readFileSync(path.join(root, 'packages/agents/app-architetto/team-preset.json'), 'utf8'));
  const teamPackage = catalog.packages.find(row => row.kind === 'skill' && row.id === 'talia-teams/app-development');
  assert.ok(teamPackage, 'team bundle must be visible in the signed catalog');
  const teamArtifact = JSON.parse(fs.readFileSync(path.join(root, teamPackage.artifact.url), 'utf8')).packages[0];
  const bundle = JSON.parse(teamArtifact.files['team.json']);
  assert.equal(bundle.presetAgentPackage, 'talia-agents/app-architetto');
  assert.deepEqual(bundle.agentPackages, template.agentPackages);
  assert.deepEqual(bundle.optionalAgentPackages, template.optionalAgentPackages);
  assert.equal(template.schemaVersion, 1);
  const refs = [...template.agentPackages, ...template.optionalAgentPackages];
  assert.equal(new Set(refs).size, 9);
  assert.ok(template.optionalAgentPackages.includes('talia-agents/security-engineer'));
  for (const id of refs) assert.ok(catalog.packages.some(row => row.kind === 'agent' && row.id === id), id);
  assert.ok(template.agentPackages.includes('talia-agents/app-architetto'));
});

test('selected service listings are inert and complete', () => {
  const selected = ['excel','gcal','gdocs','gdrive','github','gitlab','gmail','google-ads','google-analytics','google-bigquery','google-classroom','google-maps','google-meet','google-photos','google-slides','google-tasks','google-workspace','gsearch-console','gsheets','gtasks','hugging-face','m365-calendar','m365-mail','microsoft-teams','onedrive','outlook','youtube'];
  for (const slug of selected) {
    const id=`talia-connectors/${slug}`;
    const item=catalog.packages.find(pkg=>pkg.id===id);
    assert.ok(item,id);
    const packagePayload=JSON.parse(fs.readFileSync(path.join(root,item.artifact.url),'utf8')).packages[0];
    const connector=JSON.parse(packagePayload.files['connector.json']);
    assert.deepEqual(Object.keys(connector).sort(),['catalog_listing','schemaVersion']);
    assert.equal(connector.catalog_listing.id,slug);
    assert.equal(connector.catalog_listing.integration_state,'requires_direct_auth');
    assert.equal(item.minHostVersion,'0.11.0');
  }
  assert.equal(catalog.packages.filter(pkg=>pkg.kind==='connector' && pkg.id.startsWith('talia-connectors/')).length,selected.length+6);
});

test('delisted CLI connectors stay out of the Store while historical artifacts remain available', () => {
  const { includeConnectorPackage } = require('../scripts/connector-selection.cjs');
  for (const slug of ['wecom', 'feishu', 'dingtalk']) {
    const id = `talia-connectors/${slug}`;
    assert.equal(catalog.packages.some(pkg => pkg.id === id), false, id);
    assert.equal(includeConnectorPackage(path.join(root, 'packages/connectors', slug)), false);
    const pkg = JSON.parse(fs.readFileSync(path.join(root, `artifacts/talia-connectors-${slug}-1.0.0.json`), 'utf8')).packages[0];
    const connector = JSON.parse(pkg.files['connector.json']);
    assert.deepEqual(connector, { schemaVersion: 1, catalog_reference: { id, catalog_id: slug } });
  }
  for (const directory of fs.readdirSync(path.join(root, 'packages/connectors'))) {
    assert.equal(includeConnectorPackage(directory),
      !['atlassian', 'bitbucket', 'dingtalk', 'feishu', 'wecom'].includes(directory), directory);
  }
  assert.equal(catalog.packages.some(pkg => pkg.id === 'talia-connectors/lark'), false);
  assert.equal(catalog.packages.some(pkg => pkg.id === 'talia-connectors/xero'), false);
});
test('Atlassian packages use independent scoped manifests', () => {
  assert.ok(!catalog.packages.some(pkg => ['talia-connectors/atlassian', 'talia-connectors/bitbucket'].includes(pkg.id)));
  for (const slug of ['atlassian-confluence', 'atlassian-jira', 'atlassian-bitbucket', 'atlassian-bitbucket-datacenter']) {
    const id = `talia-connectors/${slug}`;
    const item = catalog.packages.find(pkg => pkg.id === id);
    const expectedMinHost = slug.startsWith('atlassian-bitbucket') ? '0.18.0-main.49.1' : '0.15.0';
    assert.equal(item?.minHostVersion, expectedMinHost);
    const { packages: [pkg] } = JSON.parse(fs.readFileSync(path.join(root, item.artifact.url), 'utf8'));
    const manifest = JSON.parse(pkg.files['connector.json']).independent_connector;
    assert.equal(manifest.id, id);
    assert.ok(manifest.operations.some(operation => operation.method === 'GET'));
    assert.ok(manifest.operations.every(operation => operation.method === 'GET' || operation.bodyTextPath || operation.scopeWrite));
  }
});
test('the complete Library manual has one canonical source and a signed artifact', () => {
  const item = catalog.packages.find(pkg => pkg.id === 'talia-library/manuale-talia');
  assert.ok(item);
  assert.equal(item.kind, 'library');
  assert.equal(item.minHostVersion, '0.11.0');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, item.artifact.url), 'utf8')).packages[0];
  assert.deepEqual(JSON.parse(pkg.files['library.json']), { schemaVersion: 1, file: 'Manuale-Talia.md', destination: 'Manuale-Talia.md' });
  assert.equal(pkg.files['Manuale-Talia.md'], fs.readFileSync(path.join(root, 'packages/library/manuale-talia/Manuale-Talia.md'), 'utf8'));
  assert.equal(pkg.files['Manuale-Talia.md'], fs.readFileSync(path.join(root, 'site/docs/Manuale-Talia.md'), 'utf8'));
});

test('every artifact is relative, digest-verified and retains its license and notice', () => {
  const urls = new Set();
  for (const item of catalog.packages) {
    const ref = item.artifact;
    assert.ok(ref && !path.isAbsolute(ref.url) && !ref.url.split('/').includes('..'));
    assert.equal(urls.has(ref.url), false);
    urls.add(ref.url);
    const bytes = fs.readFileSync(path.join(root, ...ref.url.split('/')));
    assert.equal(bytes.length, ref.size);
    assert.equal(sha256(bytes), ref.sha256);
    const payload = JSON.parse(bytes.toString('utf8'));
    assert.equal(payload.version, 2);
    assert.equal(payload.packages.length, 1);
    const pkg = payload.packages[0];
    assert.equal(pkg.id, item.id);
    assert.equal(pkg.kind, item.kind);
    assert.equal(typeof pkg.files.LICENSE, 'string');
    assert.equal(typeof pkg.files.NOTICE, 'string');
  }
  assert.ok(fs.statSync(path.join(root, 'public-key.txt')).isFile());
});

test('published artifact text contains no personal paths or credential values', () => {
  const privatePath = /(?:\/Users\/(?!\.\.\.)[^\s/]+|\/home\/(?!\.\.\.)[^\s/]+|[A-Za-z]:\\\\Users\\\\(?!\.\.\.)[^\\\\\s]+)/;
  const credential = /(?:Bearer\s+[A-Za-z0-9._~-]{20,}|(?:api[_-]?key|access[_-]?token|client[_-]?secret)\s*[:=]\s*["']?[A-Za-z0-9._~-]{20,})/i;
  for (const item of catalog.packages) {
    const bytes = fs.readFileSync(path.join(root, ...item.artifact.url.split('/')));
    const pkg = JSON.parse(bytes.toString('utf8')).packages[0];
    for (const content of Object.values(pkg.files)) {
      if (typeof content !== 'string') continue;
      assert.doesNotMatch(content, privatePath, item.id);
      assert.doesNotMatch(content, credential, item.id);
    }
  }
});

test('committed detached signature verifies against the published public key', () => {
  const envelope = JSON.parse(fs.readFileSync(path.join(root, 'catalog.signature.json'), 'utf8'));
  const publicKey = crypto.createPublicKey(fs.readFileSync(path.join(root, 'public-key.txt')));
  const payload = Buffer.from(envelope.payload_base64, 'base64');
  const signature = Buffer.from(envelope.signature_base64, 'base64');
  assert.equal(envelope.format, 'talia-catalog-signature-v1');
  assert.deepEqual(payload, fs.readFileSync(catalogPath));
  assert.equal(crypto.verify(null, payload, publicKey, signature), true);
});


test('SolidCraft is distributed as a portable template, not a configured local instance', () => {
  const item = catalog.packages.find(pkg => pkg.id === 'talia-connectors/solidcraft');
  assert.ok(item);
  assert.equal(item.version, '1.0.0');
  const pkg = JSON.parse(fs.readFileSync(path.join(root, item.artifact.url), 'utf8')).packages[0];
  const connector = JSON.parse(pkg.files['connector.json']);
  assert.equal(connector.template.id, item.id);
  assert.equal(connector.template.command_hint, 'solidcraft-cli');
  assert.deepEqual(connector.template.args, ['mcp']);
  assert.equal(connector.template.transport_kind, 'stdio');
  assert.equal(connector.template.documentation_url, 'https://docs.solidcraft.io/guide/mcp.html');
  assert.deepEqual(Object.keys(connector).sort(), ['schemaVersion', 'template']);
});

test('Bitbucket resources guidance ships as tags and a strict local format gate', () => {
  const packer = require('../tools/talia-catalog-pack.cjs');
  const chipCore = require('../docs/bitbucket-resources-ui/chip-editor-core.js');
  // 1) entrambi i pacchetti Bitbucket passano il packer (round-trip) e guidano il campo resources.
  for (const slug of ['atlassian-bitbucket', 'atlassian-bitbucket-datacenter']) {
    const directory = path.join(root, 'packages/connectors', slug);
    const result = packer.buildCatalogV3([directory]);
    assert.equal(result.artifacts.length, 1);
    const payload = JSON.parse(result.catalogBytes);
    assert.equal(payload.packages[0].id, `talia-connectors/${slug}`);
    const artifact = JSON.parse(result.artifacts[0].bytes.toString('utf8')).packages[0];
    const definition = JSON.parse(artifact.files['connector.json']).independent_connector;
    assert.ok(definition.field_help.resources.it.includes('per riga'), slug);
  }
  // 2) le guide parlano del formato esatto: Cloud proprietario/repository, DC progetto/repository.
  const cloudHelp = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket/connector.json'), 'utf8')).independent_connector.field_help.resources;
  const dcHelp = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket-datacenter/connector.json'), 'utf8')).independent_connector.field_help.resources;
  assert.match(cloudHelp.it, /proprietario\/repository/);
  assert.match(dcHelp.it, /progetto\/repository/);
  // 3) il gate sintattico dei tag (chip) è fail-closed: mai più permissivo del formato.
  for (const valid of ['acme-mobile/app', 'a/b', 'acme/app.v2', 'PROGETTO/repo']) {
    assert.equal(chipCore.validateResource('cloud', valid).ok, true, valid);
  }
  for (const invalid of ['progetto', 'acme mobile/app', 'https://api.bitbucket.org/2.0/repositories/x/y', 'a/b/c', '/b', 'a/']) {
    assert.equal(chipCore.validateResource('cloud', invalid).ok, false, invalid);
  }
  assert.equal(chipCore.validateResource('datacenter', 'PAY/repo-pagamenti').ok, true);
  assert.equal(chipCore.validateResource('datacenter', 'PAY').ok, false, 'la sola chiave progetto non è una risorsa');
  assert.deepEqual(chipCore.splitPastedText('a/b\nc/d,e;f/g'), ['a/b', 'c/d', 'e', 'f/g']);
  const summary = chipCore.buildSummary('cloud', ['a/b', 'x y']);
  assert.equal(summary.valid, false);
  assert.equal(summary.invalidCount, 1);
});

test('packer accepts the discovery contract only in the exact backend shape', () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'talia-connector-discovery-'));
  try {
    const metadata = { id: 'talia-connectors/fixture', kind: 'connector', version: '1.0.0',
      name: 'Fixture', description: 'HTTPS scoped connector', publisher: 'talia-connectors', license: 'MIT' };
    fs.writeFileSync(path.join(directory, 'talia-extension.json'), JSON.stringify(metadata));
    for (const file of ['LICENSE', 'NOTICE', 'README.md']) fs.writeFileSync(path.join(directory, file), 'Fixture');
    const packer = require('../tools/talia-catalog-pack.cjs');
    const pack = definition => {
      fs.writeFileSync(path.join(directory, 'connector.json'),
        JSON.stringify({ schemaVersion: 1, independent_connector: definition }));
      return packer.buildCatalogV3([directory]);
    };
    const base = { schemaVersion: 1, id: metadata.id, auth: 'user_choice', scope: 'repository',
      operations: [{ id: 'list', method: 'GET', route: '/2.0/repositories/{scope}/pullrequests' }] };
    // Cloud: route senza query nel percorso, query separata.
    const cloud = { ...base,
      discovery: { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud', query: { role: 'member' } }] } };
    assert.doesNotThrow(() => pack(cloud), 'cloud discovery deve essere accettato');
    // Data Center: due passi con {value}.
    const dc = { ...base,
      discovery: { steps: [
        { route: '/rest/api/latest/projects', listPath: ['values'], resourcePath: ['key'], pagination: 'datacenter' },
        { route: '/rest/api/latest/projects/{value}/repos', listPath: ['values'], resourcePath: ['slug'], pagination: 'datacenter' },
      ] } };
    assert.doesNotThrow(() => pack(dc), 'dc discovery deve essere accettato');
    for (const candidate of [
      { ...cloud, discovery: { steps: [{ route: '/2.0/repositories?role=member', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud' }] } },
      { ...cloud, discovery: { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'unknown' }] } },
      { ...cloud, discovery: { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['__proto__'], pagination: 'cloud' }] } },
      { ...cloud, discovery: { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud', query: {} }] } },
      { ...cloud, discovery: { maxItems: 0, steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud' }] } },
      { ...cloud, discovery: { steps: [{ route: 'https://api.bitbucket.org/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud' }] } },
      { ...base, scope: 'project', discovery: cloud.discovery },
      { ...cloud, discovery: { steps: [{ route: '/x/{value}', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud' }, { route: '/y/{value}', listPath: ['values'], resourcePath: ['slug'], pagination: 'cloud' }] } },
      { ...cloud, discovery: { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud' }], extra: true } },
    ]) assert.throws(() => pack(candidate), /invalid independent connector manifest/, JSON.stringify(candidate).slice(0, 80));
  } finally { fs.rmSync(directory, { recursive: true, force: true }); }
});

test('published Bitbucket packages carry the exact discovery contract and versions', () => {
  const cloud = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket/connector.json'), 'utf8')).independent_connector;
  const dc = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket-datacenter/connector.json'), 'utf8')).independent_connector;
  const cloudExt = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket/talia-extension.json'), 'utf8'));
  const dcExt = JSON.parse(fs.readFileSync(path.join(root, 'packages/connectors/atlassian-bitbucket-datacenter/talia-extension.json'), 'utf8'));
  assert.equal(cloudExt.version, '1.4.1');
  assert.equal(dcExt.version, '1.3.1');
  assert.deepEqual(cloud.discovery, { steps: [{ route: '/2.0/repositories', listPath: ['values'], resourcePath: ['full_name'], pagination: 'cloud', query: { role: 'member' } }] });
  assert.deepEqual(dc.discovery, { steps: [
    { route: '/rest/api/latest/projects', listPath: ['values'], resourcePath: ['key'], pagination: 'datacenter' },
    { route: '/rest/api/latest/projects/{value}/repos', listPath: ['values'], resourcePath: ['slug'], pagination: 'datacenter' },
  ] });
});

test('SDK v2 converts both repository profiles and rejects credentials, UI code and write probes', () => {
  const { storeDefinition } = require('../tools/connector-sdk.cjs');
  for (const edition of ['cloud', 'datacenter']) {
    const doc = require('../examples/connector-sdk-v2/bitbucket-' + edition + '.json');
    const manifest = doc.independent_connector;
    assert.deepEqual(storeDefinition(doc), { schemaVersion: 1, independent_connector: manifest });
    assert.throws(() => storeDefinition({ ...doc, token: 'private' }));
    for (const change of [{ html: '<div>' }, { endpoint: 'https://secret@host.test' },
      { checks: [{ ...manifest.ui.checks[0], operation: 'comment_pull_request' }] },
      { checks: [manifest.ui.checks[2]] }, { groupPath: ['constructor'] }]) {
      assert.throws(() => storeDefinition({ ...doc, independent_connector: { ...manifest, ui: { ...manifest.ui, ...change } } }));
    }
  }
});

test('SDK UI packages require a published compatible host', () => {
  const { assertDiscoveryPublishable } = require('../scripts/discovery-publish-gate.cjs');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sdk-gate-'));
  try {
    const doc = require('../examples/connector-sdk-v2/bitbucket-cloud.json');
    fs.writeFileSync(path.join(dir, 'connector.json'), JSON.stringify(doc));
    assert.throws(() => assertDiscoveryPublishable([dir]), /SDK v2/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('Confluence SDK preserves the published space operations without account policy', () => {
  const { storeDefinition } = require('../tools/connector-sdk.cjs');
  const doc = require('../examples/connector-sdk-v2/confluence.json');
  const { field_help, ...manifest } = storeDefinition(doc).independent_connector;
  assert.ok(field_help.instance_url.it && field_help.instance_url.en);
  assert.deepEqual(manifest, require('../packages/connectors/atlassian-confluence/connector.json').independent_connector);
});

test('Browser Profiles ships a declarative stdio template with no configured accounts', () => {
  const item = catalog.packages.find(pkg => pkg.id === 'talia-connectors/chrome-profiles');
  assert.ok(item);
  const pkg = JSON.parse(fs.readFileSync(path.join(root, item.artifact.url), 'utf8')).packages[0];
  const { template } = JSON.parse(pkg.files['connector.json']);
  assert.equal(template.id, item.id);
  assert.equal(template.transport_kind, 'stdio');
  assert.equal(item.version, require('../tools/browser-profiles/package.json').version);
  assert.ok(template.description_it.includes('npm run setup'));
  assert.equal(item.minHostVersion, '0.26.4-alfa.2');
  assert.equal(template.form.groups[0].fields[0].columns[2].choices.provider, 'chromeProfiles');
  assert.equal(template.form.version, 1);
  const group = template.form.groups[0];
  assert.match(group.help_it, /Solo per Chrome esistente.*Playwright Extension.*senza estensione/);
  assert.match(group.help_en, /Only Existing Chrome requires Playwright Extension/);
  assert.match(pkg.files['README.md'], /chromewebstore.google.com.*mmlmfjhmonkocbjadbfplnigmagldckm/);
  assert.equal(group.fields[0].type, 'rows');
  assert.equal(template.command_hint, 'talia-browser-profiles');
  assert.deepEqual(template.args, []);
  assert.equal(template.fields, undefined);
  assert.equal(template.display_name, item.name);
  assert.ok(template.documentation_url.endsWith('/packages/connectors/browser-profiles'));
  const bin = path.join(root, 'tools/browser-profiles', template.command_hint);
  fs.accessSync(bin, fs.constants.X_OK);
  assert.equal(fs.realpathSync(path.join(root, 'tools/chrome-profiles/talia-chrome-profiles')), fs.realpathSync(bin));
  assert.ok(!Object.keys(pkg.files).some(name => /\.(m?js|sh)$/.test(name)));
});
