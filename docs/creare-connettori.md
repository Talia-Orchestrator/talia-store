# Creare connettori per Talia

Per un servizio HTTP consulta [SDK v2 e distribuzione](connector-sdk-v2.md). Per un processo MCP locale parti dal [modello di Browser Profiles](../packages/connectors/browser-profiles/connector.json). Il pacchetto dello Store descrive la configurazione. Il programma locale si installa separatamente e parte solo dopo la connessione esplicita.

## Configurare più profili, account o ambienti

Quando un valore può ripetersi, usa **+ Aggiungi** seguito dal nome dell'elemento. Ogni clic inserisce una sola riga modificabile e porta il cursore sul primo campo. Chi configura il connettore deve poter completare il modulo senza imparare una sintassi, scrivere JSON o separare coppie di valori con uguali e punti e virgola.

- Separa il nome usato dal progetto, il tipo di servizio e la risorsa associata. Mostra le scelte disponibili in un menu. Offri un campo libero solo quando si può creare una nuova risorsa.
- Usa un pulsante di opzione per scegliere un solo predefinito e un interruttore per richiedere sempre una scelta esplicita. Mostra cosa accade se il progetto omette il nome.
- Fornisci un pulsante di rimozione accessibile per ogni riga. Rimuovi solo il collegamento. Conserva profili e dati. Se rimuovi il predefinito, mostra la nuova scelta prima del salvataggio.
- Rifiuta nomi duplicati, associazioni ambigue e campi incompleti. Mantieni i valori già inseriti quando segnali un errore. Salva solo su conferma e indica se serve riconnettersi.
- Non includere account reali, percorsi locali o credenziali nel pacchetto. Il modello riceve solo i nomi autorizzati. Verifica di nuovo il nome sul server a ogni operazione, anche quando chiudi una sessione.
- Un nome nelle istruzioni di progetto facilita la selezione. Per garantire l'isolamento tra progetti serve anche verificare l'identità del chiamante e i relativi permessi.

Il modulo generico dello Store non supporta righe ripetibili. Per MCP locale implementale nel configuratore separato del programma. Lascia nel modello dello Store il percorso dell'eseguibile e il collegamento alla guida. Evita di inventare tipi di campo che il client non riconosce.

## Verifiche prima della pubblicazione

Prova aggiunta, rimozione, annullamento, cambio del predefinito, riapertura, nomi sconosciuti e sessioni simultanee. Controlla che l'installazione non avvii programmi. Convalida il modello con il client e il pacchetto con gli strumenti dello Store. Vedi la [procedura di rilascio](store-update-runbook.md).
