'use strict';
/**
 * Regole sintattiche e testi per l'editor a tag (chip) delle risorse Bitbucket.
 * Puro JS senza DOM: testabile in Node (module.exports) e riusabile nel demo.
 *
 * Contratto host: ogni risorsa del campo Resources è UNA voce che, nella UI,
 * viene rappresentata come un tag. Qui il tag corrisponde esattamente a una
 * voce. La sintassi verificata in questo modulo è un gate locale di formato:
 * l'appartenenza alla allowlist resta dell'host (connector_resource_outside_scope
 * → «risorsa non valida o non tra quelle consentite») e non viene mai allargata.
 *
 * I pattern sono prudenti (mai più restrittivi delle regole Bitbucket note):
 * Cloud: proprietario = workspace, repository = nome repository.
 * Data Center / Server: progetto = chiave progetto, repository = slug.
 */

const OWNER_CLOUD = /^[A-Za-z0-9][A-Za-z0-9_-]{0,31}$/;   // workspace Cloud / username
const PROJECT_DC = /^[A-Za-z][A-Za-z0-9_]{0,31}$/;        // chiave progetto DC/Server
const REPOSITORY = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;   // nome repository / slug

const MODES = {
  cloud: {
    id: 'cloud',
    labelIt: 'Bitbucket Cloud',
    formatIt: 'proprietario/repository',
    exampleIt: 'acme-mobile/app',
    partPatterns: [OWNER_CLOUD, REPOSITORY],
    messages: {
      empty: 'Inserisci una risorsa e premi Invio (o usa la virgola).',
      spaces: 'Niente spazi nel tag: formato proprietario/repository (es. acme-mobile/app).',
      scheme: 'Incolla solo la voce proprietario/repository, senza https:// né indirizzi.',
      separator: 'Formato Cloud: proprietario/repository (es. acme-mobile/app). Manca la barra "/" tra proprietario e repository.',
      separatorMany: 'Un tag contiene una sola barra "/" (es. acme-mobile/app).',
      ownerEmpty: 'Inserisci il proprietario prima della barra (es. acme-mobile/app).',
      repoEmpty: 'Inserisci il repository dopo la barra (es. acme-mobile/app).',
      owner: 'Il proprietario (workspace Cloud) inizia con una lettera o un numero e usa solo lettere, numeri, "-" o "_" (es. acme-mobile).',
      repo: 'Il repository usa solo lettere, numeri, ".", "-" o "_" e inizia con una lettera o un numero (es. app).',
      duplicate: 'Già presente: {value}. Ogni risorsa si aggiunge una sola volta.',
      modeSummary: 'Bitbucket Cloud: proprietario/repository.',
    },
  },
  datacenter: {
    id: 'datacenter',
    labelIt: 'Bitbucket Data Center / Server',
    formatIt: 'progetto/repository',
    exampleIt: 'PAY/repo-pagamenti',
    partPatterns: [PROJECT_DC, REPOSITORY],
    messages: {
      empty: 'Inserisci una risorsa e premi Invio (o usa la virgola).',
      spaces: 'Niente spazi nel tag: formato progetto/repository (es. PAY/repo-pagamenti).',
      scheme: 'Incolla solo la voce progetto/repository, senza https:// né indirizzi.',
      separator: 'Formato Data Center / Server: progetto/repository (es. PAY/repo-pagamenti). Manca la barra "/" tra progetto e repository.',
      separatorMany: 'Un tag contiene una sola barra "/" (es. PAY/repo-pagamenti).',
      ownerEmpty: 'Inserisci il progetto prima della barra (es. PAY/repo-pagamenti).',
      repoEmpty: 'Inserisci il repository dopo la barra (es. PAY/repo-pagamenti).',
      owner: 'La chiave di progetto inizia con una lettera e usa solo lettere, numeri o "_" (es. PAY).',
      repo: 'Il repository usa solo lettere, numeri, ".", "-" o "_" e inizia con una lettera o un numero (es. repo-pagamenti).',
      duplicate: 'Già presente: {value}. Ogni risorsa si aggiunge una sola volta.',
      modeSummary: 'Bitbucket Data Center / Server: progetto/repository. Il solo progetto non basta: servono entrambe le parti.',
    },
  },
};

function message(mode, key, values) {
  const text = (mode && mode.messages && mode.messages[key]) || key;
  return text.replace(/\{(\w+)\}/g, (match, name) => (values && values[name] != null ? String(values[name]) : match));
}

/**
 * Valida una singola voce risorsa per la modalità data (cloud|datacenter).
 * Ritorna { ok, code, value, parts, message, mode }. La comparazione lascia
 * il caso invariato: l'allowlist dell'host è esatta e non va aggirata.
 */
function validateResource(modeId, raw) {
  const mode = MODES[modeId] || MODES.cloud;
  const input = String(raw == null ? '' : raw).trim();
  if (!input) return { ok: false, code: 'empty', message: message(mode, 'empty'), mode: modeId };
  if (/\s/.test(input)) return { ok: false, code: 'spaces', message: message(mode, 'spaces'), mode: modeId };
  if (input.includes('://')) return { ok: false, code: 'scheme', message: message(mode, 'scheme'), mode: modeId };
  const parts = input.split('/');
  if (parts.length === 1) return { ok: false, code: 'separator', message: message(mode, 'separator'), mode: modeId };
  if (parts.length > 2) return { ok: false, code: 'separatorMany', message: message(mode, 'separatorMany'), mode: modeId };
  const [left, right] = parts;
  if (!left) return { ok: false, code: 'ownerEmpty', message: message(mode, 'ownerEmpty'), mode: modeId };
  if (!right) return { ok: false, code: 'repoEmpty', message: message(mode, 'repoEmpty'), mode: modeId };
  if (!mode.partPatterns[0].test(left)) return { ok: false, code: 'owner', message: message(mode, 'owner'), mode: modeId };
  if (!mode.partPatterns[1].test(right)) return { ok: false, code: 'repo', message: message(mode, 'repo'), mode: modeId };
  return { ok: true, code: 'ok', value: `${left}/${right}`, parts: [left, right], message: '', mode: modeId };
}

/** Ritorna la voce normalizzata (trim, niente altro), o null se non valida. */
function normalizeResource(modeId, raw) {
  const result = validateResource(modeId, raw);
  return result.ok ? result.value : null;
}

/**
 * Divide testo incollato o digitato in voci candidate: nuove righe, virgole o
 * punti-e-virgola separano più risorse. Le voci vuote vengono scartate.
 */
function splitPastedText(raw) {
  return String(raw == null ? '' : raw)
    .split(/[\n,;]/)
    .map((part) => part.trim())
    .filter(Boolean);
}

/**
 * Ricontrolla una lista di tag dopo il cambio modalità (Cloud <-> DC):
 * la stessa sintassi viene ri-valutata; ritorna gli errori per singolo tag.
 */
function collectErrors(modeId, value) {
  const errors = [];
  for (const entry of Array.isArray(value) ? value : []) {
    const result = validateResource(modeId, entry);
    if (!result.ok) errors.push({ value: entry, code: result.code, message: result.message });
  }
  return errors;
}

function buildSummary(modeId, value) {
  const mode = MODES[modeId] || MODES.cloud;
  const list = Array.isArray(value) ? value : [];
  const errors = collectErrors(modeId, list);
  const validCount = list.length - errors.length;
  const parts = [`${list.length} ${list.length === 1 ? 'risorsa' : 'risorse'}`];
  parts.push(`${validCount} valide`);
  if (errors.length) parts.push(`${errors.length} non valide per ${mode.labelIt}`);
  return { valid: errors.length === 0, count: list.length, validCount, invalidCount: errors.length, errors, text: parts.join(' · ') };
}

const api = { MODES, validateResource, normalizeResource, splitPastedText, collectErrors, buildSummary };
if (typeof module === 'object' && module.exports) module.exports = api;
if (typeof self !== 'undefined') self.TaliaChipEditorCore = api;
