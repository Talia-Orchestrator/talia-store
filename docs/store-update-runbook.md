# Runbook — aggiornare Talia Store

Questo documento distingue tre oggetti che hanno controlli diversi:

| Oggetto | Dove si pubblica | Firma richiesta |
| --- | --- | --- |
| Pacchetti dell'app Talia | GitHub Release e pagina download | Firma del bundle secondo la procedura della piattaforma; su macOS le release locali attuali sono ad-hoc e non notarizzate |
| Catalogo di agenti, skill, connettori, app e Biblioteca | `catalog.json`, `artifacts/`, `catalog.signature.json` su `main` | Ed25519 con la chiave privata del maintainer già associata a `public-key.txt` |
| Sito, manuale e changelog | `site/` e branch Pages generato | Nessuna firma Ed25519 del catalogo se `catalog.json` non cambia |

## 1. Identificare il delta

Prima di intervenire, controllare `git status`, `git diff`, branch, tag e
contenuti già pubblicati. Usare soltanto i pacchetti presenti nelle cartelle
`packages/agents/`, `packages/skills/`, `packages/connectors/`, `packages/apps/`
e `packages/library/` di questo repository.
Non incorporare file locali non committati o pacchetti ancora in bozza.
Conservare i lavori altrui.

Se cambia solo il sito o una GitHub Release, il catalogo già firmato rimane
valido: non ricostruire `catalog.json` e non rigenerare `catalog.signature.json`.

## 2. Aggiornare il catalogo delle risorse, quando necessario

1. Integrare e verificare i pacchetti sotto `packages/` nello stesso repository Store.
2. Preparare un checkout pulito e aggiornato di `talia-store`; la CI non usa
   altri repository come sorgente del catalogo.
3. Eseguire `npm run build:catalog`. Esaminare il diff completo
   di `catalog.json` e `artifacts/`: ID, versioni, licenze, hash, dimensioni,
   eventuali rimozioni e modifiche inattese. Non firmare un catalogo inatteso.
4. Eseguire `npm run validate` usando gli stessi sorgenti puliti. La verifica
   della vecchia firma può fallire finché il catalogo nuovo non è firmato.
5. Recuperare il percorso della chiave privata dal promemoria locale
   `talia-doc-privati/README.md`. Non mostrare il file, incollarlo in chat,
   committarlo, caricarlo in CI o passarlo come testo nell'argomento di un
   comando. Il Portachiavi macOS contiene una copia di recupero.
6. Verificare che la chiave pubblica derivata dalla privata coincida con
   `public-key.txt` e con la chiave incorporata in Talia. In caso contrario
   fermarsi: una nuova coppia richiederebbe una rotazione coordinata dell'app.
   Il confronto può essere fatto senza stampare la chiave:

   ```sh
   node -e 'const fs=require("fs"),c=require("crypto");const a=c.createPublicKey(c.createPrivateKey(fs.readFileSync(process.env.TALIA_STORE_SIGNING_KEY_FILE))).export({type:"spki",format:"der"});const b=c.createPublicKey(fs.readFileSync("public-key.txt")).export({type:"spki",format:"der"});if(!a.equals(b))process.exit(1);console.log("Chiave pubblica corrispondente")'
   ```
7. Firmare i byte definitivi del catalogo, senza modificarli dopo la firma:

   ```sh
   node tools/talia-catalog-pack.cjs sign \
     --catalog catalog.json \
     --key "$TALIA_STORE_SIGNING_KEY_FILE" \
     --out catalog.signature.json
   npm test
   ```

8. Rigenerare e firmare gli indici laterali legati all'hash del catalogo appena
   firmato: `npm run build:routing-index` per i tag di routing degli agenti e
   `npm run build:category-index` per le categorie di agenti e skill, entrambi con
   `TALIA_STORE_SIGNING_KEY_FILE`. Poi `node scripts/category-index.cjs check --require-signature`
   e `npm test`. Le categorie si dichiarano nei manifest; vedi
   [Categorie di agenti e skill](resource-categories.md).
9. Eseguire `git diff --check`, revisionare i file generati e proporre una PR.
   La validazione dello Store è locale; non c'è una GitHub Action su ogni PR o
   push. Su `main`, verificare che l'envelope remoto
   contenga esattamente `catalog.json`, che la firma passi con `public-key.txt`
   e che ogni artifact nuovo sia accessibile anonimamente con hash e dimensioni
   corrispondenti. Verificare poi nell'app il percorso Store → anteprima →
   installazione, distinguendo installazione da avvio del servizio esterno.

### Compatibilità retroattiva e rollout del catalogo

Le app Talia già installate consumano sempre
`https://raw.githubusercontent.com/Talia-Orchestrator/talia-store/main/catalog.signature.json`.
La riorganizzazione dei sorgenti sotto `packages/` è interna allo Store: non
pubblicare URL che puntano ai nuovi sorgenti e non cambiare la trust root senza
una release coordinata del client.

1. Prima della PR e prima della pubblicazione eseguire `npm run check:legacy-client`.
   Il gate confronta il candidato con `origin/main:catalog.json` e richiede:
   formato v3, envelope v1 e firma Ed25519 con la chiave già distribuita,
   artifact relativi a `artifacts/` sulla stessa origine pubblica, hash,
   dimensioni e compatibilità delle risorse che restano pubblicate. I delisting
   sono riportati: non rompono il parser v3 né eliminano le risorse già
   installate, ma richiedono una decisione di prodotto documentata.
2. Pubblicare insieme `catalog.json`, `catalog.signature.json` e ogni nuovo
   artifact solo dopo il gate; mantenere raggiungibili tutti gli artifact
   referenziati dall'ultimo catalogo firmato.
3. Con almeno una build Talia precedente già installata, aggiornare lo Store
   dall'URL pubblico e verificare elenco, anteprima, installazione e
   aggiornamento di un pacchetto. Registrare versione dell'app, URL, commit
   pubblicato ed esito; il gate locale non sostituisce questa prova.
4. In caso di errore post-pubblicazione, ripristinare su `main` l'ultima coppia
   verificata `catalog.json` + `catalog.signature.json` e gli artifact da essa
   referenziati. Non pubblicare un catalogo non firmato e non rimuovere gli
   artifact storici finché una coppia firmata può ancora indicarli.

### Gate locale prima di `talia-core:main` → `build`

Prima della PR che promuove il core a `build`, aggiornare un checkout pulito
di `talia-store` al commit di `main` che sarà usato per la build. Eseguire:

```sh
npm run validate:before-build
```

Il comando rifiuta modifiche locali, esegue validazione del catalogo, firma e
artifact tramite `npm test`, controlla che i test non abbiano modificato i
sorgenti e stampa il commit verificato. Registrare quel commit nella checklist
della PR `main` → `build`. Se fallisce, fermare la promozione; ripetere dopo
la correzione su un checkout pulito. Questo gate non avvia una build Electron.

## 3. Pubblicare una nuova versione dell'app sul sito

1. Seguire il runbook di packaging del core e registrare commit/tag sorgente,
   piattaforme realmente compilate, tipo di firma, test, dimensioni e SHA-256.
   Non chiamare una firma ad-hoc «Developer ID» o «notarizzazione».
2. Preparare la GitHub Release in bozza. Caricare gli installer verificati,
   `release-manifest.json` e `SHA256SUMS.txt`; confrontare **i file caricati**
   con i digest e le dimensioni locali. Il manifesto deve puntare ai nomi esatti
   degli asset e non inventare build o piattaforme.
3. Aggiornare `site/`, manuale e changelog solo con informazioni già verificate.
   Eseguire i test del sito e del catalogo firmato, con sorgenti puliti:

   ```sh
   node --test tests/download-site.test.cjs tests/deploy-pages-branch.test.cjs tests/manual-download.test.cjs
   npm test
   ```
4. Pubblicare la Release solo dopo la presenza di tutti gli asset verificati.
   Integrare il commit del sito su `main`; il workflow Pages rigenera l'indice.
   Controllare il workflow e la pagina pubblica: versione, link, checksum,
   manuale e note. Gli installer precedenti non vanno rimossi.

## 4. Se una verifica fallisce

Non pubblicare coppie indice/firma discordanti, installer con hash diverso dal
manifesto o una pagina che dichiara disponibile una release ancora in bozza.
Identificare l'esatto file o checkout divergente. Se la chiave privata primaria
non è disponibile, usare la copia nel Portachiavi secondo il promemoria locale;
non generare una nuova chiave per aggirare il gate.

## 5. Diagnosi dei build Pages concorrenti

Un push di `gh-pages` e una richiesta esplicita possono generare più build dello stesso commit. Il job attende un build `built` per il commit previsto, verifica che `main` e `gh-pages` non siano avanzati e registra il fallimento se scade il tempo senza un successo corrispondente. Un build `errored` non prova da solo la causa del servizio; consultare l'elenco dei build, la pagina pubblica e il job. Dopo errori di permessi o timeout correggere il problema prima di ripetere il workflow sullo stesso `main`. Non sostituire una review o i controlli della PR con questo job.

## 6. Aggiungere un asset supplementare a una release già pubblicata

Quando un pacchetto (per esempio il `.deb` Linux) viene prodotto dopo il build
principale e allegato a una release già pubblicata senza creare un nuovo tag:

1. Caricare l'asset sulla stessa GitHub Release con `gh release upload <tag> -R Talia-Orchestrator/talia-store <file> --clobber`.
2. Aggiornare `release-manifest.json` della release includendo l'asset nel
   `platforms` giusto, con `name`, `url`, `size` e `sha256` esatti del file
   caricato. Rimpiazzare l'asset manifesto usando lo stesso nome
   (`release-manifest.json`) e verificare il contenuto remoto dopo l'upload.
3. Rigenerare l'indice con `npm run build:download-site` (usa la release
   pubblica come sorgente) e verificare che la voce nuova compaia con lo
   stesso `sha256` del manifesto: un digest diverso segnala un build avviato
   su un manifesto ancora in aggiornamento. Rilanciare il build finché non
   corrisponde.
4. Eseguire `node --test tests/download-site.test.cjs` e `npm test`, quindi
   integrare su `main` il commit con l'indice aggiornato; il workflow Pages
   pubblica la pagina.
5. Se il nome dell'asset riporta un numero di build diverso dal tag della
   release (per esempio `.deb` `main.45.1` su tag `main.43.1`), il manifesto e
   la pagina riportano il nome reale dell'asset. Dichiarare il disallineamento
   nella nota di rilascio: il contenuto appartiene alla build più recente,
   mentre il tag resta quello della release già pubblicata.
