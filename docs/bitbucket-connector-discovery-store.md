# Fase Store — pacchetti Bitbucket con `discovery` e permessi per-repo

Stato: branch `feature/bitbucket_discovery_store_20261202` (worktree
`bitbucket-store-20261202`, da `origin/main` `03ec502`). **Nessun commit/push,
nessuna firma, nessuna pubblicazione.**

Fonte tecnica: `docs/bitbucket-connector-discovery-backend.md` nel worktree host
`bitbucket-discovery-backend-20261202`. **La release host di supporto 0.18.0 è
pubblicata** (tag `v0.18.0-main.49.1`, build `46298caa`, artefatti e checksum
verificati su `Talia-Orchestrator/talia-store`). Questo documento descrive cosa
cambia nello Store.

## 1. Contratto `discovery` pubblicato nei pacchetti

Campo opzionale di `independent_connector`, **solo `scope: repository`**,
closed-object (chiavi sconosciute → `catalog_invalid_connector_manifest`).

### Cloud — `atlassian-bitbucket` 1.4.1

```jsonc
"discovery": {
  "steps": [{
    "route": "/2.0/repositories",        // GET, relativa, senza query nel percorso
    "listPath": ["values"],
    "resourcePath": ["full_name"],
    "pagination": "cloud",
    "query": { "role": "member" }        // separata dal percorso
  }]
}
```

- Endpoint documentato corrente: `GET /2.0/repositories?role=member` (sostituto
  di `/2.0/user/permissions/repositories`, rimosso con CHANGE-2770). La query
  `role=member` elenca solo i repository visibili al token.
- 1 passo → risorsa `owner/repository` (`full_name`).

### Data Center — `atlassian-bitbucket-datacenter` 1.3.1

```jsonc
"discovery": { "steps": [
  { "route": "/rest/api/latest/projects", "listPath": ["values"], "resourcePath": ["key"], "pagination": "datacenter" },
  { "route": "/rest/api/latest/projects/{value}/repos", "listPath": ["values"], "resourcePath": ["slug"], "pagination": "datacenter" }
] }
```

- 2 passi → contesto `project` (`projects.key`), poi risorsa `project/repository`
  (`repos.slug`).

## 2. Validazione Store (packer)

`tools/talia-catalog-pack.cjs` ora replica la validazione backend
(`validDiscovery`, `validDiscoveryStep`, `validDiscoveryPath`):

- `route`: `/…` (2..512), senza `?`/`#`, segmenti `[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}`
  o `{value}`; vietati `..`, `%`, `\`, `:`; primo passo senza `{value}`, passi
  successivi con esattamente un `{value}`.
- `listPath`/`resourcePath`: 1..4 chiavi `[A-Za-z_][A-Za-z0-9_]{0,63}`, mai
  `constructor`/`prototype`/`__proto__`.
- `query`: 1..8 coppie chiave/valore `[A-Za-z0-9_-]{1,64}`.
- `pagination`: `cloud` | `datacenter`; `maxItems` 1..10000, `pageSize` 1..1000.
- `discovery` ammesso **solo** con `scope: repository`; oggetti plain (niente
  prototipi estranei).

## 3. Gate di pubblicazione (fail-closed)

`scripts/discovery-publish-gate.cjs` + `scripts/check-publish-gate.cjs`:

- `HOST_DISCOVERY_SUPPORT_VERSION = '0.18.0-main.49.1'` (build prerelease esatta
  della release host pubblicata, verificata) → il gate richiede
  `minHostVersion == '0.18.0-main.49.1'` per ogni pacchetto con `discovery`;
  un valore diverso (stabile `0.18.0` incluso) blocca con errore esplicito:
  la build pubblicata espone la versione prerelease e il confronto semver
  dell'app (prerelease < stabile) non soddisferebbe mai un minimo stabile.
- Regola fail-closed conservata: se la costante fosse `null` (nessuna release
  host di supporto), qualsiasi pacchetto con `discovery` blocca la pubblicazione.
- `minHostVersion` dei pacchetti è ora **0.18.0-main.49.1** (la build prerelease
  esatta pubblicata che valida il contratto; vedi §8 per il fix 2026-12-02);
  gli host precedenti (validator closed-object) rifiutano il manifest e i
  pacchetti restano non installabili su di essi, come da fail-closed.

Motivo del gate: gli host attuali validano il manifest con **closed-object**
(`catalog_invalid_connector_manifest` per chiavi sconosciute). Pubblicare
`discovery` prima della release host renderebbe i pacchetti **non installabili**
sugli host attuali.

## 4. Permessi per-repo e legacy

- Il binding host ora salva `resources` (allowlist) + `resourceWrites`
  (sottoinsieme con scrittura); `allowWrites` è sempre `false` in salvataggio →
  un host precedente vede il binding in **sola lettura** (fail-closed).
- Binding legacy senza `resourceWrites`: **sola lettura**, nessuna elevazione
  implicita; `reuseBinding` parte in sola lettura.
- README dei pacchetti aggiornati: default **Lettura** per repo, scelta
  esplicita per-repo, avviso host precedenti = sola lettura.

## 5. File modificati/aggiunti (scope Store)

| File | Modifica |
| --- | --- |
| `packages/connectors/atlassian-bitbucket/connector.json` | + `discovery` (Cloud), versione → 1.4.1 |
| `packages/connectors/atlassian-bitbucket/talia-extension.json` | version → 1.4.1 |
| `packages/connectors/atlassian-bitbucket/README.md` | discovery + permessi per-repo |
| `packages/connectors/atlassian-bitbucket-datacenter/connector.json` | + `discovery` (DC), versione → 1.3.1 |
| `packages/connectors/atlassian-bitbucket-datacenter/talia-extension.json` | version → 1.3.1 |
| `packages/connectors/atlassian-bitbucket-datacenter/README.md` | discovery + permessi per-repo |
| `tools/talia-catalog-pack.cjs` | validazione contratto `discovery` (allineata backend) |
| `scripts/discovery-publish-gate.cjs` | gate fail-closed di pubblicazione |
| `scripts/check-publish-gate.cjs` | CLI del gate per la QA |
| `tests/store.test.cjs` | test discovery nei manifest + conteggi |
| `tests/discovery-publish-gate.test.cjs` | test del gate (blocco, minHostVersion) |
| `docs/bitbucket-resources-ui/*/README.md`, `INTEGRATION.md` | stato aggiornato: host pubblicato (0.18.0) |

Non modificati: checkout utente `talia-store` (sporco, `feature/talia_manuale_copertura`),
`catalog.json`/`catalog.signature.json`/`artifacts/` (ancora 1.3.0/1.2.0), chiavi di
firma, sorgenti host (lavoro Architect in corso), frontend host.

## 6. Verifiche previste

- `npm test` (validate + suite): packer accetta i nuovi manifest, rifiuta le
  varianti invalide di `discovery`, conteggi catalogo invariati (52 connettori).
- `node --test tests/discovery-publish-gate.test.cjs`: costante reale =
  0.18.0-main.49.1, minHostVersion stabile 0.18.0 o build precedente bloccano,
  build esatta passa; parametro `null` (nessuna release) blocca ancora
  (fail-closed).
- `node scripts/check-publish-gate.cjs`: esito esplicito del gate (atteso OK con
  minHostVersion 0.18.0).
- `node scripts/validate-catalog-source.cjs`: fallisce finché `catalog.json` non
  viene ricostruito con le nuove versioni (operazione di build/firma = fase di
  pubblicazione, **non eseguita** qui).
- `git diff --check`: pulito.

## 7. Blocchi di pubblicazione

1. **Build + firma catalogo**: richiede ricostruire `catalog.json`, `routing-index.json`
   e gli artifact con le nuove versioni e firmarli con la pipeline autorizzata
   (`talia-doc-privati`, solo firma catalogo) → fase di pubblicazione.
2. **Commit signing GitHub Verified**: noto limite; nessuna registrazione chiavi né
   rewrite in questa fase.
4. **Test discovery su rete reale**: istanza Bitbucket + token utente, a carico
   dell'utente dopo la release host.

## 8. Fix 2026-12-02 — compatibilità `minHostVersion` senza rebuild app

Evidenza utente: Talia **0.18.0** installata (release `v0.18.0-main.49.1`) e Store
che continua a mostrare "Aggiorna l'app (Talia 0.18.0 o superiore)". Causa
demonstrata (QA, riproduttore `qa/bitbucket-minhost-semver-repro/`): la build CI
espone la versione prerelease `0.18.0-main.49.1` e il confronto semver dell'app
(`compareVersions`, prerelease < stabile) non soddisfa `minHostVersion: "0.18.0"`
stabile → `satisfies=false` → `catalog_incompatible_host`.

Correzione **solo Store** (nessun rebuild/release app), come richiesto dall'utente:

- `packages/connectors/atlassian-bitbucket/talia-extension.json` (1.4.1) e
  `packages/connectors/atlassian-bitbucket-datacenter/talia-extension.json` (1.3.1):
  `minHostVersion` → **`0.18.0-main.49.1`**.
- `scripts/discovery-publish-gate.cjs`: `HOST_DISCOVERY_SUPPORT_VERSION` →
  **`0.18.0-main.49.1`**; il gate ora richiede **uguaglianza** con la build esatta
  (prima `>=`), così il valore stabile 0.18.0 non può più passare senza soddisfare
  il confronto dell'app.
- Test aggiornati + regressione dedicata (stabile 0.18.0 blocca, build esatta passa).

Compatibilità verificata con la logica reale dell'app: runtime
`0.18.0-main.49.1+sha` vs min `0.18.0-main.49.1` → compatibile; host 0.17.2 →
incompatibile (corretto); host 0.19.0-main → compatibile. Limite dichiarato: la
normalizzazione strutturale del canale `main` nei sorgenti host (prerelease →
core stabile) resta da pianificare per una release host futura.
