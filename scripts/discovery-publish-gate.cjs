'use strict';
/**
 * Gate di pubblicazione del contratto `discovery` per i connettori Bitbucket.
 *
 * Il runtime host che valida e usa `discovery` (backend + frontend) è
 * pubblicato nella release host 0.18.0 (tag v0.18.0-main.49.1, build
 * 46298caa, verificata: artefatti + checksum pubblici su talia-store).
 * La build pubblicata espone la versione prerelease 0.18.0-main.49.1
 * (canale main): il confronto semver dell'app tratta prerelease < stabile,
 * quindi un minimo stabile "0.18.0" non sarebbe mai soddisfatto dall'host
 * 0.18.0 reale. Il gate richiede minHostVersion == 0.18.0-main.49.1 (build
 * esatta); gli host precedenti (validator closed-object) rifiutano il manifest.
 *
 * Regola fail-closed: finché HOST_DISCOVERY_SUPPORT_VERSION è null, qualsiasi
 * pacchetto con `discovery` blocca la validazione/pubblicazione dello Store con
 * un errore esplicito. Quando una release host supporterà il contratto, aggiornare
 * questa costante alla versione SemVer esatta di quella release (build prerelease
 * inclusa) e il gate richiederà minHostVersion uguale a tale versione: la build
 * pubblicata è prerelease 0.18.0-main.49.1 e un minimo stabile 0.18.0 risulterebbe
 * sempre insoddisfatto dal confronto semver dell'app (prerelease < stabile).
 */
const fs = require('node:fs');
const path = require('node:path');

/** Versione minima host che supporta il contratto `discovery` (null = nessuna ancora). */
const HOST_DISCOVERY_SUPPORT_VERSION = '0.18.0-main.49.1';

function parseSemver(value) {
  const match = /^v?(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(String(value).trim());
  if (!match) return null;
  return { major: Number(match[1]), minor: Number(match[2]), patch: Number(match[3]), prerelease: match[4] || null };
}
function compareSemver(a, b) {
  const av = parseSemver(a);
  const bv = parseSemver(b);
  if (!av || !bv) return null;
  for (const key of ['major', 'minor', 'patch']) {
    if (av[key] !== bv[key]) return av[key] < bv[key] ? -1 : 1;
  }
  if (av.prerelease === bv.prerelease) return 0;
  if (av.prerelease === null) return 1; // release > prerelease
  if (bv.prerelease === null) return -1;
  return av.prerelease < bv.prerelease ? -1 : 1;
}

function readManifest(packageDirectory) {
  const connectorPath = path.join(packageDirectory, 'connector.json');
  let connector;
  try { connector = JSON.parse(fs.readFileSync(connectorPath, 'utf8')); }
  catch (_) { return null; }
  return connector && typeof connector === 'object'
    && connector.independent_connector && typeof connector.independent_connector === 'object'
    ? connector.independent_connector : null;
}

/** Restituisce gli id dei pacchetti (directory) che dichiarano `discovery`. */
function discoveryPackages(packageDirectories) {
  const out = [];
  for (const directory of packageDirectories) {
    const manifest = readManifest(directory);
    if (manifest && Object.hasOwn(manifest, 'discovery')) out.push({ directory, manifest });
  }
  return out;
}

/**
 * Lancia un errore se la pubblicazione del contratto `discovery` non è consentita.
 * `supportVersion` (default: la costante) è la versione minima host che supporta
 * il contratto; parametrizzato per i test senza toccare la costante reale.
 */
function assertDiscoveryPublishable(packageDirectories, supportVersion = HOST_DISCOVERY_SUPPORT_VERSION) {
  // Un solo minimo verificato per l'intera famiglia di moduli, mai per singolo connettore.
  assertFormSupport(packageDirectories);
  const withDiscovery = discoveryPackages(packageDirectories);
  if (!withDiscovery.length) return;
  if (supportVersion === null) {
    throw new Error(
      `Pubblicazione bloccata: ${withDiscovery.map(entry => entry.manifest.id).join(', ')} dichiarano ` +
      `"discovery", ma nessuna release host supporta ancora il contratto ` +
      `(HOST_DISCOVERY_SUPPORT_VERSION = null). Non pubblicare finché la release host ` +
      `che valida discovery non è rilasciata e il gate non è aggiornato a quella versione.`
    );
  }
  const support = parseSemver(supportVersion);
  if (!support) throw new Error(`supportVersion "${supportVersion}" non è SemVer valida.`);
  for (const entry of withDiscovery) {
    const id = entry.manifest.id;
    // Rimuovere il blocco solo dopo aver verificato il minimo host pubblicato per SDK v2.
    if (Object.hasOwn(entry.manifest, 'ui')) throw new Error(id + ': pubblicazione SDK v2 sospesa fino alla release host compatibile');
    const extension = JSON.parse(fs.readFileSync(path.join(entry.directory, 'talia-extension.json'), 'utf8'));
    const minHostVersion = extension.minHostVersion;
    if (minHostVersion === undefined) {
      throw new Error(`${id}: dichiara "discovery" ma non ha minHostVersion: richiesta >= ${supportVersion} (release host con supporto discovery).`);
    }
    const cmp = compareSemver(minHostVersion, supportVersion);
    if (cmp === null) throw new Error(`${id}: minHostVersion "${minHostVersion}" non è SemVer valida.`);
    if (cmp !== 0) {
      throw new Error(`${id}: minHostVersion ${minHostVersion} non corrisponde alla release host con supporto discovery (${supportVersion}): la build pubblicata è prerelease e il confronto semver dell'app richiede la build esatta.`);
    }
  }
}

const FORM_HOST_VERSION = '0.26.4-alfa.1';
function assertFormSupport(directories, minimum = FORM_HOST_VERSION) {
  for (const dir of directories) {
    const file = path.join(dir,'connector.json');
    if (!fs.existsSync(file)) continue;
    const template = JSON.parse(fs.readFileSync(file, 'utf8')).template;
    if (!template?.form) continue;
    const manifest = JSON.parse(fs.readFileSync(path.join(dir,'talia-extension.json'), 'utf8'));
    const usesChoices = template.form.groups?.some(group =>
      group.fields?.some(field => field.columns?.some(column => column.choices)));
    if (usesChoices && ![0, 1].includes(compareSemver(manifest.minHostVersion, '0.26.4-alfa.2')))
      throw Error(template.id + ': manca una versione host verificata per choices');
    const usesSecrets = template.form.groups?.some(group =>
      group.fields?.some(field => field.columns?.some(column => column.choices?.secret)));
    if (usesSecrets && ![0, 1].includes(compareSemver(manifest.minHostVersion, '0.26.4-alfa.3')))
      throw Error(template.id + ': manca una versione host verificata per choices.secret');
    const secretColumns = template.form.groups?.some(group =>
      group.fields?.some(field => field.columns?.some(column => column.type === 'secret')));
    if (secretColumns && ![0, 1].includes(compareSemver(manifest.minHostVersion, '0.26.4-alfa.4')))
      throw Error(template.id + ': manca una versione host verificata per colonne secret');
    const cmp = minimum && compareSemver(manifest.minHostVersion, minimum);
    if (cmp !== 0 && cmp !== 1) throw Error(template.id + ': manca una versione host verificata per form v1');
  }
}
module.exports = { assertFormSupport, HOST_DISCOVERY_SUPPORT_VERSION, assertDiscoveryPublishable, discoveryPackages, compareSemver };
