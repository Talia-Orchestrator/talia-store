# Bitbucket: un solo connettore, Cloud + Server/Data Center — diagnosi e correzione

Stato: worktree `fix/bitbucket-dedupe-corporate` (store). Nessun commit/push (vedi
«Gates e passi di pubblicazione»).

## Obiettivo

L'utente segnala due problemi:

1. il connettore MCP Bitbucket non funziona dentro una rete aziendale, con
   l'errore «risorsa non valida o non tra quelle consentite. usa proprietario repository»;
2. «ne ho 2, voglio solo un connettore bitbucket»: nell'app compaiono due voci Bitbucket.

## 1. Perché l'utente vede due connettori Bitbucket

Nel catalogo pubblicato `talia-store/packages/connectors/` ci sono **due**
connettori Bitbucket indipendenti, ciascuno con manifest e binding propri:

| ID | Versione | Nome | Scope | Base | Risorse |
| --- | --- | --- | --- | --- | --- |
| `atlassian-bitbucket` | 1.2.0 | Bitbucket Cloud | repository | `api.bitbucket.org` (`/2.0/repositories/...`) | `proprietario/repository` |
| `atlassian-bitbucket-datacenter` | 1.1.0 | Bitbucket Data Center | repository | istanza HTTPS (`/rest/api/1.0/projects/.../repos/...`) | `progetto/repository` |

Più un terzo id `bitbucket` (sola `catalog_listing`, `requires_direct_auth`, già
escluso dal catalogo da `scripts/connector-selection.cjs`).

I due connettori pilot non sono davvero duplicati: coprono due API distinte
(Cloud vs Server/DC), con percorsi e JSON diversi. Per questo il contratto di
manifest attuale (`independent_connector`, con `scope` singolo e rotte statiche)
**non consente di fonderli in un solo file** senza cambiarne il contratto host.
La «duplicazione» percepita è quindi un difetto di **catalogo/UX** (due righe
nello store per la stessa marca), non di codice eseguito.

La correzione qui consegnata mantiene i due pacchetti tecnici distinti (necessari
alle due API) e migliora chiarezza, copertura di test e guida utente, senza
nascondere la distinzione Cloud vs Server. Una fusione totale richiede un
cambiamento del contratto host (vedi sezione 5).

## 2. Perché l'errore «risorsa non valida o non tra quelle consentite»

Traccia nel codice (Host):

- `src/main/features/connectors/independent-connector-manifest.ts`
  - `resolveIndependentConnectorRoute`: per `scope === 'repository'` valida la
    risorsa con `resourcePattern` e rifiuta con `connector_resource_outside_scope`
    se non appartiene alle risorse approvate.
- `src/main/features/connectors/independent-connector-runtime.ts`
  - `executeIndependentConnector` / `configureIndependentConnector`: usano la
    stessa risoluzione e rilanciano `connector_resource_outside_scope`.
- `src/renderer/modules/resource-store.js`
  - quando il codice contiene `connector_resource_outside_scope`, mappa su
    `store.connector_error_resource_<scope>`.
- `src/renderer/locales/it.json`
  - `connector_error_resource_repository` = «Risorsa non valida o non tra quelle
    consentite. **Usa proprietario/repository** (per esempio PROGETTO/repo) come
    tra le risorse consentite.»

Causa più probabile dentro la rete aziendale: nel campo Risorse l'utente inserisce
una voce che **non è nel formato esatto** (`proprietario/repository` per Cloud,
`progetto/repository` per DC) oppure **non è tra le risorse consentite**, quindi
il runtime la scarta in modo fail-safe. Nessuna credenziale coinvolta e nessun
allargamento di permessi: è una validazione locale e voluta.

Nota rete/aziendale: il messaggio compare prima di ogni chiamata di rete; se
compare anche con il formato giusto, verificare una voce diversa (es. il workspace
giusto o un repository diverso) — il runtime non verifica l'accesso al repository
fino all'esecuzione, quindi su DC/Server un progetto/repository inesistente o non
accessibile produce il fallback locale o un HTTP 404/403 a runtime.

## 3. Origine del nuovo supporto `field_help` (gap store→host)

- L'Host accetta e valorizza `field_help` in ogni manifest di connettore
  indipendente (`INDEPENDENT_CONNECTOR_HELP_FIELDS = instance_url, deployment,
  auth, username, token, resources, writes`, validato in
  `independent-connector-manifest.ts`).
- Il validatore dello Store (`tools/talia-catalog-pack.cjs`,
  `validIndependentConnector`) richiedeva `auth,id,operations,schemaVersion,scope`
  esatti e **rifiutava** `field_help`: un pacchetto che volesse spiegare nel modulo
  il formato delle risorse non poteva essere pubblicato. Questo ha lasciato i
  documenti senza guida in-app.

Correzione applicata in `tools/talia-catalog-pack.cjs`:
- riconosce `field_help` opzionale nei manifest indipendenti;
- valida campo per campo contro l'elenco host e le lingue (`xx-YY`), lunghezza
  ≤600, testo non vuoto, niente control char;
- rifiuta campi sconosciuti, lingue non valide o testi vuoti (fail-closed),
  mantenendo l'allineamento al contratto host.

## 4. Modifiche applicate (worktree, ramo `fix/bitbucket-dedupe-corporate`)

Sorgenti (parte integrante del deliverable):

1. `tools/talia-catalog-pack.cjs` — aggiunto supporto/validazione di `field_help`
   nei manifest di connettore indipendente (allineato al contratto host).
2. `packages/connectors/atlassian-bitbucket/` → **1.3.0**
   - `connector.json`: aggiunto `field_help` (instance_url, resources, token,
     writes) con testo che indica esplicitamente `proprietario/repository`;
   - `talia-extension.json`: aggiornati nome/desc e versione;
   - `README.md`: sezione Risorse + configurazione.
3. `packages/connectors/atlassian-bitbucket-datacenter/` → **1.2.0**
   - `connector.json`: aggiunto `field_help` (instance_url, resources, token,
     writes) con testo `progetto/repository`;
   - `talia-extension.json`: aggiornati nome/desc (esplicita «Data Center / Server»)
     e versione;
   - `README.md`: sezione Risorse + configurazione (incluso suggerimento CA per
     proxy aziendali senza disattivare la verifica TLS).
4. `tests/store.test.cjs` — nuovo test «packer accepts host-supported field_help
   guidance and guards it strictly» (round-trip e fail-closed).

Nota: `catalogo.json`, `routing-index.json`, artefatti e `openrouter-thinking.json`
sono output generati/firmati: NON sono committati in questo ramo. La rigenerazione
e la firma richiedono la chiave privata dello store (sezione Gates). Le prove di
packing sulla coppia di pacchetti modificati sono state eseguite in isolamento con
`tools/talia-catalog-pack.cjs` e passano.

## 5. Unificazione Cloud + Server: perché non è una sola voce oggi, e come farla

Vincolo corrente: un manifest `independent_connector` ha **un solo `scope`** e
**rotte statiche**; Cloud e DC usano host diversi (`api.bitbucket.org` vs istanza),
percorsi differenti (`/2.0/repositories/{owner}/{repository}` vs
`/rest/api/1.0/projects/{owner}/repos/{repository}`) e body JSON differenti per i
commenti (`content.raw` vs `text`). Fonderli in un solo manifesto richiederebbe:

- supporto di più deployment/mapping di rotta per manifest (es. selezione dinamica
  della base in base all'host configurato), oppure
- un connettore «template» che deleghi al runtime unificato già presente
  nell'host (`bin/atlassian-bitbucket-mcp.cjs`, MIT: dispatch Cloud vs DC in un solo
  modulo).

Questa è una modifica **contrattuale di Host, non dello Store** («Per modifiche ai
contratti comuni prepara una proposta nel repository dello store e coordina
l'adattamento dell'host» — AGENTS.md). Per questo va gestita come proposta a parte:
vedi sezione «Prossimi passi». Finché non c'è, vanno tenuti i due connettori Pilota
distinti e la UX può solo essere migliorata (etichette, descrizioni, quello che ho
fatto qui).

## 6. Verifica

- `node --test --test-name-pattern "field_help" tests/store.test.cjs` → 1 pass.
- `node --test tests/store.test.cjs` (catalogo committato, isolato) → 15/15 pass
  (14 baseline + nuovo test).
- Packing isolato della coppia bitbucket modificata con `buildCatalogV3` → OK,
  `field_help` presente e valido, versioni 1.3.0 / 1.2.0.

Non verificabile qui (richiede la chiave privata e accesso):
- la firma effettiva di `catalog.json` / `routing-index.json` e la pubblicazione;
- il comportamento in tempo reale sulla rete aziendale (impossibile simulare il
  proxy/TLS aziendale e i repository reali): va provato sull'istanza.

## 7. Gates e passi di pubblicazione (richiede un publisher autorizzato)

1. Revisione sorgenti (packer, connettori, test, README) su questo ramo.
2. `npm run build:catalog` (rigenera `catalog.json`, `openrouter-thinking.json`,
   artefatti 1.3.0 / 1.2.0) e `npm run build:routing-index`.
3. Firma con la chiave privata (richiede `TALIA_STORE_SIGNING_KEY_FILE`):
   `node scripts/talia-catalog-pack.cjs sign ...` + `node scripts/routing-index.cjs build`.
4. `npm run validate` e `npm test`.
5. Commit → PR → merge (senza bypass), come da convenzioni.

## 8. Prossimi passi (fusione a un solo connettore — richiede decisione utente)

Per dare **una sola voce** Bitbucket che gestisca Cloud e aziendale insieme serve
una proposta di modifica al contratto host (deployment multiplo o delegazione al
runtime unificato). Va deciso e pianificato separatamente: la scelta di una nuova
base `independent_connector` che supporti più deployment è maggiore e richiede
coordinamento con l'host, migrazione di binding e rollback.

## 9. Miglioramento UI: risorse come tag (componente proposto, non integrato)

La sezione precedente migliorava solo la guida testuale. Con la richiesta
«i progetti/risorse dovrebbero essere dei tag» è stato aggiunto un **editor a
tag riusabile** con validazione sintattica fail-closed e demo:
`docs/bitbucket-resources-ui/` (componente, CSS, demo, README). Resta
**proposta**: l'integrazione nel modulo host delle Risorse non è stata fatta e
la verifica finale «risorsa consentita» appartiene all'host, non al componente.
Il componente non allarga permessi né bypassa la allowlist. Vedi
[bitbucket-resources-ui/README.md](bitbucket-resources-ui/README.md).