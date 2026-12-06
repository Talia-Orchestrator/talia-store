# Categorie di agenti e skill

Le categorie raggruppano agenti e skill nello Store, così le risorse restano facili da trovare man mano che il catalogo cresce.

## Dove si dichiarano

- Il registro chiuso è `RESOURCE_CATEGORIES` in `tools/talia-catalog-pack.cjs`: codice stabile, ordine ed etichette `label_en` e `label_it`.
- Ogni manifest `talia-extension.json` di agente o skill può dichiarare `"category": "<codice>"`. Il packer rifiuta codici non registrati, categorie su altri tipi di pacchetto e, per gli agenti, un valore diverso dal campo `category` di `agent.json`.
- Nello Store ogni skill pubblicata deve avere una categoria; per gli agenti è facoltativa.
- I repository `talia-skills` e `talia-agents` usano lo stesso packer nei loro `npm test`, quindi un codice errato fallisce già nel repository sorgente.

| Codice | Genitore | Etichetta IT | Etichetta EN | Uso |
| --- | --- | --- | --- | --- |
| `education` | – | Istruzione | Education | formazione e didattica |
| `ecommerce` | – | E-commerce | E-commerce | cataloghi, listing, vendite e recensioni |
| `it` | – | IT | IT | solo raggruppamento: contiene Sviluppo e Sicurezza |
| `rnd` | `it` | Sviluppo | Development | sviluppo software, prodotto, UI e repository |
| `it-security` | `it` | Sicurezza | Security | threat modeling, revisione del codice, dipendenze, penetration test, report |
| `creation` | – | Creazione | Creation | contenuti, immagini, video e audio |
| `data` | – | Dati e ricerca | Data and research | analisi quantitative, ricerca, fonti e dati social |
| `office` | – | Ufficio | Office | documenti, fogli, presentazioni e PDF |
| `general` | – | Generale | General | competenze trasversali |

L'albero ha due livelli. Un pacchetto dichiara sempre una categoria foglia (`rnd`, `it-security`, `ecommerce`...): il packer rifiuta un genitore come `it`, che serve solo a raggruppare. Per aggiungere una sotto-categoria si inserisce una voce con `parent` nel registro, senza cambiare né agent.json né le versioni dei pacchetti già assegnati; l'indice pubblica `parent` solo sulle figlie.

I codici storici coincidono con quelli del marketplace desktop (`category` in `agent.json`) e restano stabili anche quando una categoria viene spostata sotto un genitore. Per aggiungere una categoria si estende il registro, si aggiornano questa tabella e i test, e si coordina l'eventuale traduzione delle etichette nel client.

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
