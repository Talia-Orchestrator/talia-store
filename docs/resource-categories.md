# Categorie di agenti e skill

Le categorie raggruppano agenti e skill nello Store, così le risorse restano facili da trovare man mano che il catalogo cresce.

## Dove si dichiarano

- Il registro chiuso è `RESOURCE_CATEGORIES` in `tools/talia-catalog-pack.cjs`: codice stabile, ordine ed etichette `label_en` e `label_it`.
- Ogni manifest `talia-extension.json` di agente o skill può dichiarare `"category": "<codice>"`. Il packer rifiuta codici non registrati e categorie su altri tipi di pacchetto.
- Nello Store ogni skill pubblicata deve avere una categoria; per gli agenti è facoltativa.
- I repository `talia-skills` e `talia-agents` usano lo stesso packer nei loro `npm test`, quindi un codice errato fallisce già nel repository sorgente.

| Codice | Etichetta IT | Etichetta EN | Contenuto |
| --- | --- | --- | --- |
| `security` | Security | Security | threat modeling, revisione del codice, dipendenze, penetration test, report |
| `development` | Sviluppo | Development | sviluppo software, repository, prodotto, test e team di sviluppo |
| `data` | Dati | Data | analisi quantitative, ricerca, fonti e sintesi |
| `marketing` | Marketing | Marketing | contenuti, brand, social, SEO ed e-commerce |
| `documents` | Documenti | Documents | Word, Excel, PowerPoint, PDF, brief e consegne |
| `design` | Design | Design | UI/UX, immagini, video e audio |
| `health` | Salute | Health | nessuna risorsa oggi |
| `travel` | Viaggi | Travel | nessuna risorsa oggi |

L'elenco è piatto. Il registro supporta un secondo livello (campo facoltativo `parent` su una voce figlia; il genitore deve essere di primo livello e non può ospitare pacchetti), ma nessuna voce lo usa oggi; il client sa già mostrarlo.

**Categorie vuote nascoste.** L'indice pubblica soltanto le categorie con almeno un agente o una skill nel catalogo; `health` e `travel` compariranno quando esisterà un pacchetto che le dichiara. Il client nasconde comunque ogni categoria senza risorse tra quelle visibili, quindi la regola vale anche se un indice ne contenesse di vuote.

**Indipendenza da agent.json.** Il codice della categoria dello Store è separato dal campo `category` di `agent.json`, che alimenta il marketplace del desktop (`rnd`, `data`, `office`...). I due possono differire: cambiare la categoria nello Store non modifica gli artifact né richiede un aumento di versione. Il vecchio elenco (`it-security`, `rnd`, `ecommerce`, `creation`, `office`, `general`, `education`) non è più valido nei manifest dello Store.

## Perché un indice separato

I client Talia rilasciati validano l'indice v3 di `catalog.json` a chiavi chiuse: una chiave `category` renderebbe il catalogo invalido e bloccherebbe lo Store. Per questo la categoria non entra né in `catalog.json` né negli artifact; `talia-extension.json` è escluso dai file del pacchetto, quindi aggiungere o cambiare una categoria non modifica gli hash del catalogo.

Le categorie viaggiano in un indice laterale, come `routing-index.json`:

- `category-index.json`: payload `talia-resource-categories-v1` con `catalog_sha256`, il registro `categories` e le righe `packages` (`id`, `kind`, `version`, `category`);
- `category-index.signature.json`: envelope `talia-resource-categories-signature-v1` firmato con la stessa chiave Ed25519 del catalogo.

L'indice è legato all'hash esatto di `catalog.json`. Un client che non lo conosce lo ignora; un client che lo supporta verifica firma e hash e, se l'indice manca, è obsoleto o non è valido, mostra lo Store senza raggruppamento.

## Comandi

- `npm run validate` esegue `node scripts/category-index.cjs check`: controlla che ogni skill del catalogo abbia una categoria registrata e, se l'indice firmato esiste, che corrisponda al catalogo corrente e alla firma. Finché l'indice non è firmato il controllo passa e lo segnala.
- `node scripts/category-index.cjs check --require-signature` rende obbligatoria la firma; usarlo prima di pubblicare un catalogo.
- `TALIA_STORE_SIGNING_KEY_FILE=… npm run build:category-index` rigenera e firma l'indice dopo `catalog.json` e la sua firma. Vedi il [runbook](store-update-runbook.md).

## Stato

- Implementato: registro, validazione nel packer, categorie nei manifest dello Store, script e test dell'indice.
- Non ancora pubblicato: l'indice firmato viene generato dal maintainer con la chiave privata alla prossima pubblicazione del catalogo.
- Il raggruppamento nell'app richiede un client che legga l'indice; le versioni rilasciate continuano a funzionare senza categorie.
