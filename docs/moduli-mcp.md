# Moduli MCP per lo Store e per gli ZIP

Questo contratto è in prova. Browser Profiles MCP 0.3.0 richiede almeno Talia 0.26.4-alfa.1, disponibile da sorgente sul ramo Alfa.

## Preparare un connettore

1. Parti dall'[esempio dei profili](../examples/connector-forms/browser-profiles.json) o dall'[esempio con team e token](../examples/connector-forms/workspaces.json). Mantieni stabili gli identificatori di campi, opzioni e pacchetto. Sostituisci i dati dimostrativi e controlla che i valori iniziali siano pubblicabili.
2. Implementa un server MCP locale che legga la variabile di ambiente `TALIA_MCP_FORM_V1` all'avvio. Se è presente ma non valida, interrompi la connessione. Se manca, gestisci esplicitamente le configurazioni precedenti. Il server convalida anche i vincoli specifici del servizio. Non stampare la variabile o le credenziali.
3. Per la prova locale usa Node.js 22.16 o successivo ed esegui `node tools/connector-form-zip.cjs examples/connector-forms/browser-profiles.json prova.zip`. Lo ZIP contiene solo connector.json nel formato pubblico SDK. Controlla contenuto, comando e argomenti prima della condivisione. Installa separatamente il server.
4. Su un desktop compatibile importa lo ZIP. Prova il salvataggio, chiudi e riapri Modifica, poi connetti il server. Controlla le azioni disponibili. Prova due istanze, un nome duplicato, un profilo sconosciuto, un cambio di account e una versione incompatibile.
5. Per lo Store prepara nella cartella del pacchetto connector.json, talia-extension.json, README.md, LICENSE e NOTICE. Indica una minHostVersion verificata. Segui la [procedura di pubblicazione](store-update-runbook.md). Il controllo in scripts/discovery-publish-gate.cjs richiede per form v1 almeno la versione 0.26.4-alfa.1. I pacchetti compatibili successivi usano lo stesso contratto.

## Contratto

Il campo facoltativo `template.form` contiene `version` pari a 1 e da uno a otto gruppi in `groups`. Ogni gruppo dichiara `label_en`, eventuali `label_it`, `help_en`, `help_it` e da uno a 24 campi in `fields`. Le chiavi dei campi sono uniche tra gruppi. Un gruppo organizza la visualizzazione senza aggiungere un livello nei dati. Ogni campo ha `key`, `type`, etichette e aiuti come il gruppo. Le chiavi iniziano con una lettera minuscola e ammettono minuscole, numeri e underscore fino a 40 caratteri.

| Tipo | Dati e vincoli |
|---|---|
| text, path | Testo semplice con maxLength opzionale. Un percorso non conferisce accesso al file. |
| slug | Nome breve fino a 40 caratteri. Consente anche il trattino dopo la prima lettera. |
| url | URL HTTP o HTTPS senza credenziali incorporate. Il servizio applica la propria politica di rete. |
| number | Numero finito con eventuali min e max. |
| boolean | Interruttore con valore vero o falso. |
| select, multiselect | Da una a 64 opzioni pubbliche, ciascuna con value e label_en. Il valore salvato è una stringa oppure una lista senza doppioni. |
| rows | Lista di oggetti omogenei con una a otto columns. Specifica min e max, fino a 64 righe. Le colonne sono campi semplici. |

Usa `required` per i campi obbligatori e `initial` per valori pubblici di partenza. Per le righe usa `primary` per indicare la colonna di testo o slug obbligatoria e univoca che identifica il predefinito. `unique` elenca colonne che devono identificare insieme una destinazione distinta. `add_it` e `add_en` personalizzano il pulsante di aggiunta. Non inserire script, HTML, funzioni, credenziali o dati personali nel modello. I limiti sono 512 controlli logici, 65536 caratteri di schema e 4096 caratteri per i dati JSON dell'istanza. Il validatore in tools/connector-form.cjs è la fonte per i dettagli.

Esempio dei dati letti dal programma dopo il salvataggio

```json
{"profiles":{"items":[{"alias":"social","kind":"firefox","name":"Social"}],"default":"social"},"strict":true}
```

Per le credenziali usa campi separati in `template.fields` con input secret e destinazioni env distinte. I segreti vanno reinseriti in modifica. Un segreto facoltativo lasciato vuoto viene eliminato al salvataggio. I valori di form sono visibili all'utente in Modifica. Lo ZIP pubblico non contiene i dati dell'istanza. Il processo locale viene eseguito con i diritti dell'utente dopo la connessione esplicita.

## Aggiornamenti

Aggiungi campi con chiavi stabili e valori iniziali compatibili. Il client verifica i dati salvati con lo schema installato. Una modifica incompatibile richiede migrazione o ripristino esplicito. Mantieni disponibile il programma precedente e prova il ripristino prima di distribuire modifiche. I profili esterni del programma non vengono importati implicitamente. Browser Profiles usa il modulo dell'istanza se presente e conserva il configuratore esterno per i client precedenti. Per il modulo integrato serve il programma 0.3.0 o successivo.

Un nuovo servizio, una diversa autenticazione gestita dal programma, operazioni MCP e combinazioni dei controlli esistenti si possono distribuire separatamente. Una nuova autorizzazione del desktop, un nuovo trasporto, una nuova interazione nativa o un controllo assente richiedono una valutazione dell'host. Il modulo non carica codice remoto e non assicura l'identità di un progetto.

## Opzioni locali condizionali

Da Alfa 0.26.4-alfa.2 una colonna di testo può dichiarare `"choices": {"provider":"chromeProfiles","key":"kind","value":"chrome"}`. Il campo diventa un menu quando la colonna select indicata nella stessa riga ha quel valore. Il catalogo richiede almeno questa versione per i moduli che usano choices.

Il provider integrato chromeProfiles restituisce nome visibile e cartella del profilo Google Chrome locale. Il pacchetto riceve solo il valore scelto alla connessione. Non sono ammessi comandi, URL, percorsi o callback. Il valore vuoto conserva la scelta alla prima azione per Browser Profiles. La lista è temporanea e viene riletta riaprendo la finestra. Un nuovo provider privilegiato richiede revisione dell’host.

### Credenziale per scelta locale

Da Talia 0.26.4-alfa.3, dentro `choices` puoi aggiungere `"secret": {"label_it": "Token Playwright", "label_en": "Playwright token"}`. Il campo è facoltativo e compare per una scelta fissa. Il valore cifrato nel trasporto segue l'identificativo locale anche quando cambia l'alias. Per sostituirlo inserisci il nuovo valore, per rimuoverlo usa la casella di rimozione. Il cambio di destinazione non trasferisce il segreto. Se cambi comando, rimuovi o reinserisci i segreti.

L'host passa al solo programma locale una mappa JSON in `TALIA_MCP_ROW_SECRETS_V1` con chiavi come `profiles.name:Profile 3` (campo, colonna e identificativo). Il modulo pubblico e `TALIA_MCP_FORM_V1` non includono i valori. Non dichiarare questa variabile nei campi del template. Non propagare la mappa ai processi figli, ai log o agli strumenti. Vedi Browser Profiles MCP 0.3.5.

### Più credenziali per account

Da Talia 0.26.4-alfa.4 puoi definire colonne di tipo `secret` in qualsiasi gruppo di righe. Vedi [l’esempio completo](../examples/connector-forms/accounts.json). Imposta `minHostVersion` almeno a `0.26.4-alfa.4`.

```json
{
  "type": "secret", "key": "password", "label_en": "Password",
  "required": true, "bindTo": ["endpoint", "username"]
}
```

- Includi in `bindTo` tutti i campi che identificano il destinatario della credenziale, ad esempio endpoint, tenant e utente. Sono ammessi campi obbligatori della stessa riga di tipo text, slug, select, url, path o number. La combinazione deve essere univoca. Un alias esterno a questa lista può cambiare senza richiedere nuove credenziali.
- Ogni colonna può avere un vincolo diverso e un proprio `maxLength`. I segreti non ammettono valori iniziali e non possono comparire in `primary`, `unique` o negli elementi pubblici. In modifica il valore vuoto conserva quello già registrato. Per cancellare un segreto facoltativo seleziona **Rimuovi**. Per eliminare una credenziale obbligatoria elimina la riga o sostituisci il valore.
- Il programma riceve la mappa separata `TALIA_MCP_ROW_SECRETS_V1`. Per leggere la password di una riga dell’esempio usa il codice seguente. Mantieni ordine e tipi dei campi dichiarati. L’intera mappa serializzata è limitata a 4096 caratteri.

```js
const credentials = JSON.parse(process.env.TALIA_MCP_ROW_SECRETS_V1 || '{}');
delete process.env.TALIA_MCP_ROW_SECRETS_V1;
const identity = JSON.stringify(['endpoint', 'username'].map(key => [key, row[key]]));
const password = credentials['accounts.password:' + identity];
```

Usa le credenziali solo con la destinazione autorizzata. Evita log, argomenti da riga di comando e propagazione della mappa ai processi figli. Per i moduli esistenti basati su `choices.secret` rimangono validi formato e versione minima originali.
