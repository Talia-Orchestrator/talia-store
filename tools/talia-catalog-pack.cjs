#!/usr/bin/env node
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const MANIFEST_NAME = 'talia-extension.json';
const CATALOG_FORMAT = 'talia-extension-catalog';
const SIGNATURE_FORMAT = 'talia-catalog-signature-v1';
const MAX_PACKAGES = 128;
const MAX_CATALOG_BYTES = 2 * 1024 * 1024;
const MAX_V2_CATALOG_BYTES = 12 * 1024 * 1024;
const MAX_V2_FILE_BYTES = 2 * 1024 * 1024;
const MAX_V2_PACKAGE_BYTES = 4 * 1024 * 1024;
const MAX_V2_TOTAL_BYTES = 8 * 1024 * 1024;
const RESERVED_FILE = '_install.json';

// Validazione dei connettori indipendenti, allineata al contratto gia pubblicato su main.
// Campi di aiuto accettati dall'host (IndependentConnectorHelpField): le spiegazioni
// localizzate dei campi del modulo arrivano dallo Store senza rilasciare l'app.
const INDEPENDENT_CONNECTOR_HELP_FIELDS = [
  'instance_url', 'deployment', 'auth', 'username', 'token', 'resources', 'writes',
];
function validFieldHelp(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  for (const [field, texts] of Object.entries(value)) {
    if (!INDEPENDENT_CONNECTOR_HELP_FIELDS.includes(field)) return false;
    if (!texts || typeof texts !== 'object' || Array.isArray(texts)) return false;
    const entries = Object.entries(texts);
    if (!entries.length || entries.length > 24) return false;
    for (const [lang, text] of entries) {
      if (!/^[a-z]{2}(?:-[a-z0-9]{2,3})?$/.test(lang) || typeof text !== 'string' || !text.trim()
          || text.length > 600 || /[\u0000-\u001f\u007f]/.test(text)) return false;
    }
  }
  return true;
}
function validConnectorUI(ui, operations) {
  const shape = (obj, allowed) => obj && typeof obj === 'object' && !Array.isArray(obj)
    && Object.keys(obj).every(key => allowed.includes(key));
  const text = value => typeof value === 'string' && value.trim() && value.length <= 100 && !/[\x00-\x1f\x7f]/.test(value);
  const fieldPath = value => Array.isArray(value) && value.length && value.length <= 5 && value.every(key =>
    typeof key === 'string' && /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key) && !['constructor','prototype'].includes(key));
  if (!shape(ui, ['version','layout','endpoint','groupPath','checks','writeLabel','resourceHint']) ||
      ui.version !== 2 || ui.layout !== 'repository-table' || !Array.isArray(ui.checks) || ui.checks.length > 8 ||
      (ui.groupPath !== undefined && !fieldPath(ui.groupPath)) ||
      (ui.resourceHint !== undefined && !text(ui.resourceHint)) || (ui.writeLabel !== undefined && !text(ui.writeLabel))) return false;
  if (ui.endpoint !== undefined) {
    if (typeof ui.endpoint !== 'string' || !/^https:\/\/[a-zA-Z0-9.-]+(:[0-9]{1,5})?(\/[a-zA-Z0-9_-]+)*\/?$/.test(ui.endpoint)) return false;
    try { new URL(ui.endpoint); } catch { return false; }
  }
  const seen = new Set(), lists = new Set();
  for (const check of ui.checks) {
    if (!shape(check, ['operation','label','listPath','itemFrom']) || !text(check.label)) return false;
    const op = operations.find(entry => entry.id === check.operation);
    if (!op || op.method !== 'GET' || ['repositories','comments','constructor','prototype'].includes(op.id) || seen.has(op.id)) return false;
    if (op.route.includes('{item}')) {
      if (!lists.has(check.itemFrom) || check.listPath !== undefined) return false;
    } else {
      if (check.itemFrom !== undefined || !fieldPath(check.listPath)) return false;
      lists.add(op.id);
    }
    seen.add(op.id);
  }
  return true;
}

function validIndependentConnector(manifest, id) {
  const hasKeys = (value, keys) => value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).sort().join(',') === keys;
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) return false;
  const hasHelp = Object.hasOwn(manifest, 'field_help');
  const hasDiscovery = Object.hasOwn(manifest, 'discovery');
  const hasUI = Object.hasOwn(manifest, 'ui');
  const expectedKeys = ['auth', 'id', 'operations', 'schemaVersion', 'scope']
    .concat(hasUI ? ['ui'] : [], hasHelp ? ['field_help'] : [], hasDiscovery ? ['discovery'] : []).sort().join(',');
  if (!hasKeys(manifest, expectedKeys)
      || (hasHelp && !validFieldHelp(manifest.field_help))
      || manifest.schemaVersion !== 1
      || manifest.id !== id || !/^[a-z][a-z0-9-]{0,48}\/[a-z][a-z0-9-]{0,48}$/.test(id)
      || !['bearer', 'basic', 'user_choice'].includes(manifest.auth) || !['space', 'project', 'repository'].includes(manifest.scope)
      || !Array.isArray(manifest.operations) || manifest.operations.length < 1 || manifest.operations.length > 64) return false;
  if (hasDiscovery && (manifest.scope !== 'repository' || !validDiscovery(manifest.discovery))) return false;
  const ids = new Set();
  for (const operation of manifest.operations) {
    if (!(hasKeys(operation, 'id,method,route') || hasKeys(operation, 'id,method,route,scopeQuery') || hasKeys(operation, 'bodyTextPath,id,method,route') || hasKeys(operation, 'id,method,route,scopeWrite') || hasKeys(operation, 'id,method,route,scopeRead')) || typeof operation.id !== 'string'
        || !/^[a-z][a-z0-9_]{0,63}$/.test(operation.id) || ids.has(operation.id)
        || !['GET', 'POST', 'PUT', 'PATCH'].includes(operation.method)
        || typeof operation.route !== 'string' || operation.route.length > 512 || !operation.route.startsWith('/')) return false;
    const segments = operation.route.slice(1).split('/');
    const scopeRead = operation.scopeRead;
    if (scopeRead !== undefined && !(operation.method === 'GET' && (
      (scopeRead === 'jira_issue' && operation.route === '/rest/api/2/issue/{scope}-{item}' && manifest.scope === 'project')
      || (scopeRead === 'confluence_page' && operation.route === '/rest/api/content/{item}' && manifest.scope === 'space')
    ))) return false;
    const scopeWrite = operation.scopeWrite;
    if (scopeWrite !== undefined && !(operation.method === 'POST' && (
      (scopeWrite === 'jira_issue' && operation.route === '/rest/api/2/issue' && manifest.scope === 'project')
      || (scopeWrite === 'confluence_page' && operation.route === '/rest/api/content' && manifest.scope === 'space')
    ))) return false;
    const body = operation.bodyTextPath;
    if (body !== undefined && (operation.method !== 'POST' || !Array.isArray(body) || body.length < 1 || body.length > 3
        || body.some(part => typeof part !== 'string' || !/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(part)
          || ['constructor', 'prototype', 'project', 'space', 'repository'].includes(part.toLowerCase())))) return false;
    const itemCount = segments.filter(segment => segment === '{item}').length;
    if (itemCount > 1 || (itemCount === 1 && operation.method !== 'GET' && !body)) return false;
    const scopeCount = segments.filter(segment => segment === '{scope}').length;
    const ownerCount = segments.filter(segment => segment === '{owner}').length;
    const repositoryCount = segments.filter(segment => segment === '{repository}').length;
    const query = operation.scopeQuery;
    const validQuery = query === undefined || (hasKeys(query, 'field,name') && operation.method === 'GET'
      && ((query.name === 'jql' && query.field === 'project') || (query.name === 'cql' && query.field === 'space'))
      && query.field === manifest.scope);
    if (!validQuery || !(((query || scopeWrite || scopeRead) && scopeCount === 0 && ownerCount === 0 && repositoryCount === 0)
        || (!query && scopeCount === 1 && ownerCount === 0 && repositoryCount === 0)
        || (!query && manifest.scope === 'repository' && scopeCount === 0 && ownerCount === 1 && repositoryCount === 1))
        || segments.some(segment => !(scopeRead === 'jira_issue' && segment === '{scope}-{item}')
          && !['{scope}', '{owner}', '{repository}', '{item}'].includes(segment)
          && !/^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}$/.test(segment))) return false;
    ids.add(operation.id);
  }
  if (!hasUI && hasDiscovery && manifest.discovery.steps.some(step => step.pagination === 'none')) return false;
  return !hasUI || (hasDiscovery && validConnectorUI(manifest.ui, manifest.operations));
}

// Validazione del contratto `discovery`, allineata al backend host
// (independent-connector-manifest.ts): closed-object, solo scope repository,
// route GET senza query nel percorso (query separate), pagination cloud|datacenter|none.
const DISCOVERY_PATH_KEY = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const DISCOVERY_QUERY_KEY = /^[A-Za-z0-9_-]{1,64}$/;
const DISCOVERY_SEGMENT = /^[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}$/;
function validDiscoveryPath(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 4) return false;
  return value.every(part => typeof part === 'string' && DISCOVERY_PATH_KEY.test(part)
    && !['constructor', 'prototype', '__proto__'].includes(part.toLowerCase()));
}
function validDiscoveryStep(value, index) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.getPrototypeOf(value) !== Object.prototype) return false;
  const keys = Object.keys(value).sort().join(',');
  if (!['listPath,pagination,resourcePath,route',
    'listPath,pagination,query,resourcePath,route'].includes(keys)) return false;
  const { route, pagination, query } = value;
  if (typeof route !== 'string' || route.length < 2 || route.length > 512
    || !route.startsWith('/') || route.includes('?') || route.includes('#')) return false;
  const segments = route.slice(1).split('/');
  if (segments.some(segment => segment === '' || segment === '.' || segment === '..'
    || /%|\\|:/.test(segment))) return false;
  const valueCount = segments.filter(segment => segment === '{value}').length;
  if (index === 0 ? valueCount !== 0 : valueCount !== 1) return false;
  if (segments.some(segment => segment !== '{value}' && !DISCOVERY_SEGMENT.test(segment))) return false;
  if (pagination !== 'cloud' && pagination !== 'datacenter' && pagination !== 'none') return false;
  if (!validDiscoveryPath(value.listPath) || !validDiscoveryPath(value.resourcePath)) return false;
  if (Object.hasOwn(value, 'query')) {
    if (!query || typeof query !== 'object' || Array.isArray(query)
      || Object.getPrototypeOf(query) !== Object.prototype) return false;
    const entries = Object.entries(query);
    if (!entries.length || entries.length > 8) return false;
    for (const [key, entry] of entries) {
      if (typeof entry !== 'string' || !DISCOVERY_QUERY_KEY.test(key)
        || !DISCOVERY_QUERY_KEY.test(entry)) return false;
    }
  }
  return true;
}
function validDiscovery(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)
    || Object.getPrototypeOf(value) !== Object.prototype) return false;
  const keys = Object.keys(value).sort().join(',');
  if (!['steps', 'maxItems,steps', 'pageSize,steps', 'maxItems,pageSize,steps'].includes(keys)) return false;
  if (!Array.isArray(value.steps) || value.steps.length < 1 || value.steps.length > 3) return false;
  const { maxItems, pageSize } = value;
  if (maxItems !== undefined && (!Number.isInteger(maxItems) || maxItems < 1 || maxItems > 10000)) return false;
  if (pageSize !== undefined && (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 1000)) return false;
  return value.steps.every((step, index) => validDiscoveryStep(step, index));
}

function fail(message) {
  throw new Error(message);
}

function compareCodepoints(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

function safePackageId(value, field) {
  if (typeof value !== 'string' || value.length > 200 || !/^[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+$/.test(value)) {
    fail(`${field} must be a namespaced id in publisher/name form`);
  }
  return value;
}

function safeMetadataText(value, field, max = 256) {
  if (typeof value !== 'string' || !value.trim() || value.length > max || /[\u0000-\u001f\u007f]/.test(value)) {
    fail(`${field} is invalid`);
  }
  return value;
}
function validateCraftRuntime(runtime, presetId, packageId) {
  if (!runtime || typeof runtime !== 'object' || Array.isArray(runtime)
    || Object.keys(runtime).sort().join(',') !== 'assets,version'
    || !isSemver(runtime.version) || !runtime.assets || typeof runtime.assets !== 'object'
    || Array.isArray(runtime.assets) || !Object.keys(runtime.assets).length
    || Object.keys(runtime.assets).some(target => !['darwin-arm64','darwin-x64','win32-x64','linux-x64'].includes(target))) fail(`${packageId}: invalid Craft runtime`);
  for (const [target, asset] of Object.entries(runtime.assets)) {
    if (!asset || typeof asset !== 'object' || Array.isArray(asset)
      || Object.keys(asset).sort().join(',') !== 'binary,format,sha256,size,url'
      || !['zip','raw'].includes(asset.format)
      || !Number.isSafeInteger(asset.size) || asset.size < 1 || asset.size > 500*1024*1024
      || !/^[a-f0-9]{64}$/.test(asset.sha256)
      || typeof asset.binary !== 'string' || !/^[A-Za-z0-9._-]+(?:\/[A-Za-z0-9._-]+)*$/.test(asset.binary)
      || asset.binary.split('/').some(part => part === '..' || part.startsWith('.'))
      || asset.binary.split('/').at(-1) !== `${presetId}-cli${target.startsWith('win32') ? '.exe' : ''}`) fail(`${packageId}: invalid Craft runtime asset`);
    let url;
    try { url = new URL(asset.url); } catch (_) { fail(`${packageId}: invalid Craft runtime URL`); }
    if (url.protocol !== 'https:' || url.hostname !== 'github.com' || url.username || url.password || url.search || url.hash
      || !url.pathname.startsWith(`/storytold/${presetId}/releases/download/`)) fail(`${packageId}: invalid Craft runtime URL`);
  }
}

// Registro chiuso delle categorie di agenti e skill. L'elenco è piatto; il campo facoltativo
// `parent` permette un secondo livello (nessuna voce lo usa oggi). I codici sono indipendenti dal
// campo `category` di agent.json, che serve al marketplace del desktop e resta com'è.
// Un pacchetto dichiara sempre una categoria foglia. La categoria non entra nell'indice firmato del
// catalogo, che i client rilasciati validano a chiavi chiuse: viaggia nell'indice `category-index`,
// che pubblica solo le categorie con almeno un agente o una skill.
const RESOURCE_CATEGORIES = Object.freeze([
  { code: 'security', sort_order: 10, label_en: 'Security', label_it: 'Security' },
  { code: 'development', sort_order: 20, label_en: 'Development', label_it: 'Sviluppo' },
  { code: 'data', sort_order: 30, label_en: 'Data', label_it: 'Dati' },
  { code: 'marketing', sort_order: 40, label_en: 'Marketing', label_it: 'Marketing' },
  { code: 'documents', sort_order: 50, label_en: 'Documents', label_it: 'Documenti' },
  { code: 'design', sort_order: 60, label_en: 'Design', label_it: 'Design' },
  { code: 'health', sort_order: 70, label_en: 'Health', label_it: 'Salute' },
  { code: 'travel', sort_order: 80, label_en: 'Travel', label_it: 'Viaggi' },
].map(entry => Object.freeze(entry)));
const RESOURCE_CATEGORY_CODES = new Set(RESOURCE_CATEGORIES.map(entry => entry.code));
const RESOURCE_CATEGORY_PARENTS = new Set(RESOURCE_CATEGORIES.filter(entry => entry.parent).map(entry => entry.parent));
// Il registro è codice fidato, ma un errore di battitura deve fallire subito, non in pubblicazione.
for (const entry of RESOURCE_CATEGORIES) {
  if (entry.parent !== undefined) {
    const parent = RESOURCE_CATEGORIES.find(item => item.code === entry.parent);
    if (!parent || parent.parent !== undefined) throw new Error(`category ${entry.code}: parent must be a top-level category`);
  }
}
/** Categorie assegnabili ai pacchetti: solo le foglie. */
const RESOURCE_CATEGORY_LEAVES = new Set([...RESOURCE_CATEGORY_CODES].filter(code => !RESOURCE_CATEGORY_PARENTS.has(code)));

/** Valida la categoria facoltativa del manifest: solo agenti e skill, solo categorie foglia registrate. */
function readPackageCategory(manifest, id, kind) {
  if (manifest.category === undefined) return undefined;
  if (kind !== 'agent' && kind !== 'skill') fail(`${id}: only agents and skills may declare a category`);
  if (typeof manifest.category !== 'string' || !RESOURCE_CATEGORY_LEAVES.has(manifest.category)) {
    fail(`${id}: category must be one of ${[...RESOURCE_CATEGORY_LEAVES].join(', ')}`);
  }
  return manifest.category;
}

function isSemver(value) {
  if (typeof value !== 'string' || value.length > 80) return false;
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(value.trim());
  return !!match && !(match[4] || '').split('.').some(part => /^\d+$/.test(part) && part.length > 1 && part.startsWith('0'));
}

function validateRelativePath(value) {
  if (typeof value !== 'string' || value.length === 0 || value.length > 512 || value.startsWith('/')
    || /[\\\u0000-\u001f\u007f:<>"|?*]/.test(value)) fail('package contains an invalid relative path');
  const parts = value.split('/');
  const reserved = new Set(['node_modules', '_install.json', '_cache.json', '_marketplace.json', '_resource_manifest.json']);
  if (parts.some(part => !part || part.startsWith('.') || /[. ]$/.test(part)
    || /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(part) || reserved.has(part.toLowerCase()))) {
    fail(`package contains a reserved or hidden path: ${value}`);
  }
  return value;
}

function decodeUtf8(bytes, label) {
  try {
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    if (text.includes('\0')) fail(`${label} is not a supported text file`);
    return text;
  } catch (error) {
    if (error instanceof Error && error.message.endsWith('is not a supported text file')) throw error;
    fail(`${label} is not valid UTF-8`);
  }
}

function scanPackageFiles(packageDirectory, version = 1, binaryFiles = []) {
  const root = fs.realpathSync(packageDirectory);
  const rootStat = fs.lstatSync(packageDirectory);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) fail('each package path must be a real directory');
  const files = Object.create(null);
  const binary = new Set(binaryFiles);
  let totalBytes = 0;

  function walk(directory, relativeDirectory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const relative = relativeDirectory ? `${relativeDirectory}/${entry.name}` : entry.name;
      if (relative === MANIFEST_NAME) continue;
      validateRelativePath(relative);
      const absolute = path.join(directory, entry.name);
      const stat = fs.lstatSync(absolute);
      if (stat.isSymbolicLink()) fail(`package may not contain symlinks: ${relative}`);
      if (stat.isDirectory()) {
        walk(absolute, relative);
        continue;
      }
      if (!stat.isFile()) fail(`package contains a special file: ${relative}`);
      const maxFile = version >= 2 ? MAX_V2_FILE_BYTES : MAX_CATALOG_BYTES;
      const fd = fs.openSync(absolute, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      let data;
      try {
        const fresh=fs.fstatSync(fd);
        if (!fresh.isFile() || fresh.size>maxFile) fail('package file exceeds limit');
        const chunks=[]; let read=0;
        for (;;) {
          const part=Buffer.alloc(Math.min(65536,maxFile+1-read));
          const n=fs.readSync(fd,part,0,part.length,null);
          if (!n) break;
          read+=n; if(read>maxFile) fail('package file exceeds limit');
          chunks.push(part.subarray(0,n));
        }
        data=Buffer.concat(chunks,read);
      } finally { fs.closeSync(fd); }
      totalBytes+=data.length;
      if (version>=2 && totalBytes>MAX_V2_PACKAGE_BYTES) fail('package exceeds decoded byte limit');
      files[relative] = binary.has(relative) ? {encoding:'base64',data:data.toString('base64')} : decodeUtf8(data, relative);
    }
  }

  walk(root, '');
  for (const name of binary) if (!Object.hasOwn(files,name)) fail('declared binary file is missing');
  if (!Object.keys(files).length) fail('package has no UTF-8 content files');
  if (Object.keys(files).length > 500) fail('package may contain at most 500 files');
  const folded = new Set();
  for (const file of Object.keys(files)) {
    const key = file.normalize('NFC').toLowerCase();
    if (folded.has(key)) fail('package paths collide after case folding or Unicode normalization');
    folded.add(key);
  }
  for (const file of Object.keys(files)) {
    const parts = file.split('/');
    while (parts.length > 1) {
      parts.pop();
      if (folded.has(parts.join('/').normalize('NFC').toLowerCase())) fail('package file path conflicts with a directory path');
    }
  }
  return Object.fromEntries(Object.entries(files).sort(([a], [b]) => compareCodepoints(a, b)));
}

function digestFiles(files) {
  const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => compareCodepoints(a, b))
    .map(([name,value]) => [name, typeof value === 'string' ? value : {encoding:value.encoding,data:value.data}]));
  return `sha256:${crypto.createHash('sha256').update(Buffer.from(JSON.stringify(sorted), 'utf8')).digest('hex')}`;
}

const TEMPLATE_KEYS = ['id', 'display_name', 'transport_kind', 'documentation_url', 'description_en', 'description_it',
  'command_hint', 'args', 'url_hint', 'auth', 'url_editable', 'fields', 'form'];
const TEMPLATE_FIELD_KEYS = ['key', 'input', 'required', 'label_en', 'label_it', 'help_en', 'help_it', 'env', 'header', 'header_prefix', 'flag'];
const TEMPLATE_CREDENTIAL_SLOT = /(?:^|[-_])(?:token|password|passwd|secret|api[-_]?key|credential|authorization|auth|cookie|session)(?:$|[-_])/i;
const TEMPLATE_ENV_DENYLIST = new Set(['PATH', 'HOME', 'SHELL', 'ENV', 'BASH_ENV', 'NODE_OPTIONS', 'NODE_PATH', 'PYTHONPATH',
  'PYTHONSTARTUP', 'PYTHONHOME', 'PERL5OPT', 'PERL5LIB', 'RUBYOPT', 'ELECTRON_RUN_AS_NODE', 'ELECTRON_NO_ATTACH_CONSOLE']);
const TEMPLATE_HEADER_DENYLIST = new Set(['host', 'content-length', 'content-type', 'cookie', 'transfer-encoding', 'connection',
  'mcp-session-id', 'mcp-protocol-version']);

function templateObject(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${label} must be an object`);
  return value;
}

function templatePublicHttps(value, label, max = 2048) {
  safeMetadataText(value, label, max);
  let url;
  try { url = new URL(value); } catch (_) { url = null; }
  if (!url || url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) fail(`${label} must be a plain https URL`);
  return value;
}

function validateTemplateField(value, kind, oauth, label) {
  const raw = templateObject(value, `${label} field`);
  if (Object.keys(raw).some(key => !TEMPLATE_FIELD_KEYS.includes(key))) fail(`${label} field contains unsupported keys`);
  const key = safeMetadataText(raw.key, `${label} field key`, 40);
  if (!/^[a-z][a-z0-9_]{0,39}$/.test(key)) fail(`${label} field key is invalid`);
  if (!['text', 'secret', 'path'].includes(raw.input)) fail(`${label} field input must be text, secret or path`);
  if (raw.required !== undefined && typeof raw.required !== 'boolean') fail(`${label} field required must be a boolean`);
  safeMetadataText(raw.label_en, `${label} field label_en`, 160);
  safeMetadataText(raw.label_it, `${label} field label_it`, 160);
  for (const name of ['help_en', 'help_it']) {
    if (raw[name] !== undefined) safeMetadataText(raw[name], `${label} field ${name}`, 500);
  }
  const targets = ['env', 'header', 'flag'].filter(name => raw[name] !== undefined);
  if (targets.length !== 1) fail(`${label} field must declare exactly one of env, header or flag`);
  if (raw.header_prefix !== undefined && raw.header === undefined) fail(`${label} field header_prefix requires header`);
  if (raw.input === 'path' && kind !== 'stdio') fail(`${label} path fields require the stdio transport`);
  if (raw.env !== undefined) {
    if (kind !== 'stdio') fail(`${label} env fields require the stdio transport`);
    const env = safeMetadataText(raw.env, `${label} field env`, 128);
    if (!/^[A-Z_][A-Z0-9_]{0,127}$/.test(env) || TEMPLATE_ENV_DENYLIST.has(env) || env.startsWith('DYLD_') || env.startsWith('LD_')) {
      fail(`${label} field env is not allowed: ${env}`);
    }
    return { key, env };
  }
  if (raw.flag !== undefined) {
    if (kind !== 'stdio') fail(`${label} flag fields require the stdio transport`);
    if (raw.input === 'secret') fail(`${label} secret values cannot be passed as a command flag`);
    const flag = safeMetadataText(raw.flag, `${label} field flag`, 66);
    if (!/^--[a-z0-9][a-z0-9-]{0,63}$/.test(flag) || TEMPLATE_CREDENTIAL_SLOT.test(flag.replace(/^-+/, ''))) {
      fail(`${label} field flag is not allowed: ${flag}`);
    }
    return { key, flag };
  }
  if (kind !== 'streamable-http') fail(`${label} header fields require the streamable-http transport`);
  const header = safeMetadataText(raw.header, `${label} field header`, 128);
  const lower = header.toLowerCase();
  if (!/^[A-Za-z0-9-]{1,128}$/.test(header) || TEMPLATE_HEADER_DENYLIST.has(lower) || (oauth && lower === 'authorization')) {
    fail(`${label} field header is not allowed: ${header}`);
  }
  if (raw.header_prefix !== undefined && (typeof raw.header_prefix !== 'string' || !raw.header_prefix.trim()
    || raw.header_prefix.length > 32 || /[^\u0020-\u007e]/.test(raw.header_prefix))) fail(`${label} field header_prefix is invalid`);
  return { key, header: lower };
}

const ATLASSIAN_TOKEN_IDS = ['atlassian-confluence', 'atlassian-jira', 'atlassian-bitbucket'];
const CATALOG_REFERENCE_IDS = new Set(['wecom', 'feishu', 'dingtalk', ...ATLASSIAN_TOKEN_IDS]);

function validateConnectorCatalogReference(value, label) {
  const reference = templateObject(value, `${label} catalog_reference`);
  if (Object.keys(reference).sort().join(',') !== 'catalog_id,id') fail(`${label}: invalid catalog reference: id and catalog_id only`);
  const catalogId = safeMetadataText(reference.catalog_id, `${label} catalog_reference catalog_id`, 64);
  if (!CATALOG_REFERENCE_IDS.has(catalogId)) fail(`${label}: invalid catalog reference: ${catalogId} is not a built-in connector`);
  if (reference.id !== `talia-connectors/${catalogId}`) fail(`${label}: invalid catalog reference: id must be talia-connectors/${catalogId}`);
  return { id: reference.id, catalog_id: catalogId };
}

function validateConnectorTemplate(value, label) {
  const template = templateObject(value, `${label} connector template`);
  if (Object.keys(template).some(key => !TEMPLATE_KEYS.includes(key))) fail(`${label}: connector template contains unsupported keys`);
  if (safePackageId(template.id, `${label} template id`) !== template.id) fail(`${label}: connector template id is invalid`);
  safeMetadataText(template.display_name, `${label} template display_name`, 160);
  if (!['stdio', 'streamable-http'].includes(template.transport_kind)) fail(`${label}: connector template transport_kind is invalid`);
  safeMetadataText(template.description_en, `${label} template description_en`, 4000);
  templatePublicHttps(template.documentation_url, `${label} template documentation_url`);
  if (template.description_it !== undefined) safeMetadataText(template.description_it, `${label} template description_it`, 4000);
  const kind = template.transport_kind;
  if (kind === 'stdio') {
    if (template.auth !== undefined || template.url_editable !== undefined || template.url_hint !== undefined) {
      fail(`${label}: stdio connector template is invalid`);
    }
    safeMetadataText(template.command_hint, `${label} template command_hint`, 512);
    if (!Array.isArray(template.args) || template.args.length > 64
      || template.args.some(arg => typeof arg !== 'string' || arg.length > 512 || /[\u0000-\u001f\u007f]/.test(arg))) {
      fail(`${label}: stdio connector template is invalid`);
    }
  } else {
    if (template.command_hint !== undefined || template.args !== undefined) fail(`${label}: streamable-http connector template is invalid`);
    templatePublicHttps(template.url_hint, `${label} template url_hint`);
    if (template.auth !== undefined && template.auth !== 'none' && template.auth !== 'oauth') fail(`${label}: connector template auth is invalid`);
    if (template.url_editable !== undefined && typeof template.url_editable !== 'boolean') fail(`${label}: connector template url_editable must be a boolean`);
  }
  if (template.form !== undefined) {
    const { validateForm, ENV, ROW_ENV } = require('./connector-form.cjs');
    if (kind !== 'stdio' || template.id !== label || (template.fields !== undefined &&
        (!Array.isArray(template.fields) || template.fields.some(f => f?.input !== 'secret' || !f.env || f.env === ENV || f.env === ROW_ENV)))) {
      fail(label + ': invalid structured form transport');
    }
    if (!/^[A-Za-z0-9][A-Za-z0-9 ._/-]{0,63}$/.test(template.display_name)
        || !/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(template.command_hint)
        || template.args.length > 32 || template.description_en.length > 2000 || template.description_it?.length > 2000)
      fail(label + ': incompatible form metadata');
    for (const arg of template.args) {
      if (!/^[A-Za-z0-9@_-][A-Za-z0-9@_./:=+-]{0,127}$/.test(arg)
          || /(?:\/Users\/|\/home\/)|(?:ghp_|github_pat_|sk-(?:ant|or|proj)-)/i.test(arg)
          || TEMPLATE_CREDENTIAL_SLOT.test(arg.split('=')[0].replace(/^-+/, ''))) fail(label + ': unsafe form argument');
      if (arg.includes('://')) templatePublicHttps(arg, label);
    }
    validateForm(template.form);
  }
  if (template.fields === undefined) return;
  if (!Array.isArray(template.fields) || template.fields.length > 16) fail(`${label}: connector template fields must be an array of at most 16 entries`);
  const seen = { key: new Set(), env: new Set(), header: new Set(), flag: new Set() };
  for (const entry of template.fields) {
    const field = validateTemplateField(entry, kind, template.auth === 'oauth', `${label}:`);
    for (const slot of ['key', 'env', 'header', 'flag']) {
      const name = field[slot];
      if (name === undefined) continue;
      if (seen[slot].has(name)) fail(`${label}: connector template declares a duplicate field ${slot}: ${name}`);
      seen[slot].add(name);
    }
  }
}

function readAgentSkillList(item, label) {
  let agent;
  try { agent = JSON.parse(item.files['agent.json']); } catch (_) { fail(`${label}: agent.json must be valid JSON`); }
  if (!agent || typeof agent !== 'object' || Array.isArray(agent)) fail(`${label}: agent.json must be a JSON object`);
  if (agent.skill_list === undefined) return [];
  if (!Array.isArray(agent.skill_list) || agent.skill_list.some(skill => typeof skill !== 'string' || !skill.trim())
    || new Set(agent.skill_list).size !== agent.skill_list.length) fail(`${label}: skill_list must contain unique ids`);
  return agent.skill_list;
}

function appManifestFile(files) {
  if (Object.hasOwn(files, 'talia-app.json')) return 'talia-app.json';
  // Solo artifact storici già firmati e conservati: i nuovi pacchetti usano talia-app.json.
  if (Object.hasOwn(files, 'orkas-app.json')) return 'orkas-app.json';
  return null;
}

function validateAppManifest(manifest, label, file) {
  const allowed = ['sdkVersion', 'minimumClient', 'capabilities', 'data'];
  const capabilities = ['storage', 'appFiles', 'files', 'ai', 'library', 'connectors', 'data'];
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)
    || Object.keys(manifest).some(key => !allowed.includes(key))) {
    fail(`${label}: ${file} contains unknown or invalid fields`);
  }
  if (manifest.sdkVersion !== 1
    || (manifest.minimumClient !== undefined && manifest.minimumClient !== '1.9.0')
    || !Array.isArray(manifest.capabilities) || manifest.capabilities.length > capabilities.length
    || manifest.capabilities.some(capability => !capabilities.includes(capability))) {
    fail(`${label}: ${file} must use the supported SDK v1 manifest fields`);
  }
  if (Object.hasOwn(manifest, 'data') && (!manifest.data || typeof manifest.data !== 'object' || Array.isArray(manifest.data))) {
    fail(`${label}: ${file} data must be an object`);
  }
  if (manifest.capabilities.includes('data') && !Object.hasOwn(manifest, 'data')) {
    fail(`${label}: ${file} must declare a data object when using the data capability`);
  }
}

function validatePackageDependencies(packages) {
  const skillsById = new Map();
  for (const item of packages) {
    if (item.kind !== 'skill') continue;
    const matches = skillsById.get(item.id) || [];
    matches.push(item);
    skillsById.set(item.id, matches);
  }
  for (const item of packages) {
    const dependencies = item.dependencies || [];
    if (dependencies.length && item.kind !== 'agent') fail(`${item.id}: only agents may declare shared skill dependencies`);
    if (dependencies.length > 32) fail(`${item.id}: packages may declare at most 32 dependencies`);
    const declared = new Set();
    for (const dependency of dependencies) {
      if (!dependency || typeof dependency !== 'object' || Array.isArray(dependency)
        || Object.keys(dependency).some(key => key !== 'kind' && key !== 'id') || dependency.kind !== 'skill') {
        fail(`${item.id}: only skill dependencies with kind and id are supported`);
      }
      const dependencyId = safePackageId(dependency.id, `${item.id} dependency id`);
      if (declared.has(dependencyId)) fail(`${item.id}: dependencies must be unique`);
      declared.add(dependencyId);
    }
    if (item.kind !== 'agent') continue;
    const skillList = readAgentSkillList(item, item.id);
    const bundled = new Set(Object.keys(item.files)
      .map(file => /^skills\/([A-Za-z0-9_-]+)\/SKILL\.md$/.exec(file)?.[1])
      .filter(Boolean));
    const shared = new Set();
    for (const ref of skillList) {
      if (ref.includes('/')) {
        const id = safePackageId(ref, `${item.id} skill_list reference`);
        if (!declared.has(id)) fail(`${item.id}: shared skill reference is not declared in dependencies: ${id}`);
        const matches = skillsById.get(id) || [];
        if (matches.length === 0) fail(`${item.id}: shared skill dependency is missing from this catalog: ${id}`);
        if (matches.length > 1) fail(`${item.id}: shared skill dependency is ambiguous: ${id}`);
        shared.add(id);
      } else if (!/^[A-Za-z0-9_-]+$/.test(ref) || !bundled.has(ref)) {
        fail(`${item.id}: private skill reference must match a bundled skills/<id>/SKILL.md: ${ref}`);
      }
    }
    for (const id of declared) {
      if (!shared.has(id)) fail(`${item.id}: declared shared skill dependency is unused: ${id}`);
    }
  }
}

function readPackage(packageDirectory, formatVersion = 1) {
  const packageStat = fs.lstatSync(packageDirectory);
  if (packageStat.isSymbolicLink() || !packageStat.isDirectory()) fail('each package path must be a real directory');
  const manifestPath = path.join(packageDirectory, MANIFEST_NAME);
  const manifestStat = fs.lstatSync(manifestPath);
  if (manifestStat.isSymbolicLink() || !manifestStat.isFile()) fail('package manifest must be a regular local file');
  let manifest;
  try {
    manifest = JSON.parse(decodeUtf8(fs.readFileSync(manifestPath), manifestPath));
  } catch (_) {
    fail(`package manifest is missing or invalid: ${packageDirectory}`);
  }
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) fail('package manifest must be a JSON object');
  const id = safePackageId(manifest.id, 'id');
  const kind = manifest.kind;
  if (!['agent', 'skill', 'connector', 'app', 'library'].includes(kind) || (formatVersion === 1 && kind !== 'agent' && kind !== 'skill') || (formatVersion !== 3 && kind === 'library')) {
    fail(`${id}: unsupported package kind`);
  }
  const publisher = manifest.publisher;
  if (typeof publisher !== 'string' || !/^[A-Za-z0-9_-]+$/.test(publisher)) fail(`${id}: publisher is invalid`);
  if (id.split('/')[0] !== publisher) fail(`${id}: publisher must match the id namespace`);
  const name = safeMetadataText(manifest.name, `${id} name`);
  const description = safeMetadataText(manifest.description, `${id} description`, 4000);
  // description_it è opzionale: descrizione italiana bilingue affiancata alla base.
  const description_it = manifest.description_it === undefined
    ? undefined : safeMetadataText(manifest.description_it, `${id} description_it`, 4000);
  const version = manifest.version;
  if (!isSemver(version)) fail(`${id}: version must be semver`);
  const license = safeMetadataText(manifest.license, `${id} license`);
  const repository = manifest.repository;
  if (repository !== undefined) safeMetadataText(repository, `${id} repository`, 2048);
  const minHostVersion = manifest.minHostVersion;
  if (minHostVersion !== undefined && !isSemver(minHostVersion)) fail(`${id}: minHostVersion must be semver`);

  const declarations=manifest.binaryFiles === undefined ? [] : manifest.binaryFiles;
  if (!Array.isArray(declarations) || declarations.some(value => typeof value !== 'string') || new Set(declarations).size !== declarations.length) fail('binaryFiles must contain distinct file paths');
  if (formatVersion !== 2 && formatVersion !== 3 && declarations.length) fail('binaryFiles require format 2 or 3');
  for (const value of declarations) {
    validateRelativePath(value);
    if (/(?:^|\/)(?:AGENT\.md|SKILL\.md)$/i.test(value) || /\.json$/i.test(value)) fail('mandatory metadata and instruction files must be text');
  }
  const files = scanPackageFiles(packageDirectory, formatVersion, declarations);
  const entrypoint = kind === 'agent' ? 'agent.json' : kind === 'skill' ? 'SKILL.md' : kind === 'connector' ? 'connector.json' : kind === 'library' ? 'library.json' : appManifestFile(files);
  if (!entrypoint || !Object.hasOwn(files, entrypoint)) fail(`${id}: ${kind} package entrypoint is missing`);
  readPackageCategory(manifest, id, kind);
  if (kind === 'library') {
    let spec;
    try { spec = JSON.parse(files['library.json']); } catch (_) { fail(`${id}: invalid library manifest`); }
    if (!spec || typeof spec !== 'object' || Array.isArray(spec)
      || Object.keys(spec).sort().join(',') !== 'destination,file,schemaVersion'
      || spec.schemaVersion !== 1 || spec.file !== 'Manuale-Talia.md'
      || spec.destination !== 'Manuale-Talia.md' || typeof files[spec.file] !== 'string'
      || Buffer.byteLength(files[spec.file], 'utf8') > 2 * 1024 * 1024
      || id !== 'talia-library/manuale-talia') fail(`${id}: invalid library content`);
  }
  if (kind === 'connector') {
    let connector;
    try { connector = JSON.parse(files['connector.json']); } catch (_) { fail(`${id}: connector.json must be valid JSON`); }
    if (!connector || typeof connector !== 'object' || Array.isArray(connector) || connector.schemaVersion !== 1) {
      fail(`${id}: connector.json must use schemaVersion 1`);
    }
    if (Object.hasOwn(connector, 'independent_connector')) {
      if (Object.keys(connector).sort().join(',') !== 'independent_connector,schemaVersion'
          || !validIndependentConnector(connector.independent_connector, id)) fail(`${id}: invalid independent connector manifest`);
    } else if (connector.catalog_listing !== undefined && connector.preset === undefined && connector.template === undefined && connector.catalog_reference === undefined) {
      const listing = connector.catalog_listing;
      const selected = new Set(['atlassian','bitbucket','excel','gcal','gdocs','gdrive','github','gitlab','gmail','google-ads','google-analytics','google-bigquery','google-classroom','google-maps','google-meet','google-photos','google-slides','google-tasks','google-workspace','gsearch-console','gsheets','gtasks','hugging-face','m365-calendar','m365-mail','microsoft-teams','onedrive','outlook','youtube']);
      if (Object.keys(connector).sort().join(',') !== 'catalog_listing,schemaVersion'
        || !listing || typeof listing !== 'object' || Array.isArray(listing)
        || Object.keys(listing).sort().join(',') !== 'category,description_en,description_it,display_name,id,integration_state'
        || !selected.has(listing.id) || id !== `talia-connectors/${listing.id}`
        || !['developer','productivity','communication','search','data','commerce'].includes(listing.category)
        || listing.integration_state !== 'requires_direct_auth'
        || [listing.display_name,listing.description_en,listing.description_it].some(value =>
          typeof value !== 'string' || !value.trim() || value.length > 2000 || /[\u0000-\u001f\u007f<>]/.test(value))) {
        fail(`${id}: invalid catalog listing`);
      }
    } else if (connector.catalog_reference !== undefined && connector.preset === undefined && connector.template === undefined) {
      if (Object.keys(connector).sort().join(',') !== 'catalog_reference,schemaVersion') fail(`${id}: invalid catalog reference: packages cannot declare other connector keys`);
      const reference = validateConnectorCatalogReference(connector.catalog_reference, id);
      if (reference.id !== id) fail(`${id}: invalid catalog reference: id must match the package id`);
    } else if (connector.preset !== undefined && connector.template === undefined) {
      if (!connector.preset || typeof connector.preset !== 'object' || Array.isArray(connector.preset)) fail(`${id}: connector preset must be an object`);
      if (Object.keys(connector).some(key => !['schemaVersion','preset','runtime'].includes(key))) fail(`${id}: connector preset has unknown fields`);
      if (connector.runtime !== undefined) {
        if (id !== `artcraft/${connector.preset.id}`) fail(`${id}: invalid Craft runtime owner`);
        validateCraftRuntime(connector.runtime, connector.preset.id, id);
      }
    } else if (connector.template !== undefined && connector.preset === undefined) {
      validateConnectorTemplate(connector.template, id);
      if (connector.template.form && !minHostVersion) fail(id + ': structured forms require minHostVersion');
    } else {
      fail(`${id}: connector.json must contain exactly one preset, template, catalog listing, or catalog reference object`);
    }
  }
  if (kind === 'app') {
    let appManifest;
    try { appManifest = JSON.parse(files[entrypoint]); } catch (_) { fail(`${id}: ${entrypoint} must be valid JSON`); }
    if (!Object.hasOwn(files, 'index.html')) {
      fail(`${id}: app packages require an SDK v1 manifest, capabilities, and index.html`);
    }
    validateAppManifest(appManifest, id, entrypoint);
  }
  let dependencies;
  if (manifest.dependencies !== undefined) {
    if (!Array.isArray(manifest.dependencies)) fail(`${id}: dependencies must be an array`);
    if (kind === 'skill' && manifest.dependencies.length) fail(`${id}: skill packages cannot declare dependencies`);
    if (kind !== 'agent' && kind !== 'skill' && manifest.dependencies.length) fail(`${id}: only agents may declare dependencies`);
    if (manifest.dependencies.length > 32) fail(`${id}: packages may declare at most 32 dependencies`);
    dependencies = manifest.dependencies.map(dependency => {
      if (!dependency || dependency.kind !== 'skill') fail(`${id}: only skill dependencies are supported`);
      return { kind: 'skill', id: safePackageId(dependency.id, `${id} dependency id`) };
    }).sort((a, b) => compareCodepoints(a.id, b.id));
    if (new Set(dependencies.map(dependency => dependency.id)).size !== dependencies.length) fail(`${id}: dependencies must be unique`);
  }
  if (kind === 'agent') {
    const item = { id, kind, version, name, description, description_it, publisher, license, files, digest: digestFiles(files), dependencies };
    readAgentSkillList(item, id);
  }
  return {
    id, kind, version, name: name.trim(), description: description.trim(), publisher,
    license: license.trim(), files, digest: digestFiles(files),
    ...(description_it ? { description_it } : {}),
    ...(repository ? { repository } : {}),
    ...(minHostVersion ? { minHostVersion } : {}),
    ...(dependencies?.length ? { dependencies } : {}),
  };
}

function buildCatalog(packageDirectories, formatVersion = 1) {
  if (formatVersion === 3) return buildCatalogV3(packageDirectories).catalogBytes;
  if (formatVersion !== 1 && formatVersion !== 2) fail('unsupported catalog format');
  if (!Array.isArray(packageDirectories) || packageDirectories.length === 0) fail('provide at least one --package directory');
  if (packageDirectories.length > MAX_PACKAGES) fail(`catalog may contain at most ${MAX_PACKAGES} packages`);
  const packages = packageDirectories.map(directory => readPackage(directory, formatVersion)).sort((a, b) => compareCodepoints(a.id, b.id));
  if (new Set(packages.map(item => item.id)).size !== packages.length) fail('catalog package ids must be unique');
  validatePackageDependencies(packages);
  const payload = { format: CATALOG_FORMAT, version: formatVersion, packages };
  const bytes = Buffer.from(`${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  const max = formatVersion===2 ? MAX_V2_CATALOG_BYTES : MAX_CATALOG_BYTES;
  if (bytes.length > max) fail('catalog exceeds byte limit');
  validateCatalogBytes(bytes);
  return bytes;
}

function buildCatalogV3(packageDirectories) {
  if (!Array.isArray(packageDirectories) || packageDirectories.length === 0) fail('provide at least one --package directory');
  if (packageDirectories.length > MAX_PACKAGES) fail(`catalog may contain at most ${MAX_PACKAGES} packages`);
  const packages = packageDirectories.map(directory => readPackage(directory, 3)).sort((a, b) => compareCodepoints(a.id, b.id));
  if (new Set(packages.map(item => item.id)).size !== packages.length) fail('catalog package ids must be unique');
  validatePackageDependencies(packages);
  const artifacts = [];
  const indexPackages = packages.map(item => {
    const artifactPayload = { format: CATALOG_FORMAT, version: 2, packages: [item] };
    const artifactBytes = Buffer.from(`${JSON.stringify(artifactPayload, null, 2)}\n`, 'utf8');
    validateCatalogBytes(artifactBytes, { allowUnresolvedDependencies: true });
    const url = `artifacts/${item.id.replace('/', '-')}-${item.version}.json`;
    validateRelativePath(url);
    artifacts.push({ url, bytes: artifactBytes });
    const { files: _files, ...metadata } = item;
    return {
      ...metadata,
      artifact: {
        url,
        sha256: `sha256:${crypto.createHash('sha256').update(artifactBytes).digest('hex')}`,
        size: artifactBytes.length,
      },
    };
  });
  const catalogBytes = Buffer.from(`${JSON.stringify({ format: CATALOG_FORMAT, version: 3, packages: indexPackages }, null, 2)}\n`, 'utf8');
  if (catalogBytes.length > MAX_CATALOG_BYTES) fail('catalog exceeds byte limit');
  validateCatalogBytes(catalogBytes);
  return { catalogBytes, artifacts };
}

function validateCatalogV3Payload(payload) {
  if (!payload || payload.format !== CATALOG_FORMAT || payload.version !== 3 || !Array.isArray(payload.packages)
    || payload.packages.length === 0 || payload.packages.length > MAX_PACKAGES) fail('catalog payload schema is invalid');
  const ids = new Set();
  const urls = new Set();
  for (const item of payload.packages) {
    if (!item || !['agent', 'skill', 'connector', 'app', 'library'].includes(item.kind)
      || Object.hasOwn(item, 'files') || !item.artifact || typeof item.artifact !== 'object'
      || Array.isArray(item.artifact)) fail('catalog package digest or schema is invalid');
    const allowed = ['id', 'kind', 'version', 'name', 'description', 'description_it', 'publisher', 'license', 'repository', 'minHostVersion', 'dependencies', 'digest', 'artifact'];
    if (Object.keys(item).some(key => !allowed.includes(key))) fail('catalog package digest or schema is invalid');
    const id = safePackageId(item.id, 'catalog package id');
    if (ids.has(id)) fail('catalog package ids must be unique');
    ids.add(id);
    if (typeof item.publisher !== 'string' || !/^[A-Za-z0-9_-]+$/.test(item.publisher) || id.split('/')[0] !== item.publisher
      || typeof item.name !== 'string' || !item.name.trim() || item.name.length > 256
      || typeof item.description !== 'string' || !item.description.trim() || item.description.length > 4000
      || typeof item.license !== 'string' || !item.license.trim() || item.license.length > 256
      || /[\u0000-\u001f\u007f]/.test(item.name) || /[\u0000-\u001f\u007f]/.test(item.description)
      || /[\u0000-\u001f\u007f]/.test(item.license) || !isSemver(item.version)
      || (item.description_it !== undefined && (typeof item.description_it !== 'string' || !item.description_it.trim()
        || item.description_it.length > 4000 || /[\u0000-\u001f\u007f]/.test(item.description_it)))
      || (item.repository !== undefined && (typeof item.repository !== 'string' || !item.repository || item.repository.length > 2048))
      || (item.minHostVersion !== undefined && !isSemver(item.minHostVersion))
      || !/^sha256:[a-f0-9]{64}$/.test(item.digest)) fail('catalog package metadata is invalid');
    const artifact = item.artifact;
    if (Object.keys(artifact).sort().join(',') !== 'sha256,size,url'
      || typeof artifact.url !== 'string' || !artifact.url || artifact.url.length > 512
      || artifact.url.startsWith('/') || /[\\\u0000-\u001f\u007f:<>"|?*]/.test(artifact.url)
      || artifact.url.split('/').some(part => !part || part.startsWith('.') || /[. ]$/.test(part))
      || !/^sha256:[a-f0-9]{64}$/.test(artifact.sha256)
      || !Number.isSafeInteger(artifact.size) || artifact.size < 1 || artifact.size > MAX_V2_CATALOG_BYTES) {
      fail('catalog package artifact descriptor is invalid');
    }
    validateRelativePath(artifact.url);
    if (urls.has(artifact.url)) fail('catalog artifact URLs must be unique');
    urls.add(artifact.url);
    if (item.dependencies !== undefined) {
      if (!Array.isArray(item.dependencies) || item.dependencies.length > 32 || (item.kind !== 'agent' && item.dependencies.length)) {
        fail('catalog package dependencies are invalid');
      }
      const seen = new Set();
      for (const dependency of item.dependencies) {
        if (!dependency || typeof dependency !== 'object' || Array.isArray(dependency)
          || Object.keys(dependency).sort().join(',') !== 'id,kind' || dependency.kind !== 'skill') fail('catalog package dependencies are invalid');
        const dependencyId = safePackageId(dependency.id, 'dependency id');
        if (seen.has(dependencyId)) fail('catalog package dependencies are invalid');
        seen.add(dependencyId);
      }
    }
  }
}

function validateCatalogBytes(payloadBytes, options = {}) {
  if (!Buffer.isBuffer(payloadBytes)) payloadBytes = Buffer.from(payloadBytes);
  if (payloadBytes.length > MAX_V2_CATALOG_BYTES) fail('catalog exceeds byte limit');
  let payload;
  try { payload = JSON.parse(decodeUtf8(payloadBytes, 'catalog')); }
  catch (_) { fail('catalog payload is not valid UTF-8 JSON'); }
  if (!payload || payload.format !== CATALOG_FORMAT || (payload.version !== 1 && payload.version !== 2 && payload.version !== 3) || !Array.isArray(payload.packages)
    || payload.packages.length === 0 || payload.packages.length > MAX_PACKAGES) fail('catalog payload schema is invalid');
  if (payload.version === 3) {
    validateCatalogV3Payload(payload);
    return payloadBytes;
  }
  if (payload.version===1 && payloadBytes.length>MAX_CATALOG_BYTES) fail('catalog exceeds byte limit');
  const ids = new Set(); let totalBytes=0;
  for (const item of payload.packages) {
    if (!item || !['agent', 'skill', ...(payload.version === 1 ? [] : ['connector', 'app', 'library'])].includes(item.kind)
      || typeof item.files !== 'object' || Array.isArray(item.files)
      || item.files === null || typeof item.digest !== 'string') fail('catalog package digest or schema is invalid');
    const id = safePackageId(item.id, 'catalog package id');
    if (typeof item.publisher !== 'string' || !/^[A-Za-z0-9_-]+$/.test(item.publisher) || id.split('/')[0] !== item.publisher
      || typeof item.name !== 'string' || !item.name.trim()
      || item.name.length > 256 || typeof item.description !== 'string' || !item.description.trim() || item.description.length > 4000
      || typeof item.license !== 'string' || !item.license.trim() || item.license.length > 256
      || /[\u0000-\u001f\u007f]/.test(item.name) || /[\u0000-\u001f\u007f]/.test(item.description)
      || /[\u0000-\u001f\u007f]/.test(item.license)
      || !isSemver(item.version)) {
      fail('catalog package metadata is invalid');
    }
    if ((item.repository !== undefined && (typeof item.repository !== 'string' || !item.repository || item.repository.length > 2048
      || /[\u0000-\u001f\u007f]/.test(item.repository)))
      || (item.minHostVersion !== undefined && !isSemver(item.minHostVersion))
      || (item.description_it !== undefined && (typeof item.description_it !== 'string' || !item.description_it.trim()
        || item.description_it.length > 4000 || /[\u0000-\u001f\u007f]/.test(item.description_it)))) {
      fail('catalog package metadata is invalid');
    }
    const paths = Object.keys(item.files);
    if (paths.length === 0 || paths.length > 500) fail('catalog package file count is invalid');
    const foldedPaths = new Set();
    for (const file of paths) {
      validateRelativePath(file);
      const folded = file.normalize('NFC').toLowerCase();
      if (foldedPaths.has(folded)) fail('catalog package paths collide after normalization');
      foldedPaths.add(folded);
    }
    for (const file of paths) {
      const parts = file.split('/');
      while (parts.length > 1) {
        parts.pop();
        if (foldedPaths.has(parts.join('/').normalize('NFC').toLowerCase())) fail('catalog package file path conflicts with a directory path');
      }
    }
    let packageBytes=0;
    for (const [file, content] of Object.entries(item.files)) {
      if (typeof content === 'string') {
        if (content.includes('\0') || Buffer.from(content,'utf8').toString('utf8')!==content) fail('catalog package content must be UTF-8 text');
        const length=Buffer.byteLength(content,'utf8');
        if (payload.version===2 && length>MAX_V2_FILE_BYTES) fail('catalog package file exceeds byte limit');
        packageBytes+=length;
      } else {
        if (payload.version!==2 || /(?:^|\/)(?:AGENT\.md|SKILL\.md)$/i.test(file) || /\.json$/i.test(file)
          || !content || typeof content!=='object' || Array.isArray(content)
          || Object.keys(content).sort().join(',')!=='data,encoding' || content.encoding!=='base64'
          || typeof content.data!=='string' || content.data.length>Math.ceil(MAX_V2_FILE_BYTES/3)*4
          || !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(content.data)) fail('catalog binary content is invalid');
        const bytes=Buffer.from(content.data,'base64');
        if (bytes.length>MAX_V2_FILE_BYTES || bytes.toString('base64')!==content.data) fail('catalog binary content is invalid');
        packageBytes+=bytes.length;
      }
    }
    if (item.digest!==digestFiles(item.files)) fail('catalog package digest or schema is invalid');
    totalBytes+=packageBytes;
    if (payload.version===2 && (packageBytes>MAX_V2_PACKAGE_BYTES || totalBytes>MAX_V2_TOTAL_BYTES)) fail('catalog exceeds decoded byte limit');
    const entrypoint = item.kind === 'agent' ? 'agent.json' : item.kind === 'skill' ? 'SKILL.md' : item.kind === 'connector' ? 'connector.json' : item.kind === 'library' ? 'library.json' : appManifestFile(item.files);
    if (!entrypoint || typeof item.files[entrypoint] !== 'string') fail('catalog package entrypoint is missing');
    if (item.kind === 'app' && typeof item.files['index.html'] !== 'string') fail('catalog app bundle entrypoint is missing');
    if (item.kind === 'app') {
      let appManifest;
      try { appManifest = JSON.parse(item.files[entrypoint]); } catch (_) { fail(`catalog app ${entrypoint} is invalid`); }
      validateAppManifest(appManifest, 'catalog app', entrypoint);
    }
    if (item.dependencies !== undefined && (!Array.isArray(item.dependencies) || item.dependencies.length > 32
      || (item.kind === 'skill' && item.dependencies.length > 0))) fail('catalog package dependencies are invalid');
    if (item.kind === 'agent') {
      readAgentSkillList(item, 'catalog package');
    }
    if (ids.has(item.id)) fail('catalog package ids must be unique');
    ids.add(item.id);
  }
  if (!options.allowUnresolvedDependencies) validatePackageDependencies(payload.packages);
  return payloadBytes;
}

function createSignatureEnvelope(payloadBytes, privateKeyPath) {
  const rawPayload = validateCatalogBytes(payloadBytes);
  let key;
  try { key = crypto.createPrivateKey(fs.readFileSync(privateKeyPath)); }
  catch (_) { fail('could not read an Ed25519 private key from the key file'); }
  if (key.asymmetricKeyType !== 'ed25519') fail('key file must contain an Ed25519 private key');
  const signature = crypto.sign(null, rawPayload, key);
  const envelope = {
    format: SIGNATURE_FORMAT,
    payload_base64: rawPayload.toString('base64'),
    signature_base64: signature.toString('base64'),
  };
  return Buffer.from(`${JSON.stringify(envelope, null, 2)}\n`, 'utf8');
}

function writeAtomic(outputPath, bytes) {
  const absolute = path.resolve(outputPath);
  fs.mkdirSync(path.dirname(absolute), { recursive: true });
  const temporary = `${absolute}.${process.pid}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(temporary, bytes, { mode: 0o600, flag: 'wx' });
    fs.renameSync(temporary, absolute);
  } finally {
    try { fs.unlinkSync(temporary); } catch (_) { /* già rinominato o non creato */ }
  }
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const values = { command, packages: [] };
  for (let index = 0; index < rest.length; index += 1) {
    const flag = rest[index];
    if (flag === '--package') values.packages.push(rest[++index]);
    else if (flag === '--out') values.out = rest[++index];
    else if (flag === '--catalog') values.catalog = rest[++index];
    else if (flag === '--key') values.key = rest[++index];
    else if (flag === '--format') values.format = rest[++index];
    else if (flag === '--help' || flag === '-h') values.help = true;
    else fail(`unknown option: ${flag}`);
    if (flag !== '--help' && flag !== '-h' && flag !== '--package' && !values[flag.slice(2)]) fail(`missing value for ${flag}`);
    if (flag === '--package' && !values.packages.at(-1)) fail('missing value for --package');
  }
  return values;
}

function usage() {
  return [
    'Uso:',
    '  node scripts/talia-catalog-pack.cjs build --package DIR [--package DIR ...] [--format 2|3] --out catalog.json',
    '  node scripts/talia-catalog-pack.cjs sign --catalog catalog.json --key ed25519-private.pem --out catalog.signature.json',
    '',
    `Ogni pacchetto contiene ${MANIFEST_NAME}; la chiave privata resta nel file locale e non viene mostrata.`,
  ].join('\n');
}

function main(argv = process.argv.slice(2)) {
  if (argv[0] === '--help' || argv[0] === '-h') { process.stdout.write(`${usage()}\n`); return; }
  const args = parseArgs(argv);
  if (args.help || !args.command) { process.stdout.write(`${usage()}\n`); return; }
  if (args.command === 'build') {
    if (!args.out) fail('build requires --out');
    if (args.format!==undefined && args.format!=='1' && args.format!=='2' && args.format!=='3') fail('unsupported catalog format');
    const version=args.format===undefined ? 1 : Number(args.format);
    let bytes;
    if (version === 3) {
      const built = buildCatalogV3(args.packages.map(directory => path.resolve(directory)));
      const outputRoot = path.resolve(path.dirname(args.out));
      const artifactRoot = path.join(outputRoot, 'artifacts');
      if (fs.existsSync(artifactRoot)) {
        const { validateRetainedArtifacts } = require('../scripts/retained-artifacts.cjs');
        validateRetainedArtifacts(artifactRoot, new Set(), { validateCatalogBytes });
      }
      for (const artifact of built.artifacts) {
        const target = path.join(outputRoot, artifact.url);
        if (fs.existsSync(target)) {
          if (!fs.lstatSync(target).isFile()) fail(`${artifact.url}: existing artifact must be a regular file`);
          if (!fs.readFileSync(target).equals(artifact.bytes)) {
            fail(`${artifact.url}: existing artifact differs; increase the package version instead of overwriting it`);
          }
        }
      }
      for (const artifact of built.artifacts) writeAtomic(path.join(outputRoot, artifact.url), artifact.bytes);
      bytes = built.catalogBytes;
    } else bytes = buildCatalog(args.packages.map(directory => path.resolve(directory)),version);
    writeAtomic(args.out, bytes);
    process.stdout.write(`Catalogo creato: ${path.resolve(args.out)} (${JSON.parse(bytes).packages.length} pacchetti, ${bytes.length} byte).\n`);
    return;
  }
  if (args.command === 'sign') {
    if (!args.catalog || !args.key || !args.out) fail('sign requires --catalog, --key and --out');
    const payload = fs.readFileSync(args.catalog);
    const envelope = createSignatureEnvelope(payload, args.key);
    writeAtomic(args.out, envelope);
    process.stdout.write(`Envelope Ed25519 creato: ${path.resolve(args.out)} (${envelope.length} byte).\n`);
    return;
  }
  fail(`unknown command: ${args.command}`);
}

if (require.main === module) {
  try { main(); }
  catch (error) {
    process.stderr.write(`Errore: ${error instanceof Error ? error.message : 'operazione non riuscita'}\n`);
    process.stderr.write(`${usage()}\n`);
    process.exitCode = 1;
  }
}

module.exports = {
  validateConnectorTemplate,
  validIndependentConnector,
  MANIFEST_NAME,
  RESOURCE_CATEGORIES,
  readPackageCategory,
  buildCatalog,
  buildCatalogV3,
  createSignatureEnvelope,
  digestFiles,
  validateCatalogBytes,
};
