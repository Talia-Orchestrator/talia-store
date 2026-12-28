# SDK HTTP v2 ed edizioni dello Store
Per profili, account e ambienti multipli segui le [regole di configurazione dei connettori](creare-connettori.md).


## Preparare un connettore

Nella versione di Talia con supporto SDK v2 apri **Connettori → Aggiungi → Crea connettore HTTP**. Usa un ID stabile come `acme/issues`. Per un servizio aziendale lascia vuoto l'indirizzo pubblico. Ogni destinatario inserirà la propria istanza HTTPS. Un indirizzo pubblico valorizzato vincola le richieste a quella base.

Il modello predefinito legge una risposta come `{"values":[{"full_name":"team/web","project":{"key":"SHOP"}}]}`. Imposta il campo progetto a `project.key` per raggruppare il repository sotto SHOP. La rotta GET `/repositories/{scope}/items` usa il repository scelto. Indica il percorso dell'elenco nella risposta, per esempio `values`. La paginazione può essere singola (`none`), con `next` e `pagelen` oppure con `nextPageStart` e `limit`.

**Anteprima** usa dati di esempio. **Installa copia locale** crea una voce senza account. Configura lì la credenziale. **Test connessione** esegue la ricerca e fino a otto controlli GET su un campione. Una lettura riuscita non garantisce la scrittura. I permessi locali possono restringere l'accesso e le scritture supportate richiedono conferma.

## Distribuire una copia

Dal menu della voce locale scegli **Esporta ZIP**. Leggi il documento prima di confermare. Token configurato, eccezioni e account restano sul dispositivo. Qualsiasi costante scritta nella definizione, inclusi URL, query, etichette e aiuti, viene condivisa. Usa **Aggiungi → Importa ZIP** per modificare e installare la copia. Cambia ID se esiste già una copia locale. Il file contiene un solo `connector.json` e non avvia programmi.

## Varianti e interfaccia

Gli esempi [Cloud](../examples/connector-sdk-v2/bitbucket-cloud.json) e [Data Center](../examples/connector-sdk-v2/bitbucket-datacenter.json) sono documenti SDK da aprire nella sezione JSON. Conservano gli ID storici. Il profilo `ui.version = 2` con `layout = "repository-table"` richiede discovery di repository. Ogni controllo indica l'ID di una GET e l'etichetta. Usare `listPath` per un elenco, oppure `itemFrom` per leggere il dettaglio tramite l'ID numerico del primo risultato di un elenco precedente. Il pacchetto può fornire `groupPath`, `resourceHint` e `writeLabel`. I componenti e la gestione delle credenziali appartengono all'host.

Per nuove edizioni di una risorsa usa la convenzione nei metadati firmati.

| ID | Nome |
| --- | --- |
| acme/issues--cloud | Issues · Cloud |
| acme/issues--server | Issues · Server |

Usa ID distinti e stabili, stesso prefisso, stesso tipo e stessa fonte, con etichette diverse. Lo Store usa questa convenzione anche per app, agenti, skill e libreria. La selezione cambia la destinazione delle azioni. Le credenziali restano separate. Non rinominare pacchetti già distribuiti per cambiare la presentazione.

## Preparare il pacchetto pubblico

Da questa repository converti una definizione revisionata in una cartella di lavoro vuota.

```sh
node tools/connector-sdk.cjs examples/connector-sdk-v2/bitbucket-cloud.json > connector.json
```

Per uno ZIP esportato da Talia usa `unzip -p copia.zip connector.json | node tools/connector-sdk.cjs > connector.json`. Usa il convertitore solo su file già verificati. Per input esterni effettua prima l'importazione in Talia. Aggiungi il manifesto talia-extension.json con ID corrispondente, nome, versione SemVer, descrizione, autore, licenza e minimo host verificato, oltre ai file LICENSE e NOTICE. Segui [le regole dello Store](../CONTRIBUTING.md).

Il controllo di pubblicazione blocca i profili UI v2 in attesa di una release host compatibile. Gli esempi sono esterni al catalogo firmato. Dopo quella release, nuove definizioni compatibili potranno essere distribuite dallo Store. Nuove capacità native, protocolli o componenti richiedono supporto dell'host.

## Confluence e accesso per spazio

Il [modello Confluence](../examples/connector-sdk-v2/confluence.json) usa il contratto di lettura degli spazi e delle pagine e la creazione di pagine. L'host con supporto per la tabella degli spazi riconosce le operazioni del pacchetto esistente. Cloud usa il sito con suffisso /wiki e le API v2. Per Data Center indica l'URL HTTPS completo del percorso di contesto.

Seleziona **Test e carica spazi** e cerca per nome, chiave o ID. **Leggi tutti gli spazi, con eccezioni** include anche gli spazi futuri visibili al token. **Solo spazi scelti** esclude qualsiasi spazio senza un permesso esplicito. Le regole sono salvate per chiave. Lettura e scrittura permette di creare pagine con conferma, senza modificare o eliminare quelle esistenti. Il test verifica la lettura dell'elenco, senza provare una scrittura. Il servizio applica i permessi del token a ogni richiesta.

Le configurazioni esistenti mantengono le scelte precedenti. Lo ZIP contiene il modello pubblico. I destinatari configurano account, istanza e regole sul proprio dispositivo.
