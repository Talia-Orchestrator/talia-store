# Changelog

Le note qui sotto registrano le release Talia; le distribuzioni pubbliche sono
conservate nel repository talia-store.

## 0.26.6 — Chat di progetto nelle cartelle senza repository Git

- Una cartella `.git` vuota nel percorso del progetto poteva bloccare l’invio del primo messaggio. Ora la chat può proseguire quando Git conferma che non esiste un repository.
- Talia lascia intatte le cartelle e continua a segnalare i collegamenti Git non validi.
- Prima della distribuzione, Windows verifica l’avvio di Codex e il riconoscimento delle cartelle Git.

## 0.26.5 — Candidata non distribuita

La verifica Windows ha fermato la distribuzione per una differenza tra nomi brevi ed estesi nel test delle cartelle Git. Le correzioni sono incluse nella 0.26.6.

## 0.26.4 — Aggiornamento dei modelli OpenAI Codex su Windows

- Corretto l’errore `spawn EINVAL` che poteva impedire l’aggiornamento dei modelli quando Codex era installato tramite npm su Windows.
- Se hai più installazioni di Codex e una non si avvia, Talia usa i cataloghi restituiti dalle altre.

## 0.26.3 — Talia sul telefono e continuità nelle chat di progetto

- Da Impostazioni → Generale → Controllo remoto puoi collegare un telefono compatibile e seguire progetti e chat. Conferma il collegamento sul computer dopo aver verificato la richiesta. I messaggi inviati dal telefono possono usare strumenti e generare costi.
- Puoi scegliere un accesso di 30 minuti oppure ricordare il telefono sulla rete privata. Dal desktop vedi i telefoni connessi e puoi revocare ogni associazione. Solo i dispositivi ricordati possono riconnettersi automaticamente al profilo autorizzato.
- Con Companion puoi leggere le risposte mentre arrivano e aprire immagini, audio, video e documenti autorizzati nella chat. Per le funzioni native serve una versione compatibile di Companion per iPhone, distribuita separatamente.
- Quando avvii una chat dalla panoramica di un progetto, Talia rispetta la scelta di lavorare nella cartella corrente fin dal primo messaggio. Gli agenti conservano le rettifiche quando si passano un incarico.
- Durante gli aggiornamenti della chat il modello selezionato resta leggibile. I gruppi di operazioni chiusi rimangono compatti anche quando contengono molte attività.


## 0.26.2 — Candidata non distribuita

La verifica prima della firma macOS si è fermata sulle risorse generate di Companion. Le novità sono incluse nella versione 0.26.3.

## 0.26.1 — Candidata non distribuita

La verifica delle chat nel pacchetto si è fermata sul catalogo del provider di prova. Le novità sono incluse nella versione 0.26.3.

## 0.26.0 — Candidata non distribuita

La verifica automatica si è fermata prima della creazione dei pacchetti. Le novità sono incluse nella versione 0.26.3.

## 0.25.10 — Task più reattivi, profili Antigravity e aggiornamenti Mac

- Nelle bacheche globali e di progetto, Talia aggiorna gli indicatori dei soli task interessati quando cambia lo stato di una chat. Quando premi Avvia, vedi subito che la richiesta è in corso.
- Puoi distinguere gli account Antigravity personali da quelli Enterprise e vedere il progetto Google Cloud associato anche nella scelta del modello. Puoi impostare la priorità degli account prima di scegliere un modello.
- Nelle impostazioni di Antigravity puoi verificare la versione in uso e cambiare tra CLI Google e ACP senza riavviare Talia. Se la CLI non è disponibile, puoi passare ad ACP 1.4.5.
- Se scade l’accesso ad Antigravity, puoi rinnovarlo dalla chat con il profilo che stavi usando. Se Google rifiuta un modello nella tua regione, Talia lo segnala anche nel catalogo.
- Nelle conversazioni lunghe, Talia usa lo spazio occupato segnalato da Antigravity per decidere quando compattare la cronologia. Per le trascrizioni invia meno istruzioni iniziali.
- Su Mac Apple Silicon puoi installare i prossimi aggiornamenti compatibili dal banner con Aggiorna e riavvia.

Se usi la versione stabile 0.25.4 su Mac, per passare alla 0.25.10 apri il DMG e copia Talia in Applicazioni. Per gli aggiornamenti successivi avvia la copia installata e assicurati di avere i permessi di scrittura.

Google può chiedere un nuovo accesso quando cambi modalità. Sulla rete aziendale il download dipende dai domini consentiti.

## 0.25.9-N — Antigravity dal Talia Store

- Al primo collegamento, Talia legge dal Talia Store le informazioni per installare Antigravity 1.5.32 sulla tua piattaforma. Scarica il programma direttamente da Google e verifica sia il manifesto sia il pacchetto.
- Se hai già una versione compatibile, puoi continuare a usarla senza scaricarla di nuovo. Se la rete blocca lo Store o la CLI, Talia prova il pacchetto Google ACP 1.4.5. Se un controllo di integrità fallisce, l’installazione si ferma.

Per una nuova installazione della CLI la rete deve consentire raw.githubusercontent.com e storage.googleapis.com. Sulla rete aziendale restano da verificare accesso e chat.

## 0.25.9 — Base di sviluppo della Nightly

Questa base è riservata alla versione di anteprima 0.25.9-N. Le novità sono nelle note della Nightly.

## 0.25.8-N — Antigravity sulle reti aziendali e aggiornamenti Mac

- Se hai già il runtime ACP 1.4.5 e manca la nuova CLI di Antigravity, Talia usa subito la versione installata. Se mancano entrambe e la rete blocca il download della CLI, Talia prova lo ZIP ufficiale di Google attraverso le stesse impostazioni di rete e ne verifica l’integrità.
- Puoi scegliere la priorità degli account Antigravity anche prima di assegnare il primo modello. Se il modello confermato da Google non corrisponde a quello scelto, Talia blocca le azioni incerte e ricostruisce la cronologia al turno successivo.
- Su Mac puoi installare un aggiornamento scaricato e riavviare Talia dal banner senza aprire manualmente il DMG.

Google può chiedere di confermare l’accesso aziendale. Il ripiego richiede che la rete consenta lo ZIP e che il computer possa eseguire il runtime. Resta da verificare il flusso Enterprise sulla rete aziendale.

## 0.25.8 — Base di sviluppo della Nightly

Questa base è riservata alla versione di anteprima 0.25.8-N. Le novità sono nelle note della Nightly.

## 0.25.7-N — Antigravity sulle reti aziendali e aggiornamenti Mac

- Se hai già il runtime ACP 1.4.5 e manca la nuova CLI di Antigravity, Talia usa subito la versione installata. Se mancano entrambe e la rete blocca il download della CLI, Talia prova lo ZIP ufficiale di Google attraverso le stesse impostazioni di rete e ne verifica l’integrità.
- Puoi scegliere la priorità degli account Antigravity anche prima di assegnare il primo modello. Se il modello confermato da Google non corrisponde a quello scelto, Talia blocca le azioni incerte e ricostruisce la cronologia al turno successivo.
- Su Mac puoi installare un aggiornamento scaricato e riavviare Talia dal banner senza aprire manualmente il DMG.

Google può chiedere di confermare l’accesso aziendale. Il ripiego richiede che la rete consenta lo ZIP e che il computer possa eseguire il runtime. Resta da verificare il flusso Enterprise sulla rete aziendale.

## 0.25.7 — Base di sviluppo della Nightly

Questa base è riservata alla versione di anteprima 0.25.7-N. Le novità sono nelle note della Nightly.

## 0.25.6-N — Nightly di Antigravity e ripresa della chat

- All’avvio Talia prepara in background i componenti ACP necessari per gli account Antigravity e Gemini CLI già configurati. Se il download fallisce, puoi riprovare mantenendo la configurazione.
- Se Google richiede di confermare l’accesso, scegli **Accedi di nuovo** nella chat e conferma lo stesso account aziendale. La conversazione resta aperta. Decidi tu quando riprovare il messaggio.
- Dopo l’uso degli strumenti, Antigravity riutilizza la sessione quando la cronologia è equivalente. I tentativi di recupero sono limitati per l’intero turno.

La verifica con un account Enterprise reale sulla rete aziendale con Zscaler resta aperta.

## 0.25.6 — Base di sviluppo della Nightly

Questa base è riservata alla versione di anteprima 0.25.6-N. Le novità di Antigravity sono nelle note della Nightly.

## 0.25.5-N — Nightly di Antigravity e diagnostica di rete

Questa anteprima serve a verificare Antigravity su reti aziendali. Resta da confermare il comportamento con Zscaler e un account Enterprise reale.

- Antigravity usa la CLI 1.5.32 per le sessioni ACP. Se usavi la 1.4.5, apri Impostazioni → Provider → Antigravity → Accedi di nuovo per installare il runtime e collegare il profilo. Per Enterprise verifica piano, progetto e regione durante l’accesso.
- Durante un lavoro con strumenti Talia attende la risposta finale prima di preparare la nuova sessione di riserva. Se Google segnala che un modello non è disponibile nella regione, la chat e il catalogo mostrano il motivo.
- In Impostazioni → Rete il test di stabilità esegue fino a 20 connessioni TLS e permette di copiare il rapporto. I log giornalieri distinguono le fasi delle richieste ACP. Esporta lo ZIP della chat prima di chiudere Talia per includere gli eventi tecnici recenti della conversazione.

## 0.25.5 — Base di sviluppo della Nightly

Questa base è riservata alla versione di anteprima 0.25.5-N. Le istruzioni per ricollegare Antigravity e usare la diagnostica sono nelle note della Nightly.

## 0.25.4 — Recupero delle chiamate Antigravity

- Ogni nuova chiamata dopo uno strumento dispone di nuovo dei tentativi di rete previsti. Gli errori temporanei di accesso e apertura hanno tentativi separati. Quando possibile Talia conserva il processo già avviato.
- Talia prepara di nuovo la sessione di riserva appena la chat libera il profilo, anche su reti lente. Il rilevamento dei modelli attende la fine delle richieste attive.
- Se l’apertura di una sessione si blocca, Talia la interrompe dopo 90 secondi. Il limite di inattività della risposta resta di 180 secondi. Se cambia la cronologia, il log indica la posizione e il ruolo del primo messaggio diverso senza registrarne il testo.

## 0.25.3 — Correzioni per Antigravity

- Talia aspetta che la chat abbia ricevuto la risposta prima di preparare una nuova sessione di riserva. Se la risposta tarda, sospende per un minuto le attività facoltative come la generazione del titolo.
- Dopo l’uso di uno strumento, Antigravity tiene conto dei tentativi di rete già effettuati nello stesso turno. Talia usa i conteggi dei token quando il provider li comunica per intero.
- I log distinguono i timeout segnalati da Antigravity dalle interruzioni per inattività locale. Il limite locale resta di 180 secondi. I timeout del servizio o della rete aziendale possono ancora verificarsi.

## 0.25.2 — Diagnostica della chat e continuità con Antigravity

- Dal menu della chat puoi scegliere **Esporta ZIP per debug…** per salvare sul computer la diagnostica della conversazione. Il testo dei messaggi è facoltativo. Allegati e log generali restano esclusi. Controlla il contenuto prima di condividerlo perché la mascheratura può lasciare dati privati.
- Antigravity riusa la sessione nei turni di testo compatibili, anche dal terzo messaggio. Evita così di riaprire la sessione e reinviare l’intera cronologia quando cambia solo il modo in cui Talia presenta lo scambio precedente.
- Se Antigravity impiega troppo tempo per autenticarsi o aprire una sessione, Talia dà priorità alla chat e può mantenere il titolo locale. Un errore generico dopo una lunga attesa durante l’accesso non viene più segnalato automaticamente come credenziale scaduta.

## 0.25.1 — Ripristino delle chat di progetto

- Corretto un errore della versione 0.25.0 che poteva bloccare Commander e gli agenti del gruppo prima di contattare il modello. Se il messaggio è rimasto in errore, dopo l’aggiornamento puoi usare Riprova nella stessa chat.

## 0.25.0 — Ricerca globale, profili e immagini in chat

- La ricerca globale mostra una riga per chat e dà priorità ai titoli e alle frasi trovate negli estratti. Puoi espandere i primi otto risultati e filtrare la scheda Chat per autore, progetto e data iniziale.
- La Home conserva i risultati se un aggiornamento fallisce. Abbiamo rivisto la navigazione da tastiera, il contrasto e le anteprime.
- In Impostazioni puoi creare, cambiare e cestinare i profili locali. Su Mac, ⌘Q chiede conferma prima di chiudere Talia.
- Digita `/` anche dopo aver iniziato una bozza per trovare comandi e skill. Puoi gestire gli hook per account, progetto e chat. Per ogni comando prevale la configurazione della chat.
- Talia adatta il contesto al profilo che risponde e chiede conferma quando passi a una finestra di contesto più piccola, se il limite è noto. Con Qwen puoi regolare il budget di ragionamento entro i limiti del modello.
- Puoi rinnovare l’accesso a Codex e Anthropic sul profilo esistente. La diagnostica distingue gli errori di connessione sicura dalle risposte HTTP dei provider.

- Talia compila il motore e riduce il codice distribuito. Prima della firma verifica che i sorgenti TypeScript dell’app e le mappe di debug siano assenti.
- Il banner degli aggiornamenti chiede conferma dopo il download. Sono supportati anche Windows Portable e Linux DEB.
- Puoi scambiare app, skill e agenti personali tramite ZIP. Gli hook delle skill personali sono isolati per turno.
- Richieste come `[img]` e `[genera immagine]` possono recuperare una chiamata mancante nello stesso turno. La chat verifica la ricevuta e il file prima di confermare la generazione.
- Continua mantiene il generatore selezionato. In caso di esito incerto la chat evita un secondo invio automatico.
- La generazione locale in chat conserva le immagini precedenti anche quando il modello riusa lo stesso nome.

## 0.24.0 — Permessi dei connettori e navigazione nei progetti

- Con Bitbucket, Confluence e Jira puoi scegliere tra Cloud e Data Center. Cerca i repository, gli spazi o i progetti a cui dare accesso e abilita la scrittura solo dove serve. Le opzioni disponibili dipendono dal pacchetto installato.
- Gli aggiornamenti compatibili dei connettori HTTP ufficiali conservano gli account collegati, i permessi e le revoche. Se cambia il contratto di accesso, controlla di nuovo la configurazione.
- Puoi creare, esaminare ed esportare connettori HTTP con il nuovo SDK e controllare il contenuto dei pacchetti ZIP prima di installarli.
- Ritrovi le schede del progetto nella barra laterale. Tornando dalla chat, la dashboard ricorda la scheda aperta. Il pulsante + apre una nuova chat anche dopo un aggiornamento della barra.

## 0.23.1 — Task, Store e contesto Antigravity

- Passa dalla bacheca all’elenco dei task. Il filtro «Solo automatici» mostra i task che l’IA può avviare e quelli già lavorati, anche con l’automazione spenta. Scegli «Tutti» oppure «Solo assegnati ad agenti o team» e regola i limiti giornalieri e simultanei per progetto e account.
- Le automazioni hanno una scheda dedicata nel progetto. In Cartelle e Git, Worktree e Rami hanno schede separate e le cartelle sfruttano lo spazio disponibile.
- Su un profilo nuovo, l’installazione di un team prosegue anche se lo Store ricontrolla lo stesso catalogo. Una conferma segnala il successo e puoi aprire il team. Le righe dello Store mostrano stato e azione principale, con i dettagli nel menu.
- Antigravity comunica a Talia la finestra di contesto del modello. Se il dato manca, Talia riusa l’ultima misura per lo stesso modello e profilo. Senza misure il catalogo lascia il valore sconosciuto.
- Il browser integrato libera prima le pagine inattive. Per aprirlo usa il globo nella chat. Il collegamento nella barra laterale è stato rimosso.
- Se cambi account mentre confermi l’eliminazione di un task, Talia annulla l’operazione.

## 0.23.0 — Percorsi riutilizzabili nel browser

- Registra una navigazione anche tra domini diversi, aggiungi note e ripetila con Play. Puoi cambiare i valori a ogni esecuzione o mantenere un testo fisso. I dettagli e la bozza Playwright sono disponibili quando servono.
- Talia può registrare le proprie azioni, salvare il percorso su richiesta e consultare le note per ripetere operazioni senza rileggere ogni pagina. Il registratore evita le classi CSS variabili e non salva le password.
- Apri il browser dalla testata o dalla barra laterale, salva i preferiti e scegli tra finestra separata, chat a fianco o sotto la pagina con divisore regolabile. Le selezioni della pagina diventano annotazioni modificabili in chat.
- La diagnostica è spenta all’avvio. Aprendo i DevTools o avviandola dalla chat puoi consultare errori e richieste di rete filtrate. Ferma cancella la raccolta locale.
- Migliorata la gestione del focus e corretta la navigazione iniziale che poteva lasciare Teams web su una pagina bianca. L’accesso aziendale dipende dalle regole dell’organizzazione.

## 0.22.3 — Recupero di Controllo completo su macOS

- Se una revoca è rimasta pendente, premi **Interrompi e revoca** dopo l’aggiornamento. Se il banner resta, riavvia l’intero Mac e premi di nuovo il pulsante. Talia verifica il cambio di avvio del sistema e chiude la revoca. Per riabilitare Controllo completo occorre un nuovo consenso.

## 0.22.2 — Generatori immagini, progetti e chat

- La panoramica progetto dispone le schede in colonne adattive. Le tabelle mostrano stato, provenienza e filtri.
- Le nuove chat ereditano il team di progetto. Talia scarta le conversazioni lasciate vuote e assegna un titolo breve dopo il primo messaggio.
- Le richieste di autorizzazione mostrano comando, motivo e durata. I connettori MCP possono ricevere file locali autorizzati.
- Per i modelli OpenRouter compatibili puoi attivare il ragionamento e impostarne il budget. Il selettore conserva il livello scelto con Antigravity e Gemini CLI.

### Generatori immagini condivisi

- **Generatori personalizzati** — Endpoint compatibili OpenAI Images o Gemini generateContent, discovery dei modelli e ID manuale, chiave dedicata o connessione chat compatibile, anche senza autenticazione per server locali. Modifica e riapertura preservano endpoint e modello; la rotazione della chiave chat viene recepita senza duplicarla.
- **Trasporto e capacità espliciti** — HTTPS o HTTP loopback; binding credenziali a origine e protocollo, redirect rifiutati e capacità dei modelli scoperti dichiarate non verificate. Gemini custom accetta ID fuori catalogo: le dimensioni vengono tradotte nel rapporto supportato dal protocollo, senza inventare tier di risoluzione. Costi e compatibilità dipendono dal server scelto.
- **Verifiche custom** — 27 test backend, 16 renderer e 3 percorsi E2E Electron con provider fittizi (OpenAI, Gemini con ID arbitrario, riuso/rotazione chiave chat); typecheck main/core-agent/E2E e regressioni size native superati. Nessun provider reale collaudato; fallimenti baseline estranei documentati separatamente nella guida tecnica.

### Novità

- **Più generatori con una sola connessione** — In Provider → Immagini puoi
  definire più generatori (combinazioni provider/modello) riusando la chiave
  già collegata alla chat (riferimento stabile, nessuna chiave duplicata) o
  con una chiave dedicata. Ogni agente autorizzato può usarli senza
  configurazione per-agente.
- **Scelta esplicita per richiesta** — Il tool `generate_image` accetta il
  campo `generator` (id o etichetta); la scelta esplicita prevale sul
  predefinito e, se il generatore non è disponibile, l'errore elenca i validi
  senza chiamare altri provider/modelli (nessun fallback silenzioso).
- **Attribuzione persistente e «Prova con altro modello»** — Ogni immagine ha
  una ricevuta con prompt effettivo, generatore, provider/modello richiesto e
  (per le varianti) l'immagine genitore; sotto l'anteprima compaiono badge di
  provenienza e l'azione per riprodurre lo stesso prompt su un altro
  generatore, mantenendo entrambe le versioni in chat.
- **Catalogo OpenRouter** — Snapshot verificato su
  `GET /api/v1/images/models` (13/12/2026): ID ufficiali e limiti per-modello
  (riferimenti, risoluzione, aspect ratio).
- **Connessione vincola il provider** — Nel form «Aggiungi generatore», se
  selezioni una connessione OpenRouter il picker provider resta OpenRouter
  (non puoi scegliere Google e poi ottenere un errore): il trasporto non cambia
  implicitamente solo perché un modello ha un autore diverso (Google/Qwen/…). Il
  picker modello elenca i modelli immagini OpenRouter del catalogo condiviso;
  con chiave dedicata restano disponibili tutti i provider.
- **Label provider senza nome modello** — Il picker provider del form
  «Aggiungi generatore» mostra la label canonica del trasporto (`OpenRouter`),
  separata dal modello: le voci appiattite del catalogo espongono
  `providerLabel` (label base) distinta da `label` (provider · modello), quindi
  il trigger non mostrerà più `OpenRouter · Nano Banana 2 Lite (OpenRouter)`
  (QA D3, dallo screenshot dell'utente).
- **Modifica ed Elimina dei generatori** — Ogni generatore condiviso ha
  «Modifica» (riapre il form precompilato con etichetta, connessione, provider
  e modello; cambio provider ri-validato contro la credenziale, salvataggio
  persistente senza duplicati; annullamento senza modifiche) ed «Elimina»
  (conferma UI; rimuove solo il generatore, non la connessione/credenziale
  condivisa né le immagini già prodotte). Elenco e selezioni si aggiornano
  senza fallback silenzioso.

### Verifiche e limiti

- Test sintetici con transport HTTP mock (`image_generator_shared.test.ts`,
  `image_variant_run.test.ts`, `image_variant_path_scope.test.ts`,
  `image_gen_path_scope.test.ts`); nessuna chiave reale, chiamata fatturabile o
  collaudo Electron/E2E eseguito in questo cambiamento. Il catalogo OpenRouter
  è uno snapshot, non un refresh a runtime.
- **Modifica/Elimina (D4)** — Il collaudo Electron `shared_image_generator_e2e_runtime.spec.ts`
  copre: form di modifica precompilato, annullamento di modifica ed
  eliminazione (nessuna scrittura), eliminazione con conferma UI che rimuove
  solo il generatore, persistenza dopo reload (solo il generatore modificato
  resta) e generazione ancora usabile dal generatore modificato.
- **Path-scope degli host-run (QA D1)** — `imageGenerator.variant` e
  `imageGenerator.receipt` ora rifiutano path fuori dalla sandbox della chat
  (workspace del progetto risolto da cid ∪ directory della conversazione ∪
  project files ∪ file prodotti registrati) con errore esplicito, **zero
  chiamate al provider e zero scritture**; la ricevuta di un path estraneo o di
  un'altra chat non viene servita. I riferimenti registrati nella ricevuta e
  l'output della variante passano lo stesso controllo (inclusi symlink che
  risolvono fuori scope via `path-sandbox.isPathAllowed`).
- **Selettore variante su dialogo reale (QA D2)** — «Prova con altro modello»
  non usa più `window.prompt` (non supportato in Electron): il generatore si
  sceglie da un dialogo DOM (`uiChoice` di `dialogs.js`), con annullamento che
  non avvia alcuna generazione e errori mostrati via `uiAlert`. Il collaudo
  Electron interagisce col dialogo reale e verifica persistenza attribuita dopo
  reload.
## 0.22.1 — Workflow di progetto e automazioni

Il candidato 0.22.0 si è fermato prima della pubblicazione. Questa versione allinea il manifest delle risorse al manuale incorporato.

### Novità

- **Automazioni ogni pochi minuti** — In Frequenza puoi scegliere «Ogni x minuti» e inserire un intero da 1 in su. «Ogni x ore» resta disponibile. Per gli intervalli sotto l’ora il timer attende direttamente la prossima scadenza.
- **Workflow Git del progetto** — Le domande si svolgono nel progetto. Per modificare il codice la chat può creare una copia dal ramo corrente. Il menu del worktree permette di verificare i file, integrare nel ramo registrato o affidare il merge a Commander.

- **Chat** — La conversazione riprende il contesto dopo un modulo e conserva gli obiettivi durante la ripresa del lavoro.
- **File del worktree** — La revisione distingue file da salvare e temporanei e permette di preparare singoli file prima del commit.

## 0.21.0 — Ambiente di lavoro e risorse integrate

### Novità e correzioni

- **Ambiente di lavoro** — La richiesta dell'agente usa una sola domanda; può creare un worktree anche da un checkout non pulito oppure collegare un worktree esistente. I fallimenti di creazione non devono riaprire la stessa card in un ciclo.
- **Stato Git** — Il trascritto segnala creazione e integrazione del worktree; il popover riporta destinazione e date. Il pannello limita le letture Git e il conteggio dell'header considera i lavori collegati alla chat.
- **Risorse integrate** — Lo Store riconcilia automaticamente le copie builtin con la sorgente packaged; restano le azioni esplicite di gestione per i casi non riconciliabili.
- **Browser e diagnostica** — Ridisegno della WebContentsView quando un overlay la rende nuovamente visibile e diagnosi delle richieste lente allo storico chat.

### Sorgente, verifiche e limiti

- Candidata Stabile derivata integralmente da `000fa9b2` del ramo alfa locale, con integrazione della cronologia main. I commit della sorgente sono conservati per ancestry, non ricostruiti da una copia parziale dei file.
- La versione 0.21.0 è superiore alla precedente Alfa 0.18.1-alfa.50.1 e alla Stabile 0.20.0. Il percorso di rilascio usa il tag stabile `v0.21.0` su un commit integrato in main.
- Il controllo TypeScript main/core e la CI della preparazione sono superati; review, packaging e verifica degli artifact sono gate distinti. Nessun collaudo multipiattaforma o pubblicazione è attestato da queste note.
- La distribuzione prevista usa identità e feed Stabile; non avvia la pipeline Alfa e non migra i profili delle installazioni Alfa esistenti.

## 0.20.0 — Installer Windows e chat con contesto adattivo

### Novità

- **Installer Windows** — L’installer NSIS (`*-setup.exe`) permette di scegliere la cartella di installazione e aggiunge le scorciatoie al desktop e al menu Start. Le installazioni NSIS possono ricevere gli aggiornamenti di Talia dal canale Stabile. Il pacchetto portatile resta disponibile per l’uso e l’aggiornamento manuale.
- **Contesto adattivo** — Il Commander conserva il dialogo quando gli scambi recenti entrano nel budget del modello. La memoria usa riferimenti verificabili alla cronologia. Al cambio di modello Talia adatta lo spazio per il dialogo e segnala quando una finestra ridotta limita la cronologia.
- **Chat e progetti** — Le chat di progetto si aprono senza richieste ridondanti. Puoi annotare le risposte, cercare subito i partecipanti e includere un agente citandolo esplicitamente con `@`.
- **Store** — Puoi filtrare agenti e skill per categorie e sottocategorie dell’indice firmato. Le categorie vuote vengono nascoste.
- **Profili e modelli** — Talia recupera i profili cifrati con il formato precedente alla rinomina. Se il modello di un agente non supporta il ragionamento «Basso», la chat spiega come cambiare livello o modello.
- **Cartelle e Git** — La chat rende più chiaro il consenso per accedere a una cartella o usare Git. Nei livelli di fiducia con lettura aperta su macOS e Linux, la shell blocca comunque le directory sensibili previste dalla policy. Le scritture seguono le radici autorizzate.

### Verifiche e limiti

- Le prove del contesto e della riapertura di un profilo storico nell’app hanno usato macOS ed endpoint locali. I tempi delle risposte dei singoli provider dipendono dal modello e dal carico.
- La shell Windows usa una copia confinata del workspace e ha limiti diversi dalla shell su macOS e Linux.

## 0.19.0 — Aggiornamenti Nightly più chiari

### Novità

- **Notifiche Nightly facoltative** — In Impostazioni → Generali puoi includere gli avvisi per le versioni Nightly. L'opzione è disattivata per impostazione predefinita e si applica al riavvio; controllare gli aggiornamenti non avvia il download.
- **Versioni distinte** — Le nuove Nightly usano un numero diverso dalle Stabili e terminano con `-N`, per esempio `0.19.1-N`. La versione visibile e gli avvisi indicano chiaramente Nightly. I nuovi pacchetti mantengono il nome e l'identità di Talia.
- **Ritorno alla Stabile** — Se disattivi le Nightly mentre ne usi una più recente, Talia non torna automaticamente indietro: attende una Stabile uguale o successiva. Le installazioni Alfa già presenti restano separate e i loro dati non vengono uniti automaticamente.

### Verifiche e limiti

- I test automatici verificano filtri, preferenze, testi e pipeline; il passaggio completo attraverso una Nightly pubblicata e le installazioni reali sui sistemi supportati richiedono ancora un collaudo.

## 0.18.1 — Profili, copie personali e permessi più precisi

Queste note descrivono le principali modifiche dalla versione stabile precedente, comprese le funzionalità sperimentate nel canale Alfa.

### Novità

- **Canale di aggiornamento** — In Impostazioni → Generali puoi scegliere Stabile o Anteprima; la scelta si applica al riavvio. Stabile non mostra le beta e il passaggio da Anteprima a Stabile attende una versione uguale o successiva.

- **Profili locali** — Dal menu dell’app puoi creare o scegliere un profilo e riavviare Talia con i relativi dati e sessioni del browser. Le installazioni Alfa già esistenti conservano i propri profili separati.
- **Copie personali dallo Store** — Puoi adattare skill e agenti idonei senza cambiare l'originale. Per un agente puoi scegliere se copiare anche la memoria. Anche i flussi di modifica delle app Store e del manuale in Biblioteca possono proporre una copia. Le copie hanno un'identità distinta e non ricevono gli aggiornamenti dell'originale. Per alcune skill precedenti sono disponibili archivi di sicurezza che non diventano skill attivabili.
- **Skill del progetto** — Gli agenti trovano le skill versionate nel workspace principale del progetto, per esempio in `.talia/skills/<nome>/SKILL.md`. Le modifiche sono visibili dal turno successivo.
- **Cartelle e comandi** — In tutti e tre i livelli di Fiducia l'accesso resta entro le cartelle autorizzate. La richiesta appare in Talia con percorso, motivo, livello e ambito. Puoi concedere accesso in sola lettura o in lettura e scrittura per chat, progetto o tutte le chat, e gestirlo dalla barra laterale. Le cartelle trascinate in chat partono in sola lettura. Una lettura fuori ambito può richiedere il consenso per un singolo file. I comandi della shell usano il confinamento della piattaforma, con protezioni aggiuntive per i percorsi riservati su macOS. I file generati nelle chat di progetto restano nella cartella del progetto.
- **Worktree Git** — La tendina della chat mostra il checkout associato. Dalla scheda Git puoi confrontare worktree e rami, aprire la finestra di associazione e selezionare insieme i worktree idonei alla pulizia. Il flusso di lavoro guidato consente di aprire un worktree per una modifica e scegliere come chiuderlo. Prima di rimuovere un worktree, Talia ricontrolla le associazioni e la presenza di file ignorati come `.env`.
- **Partecipanti e Team** — Il pannello Partecipanti distingue la configurazione della chat dal preset condiviso. Puoi salvare la configurazione come nuovo team o scegliere esplicitamente di aggiornare un preset esistente. Le revisioni rilevano i conflitti con modifiche più recenti.
- **Moduli e input** — Le richieste strutturate di chat e agenti supportano slider numerici a valore singolo o a intervallo e campi nativi per data, ora, email e URL. Il valore iniziale dello slider non vale come risposta.
- **Bitbucket** — Puoi cercare i repository dell'istanza configurata e scegliere su quali consentire la scrittura, mantenendo la lettura sui repository selezionati. Le vecchie autorizzazioni di scrittura Bitbucket vanno confermate di nuovo. I permessi Jira e Confluence esistenti non vengono cambiati.
- **Connettori Orkas dismessi** — Le connessioni storiche restano consultabili in sola lettura e non vengono revocate sul servizio remoto. Per nuove connessioni restano disponibili Talia Store, le integrazioni dirette Figma e Atlassian e i connettori MCP personalizzati.

### Correzioni

- **Aggiornamenti e recupero dello Store** — Talia controlla periodicamente gli aggiornamenti ufficiali e applica quelli idonei. Se rileva contenuti modificati o non verificabili, evita di sostituirli automaticamente. Gli errori di recupero sono isolati per risorsa e, per le skill precedenti idonee, puoi ritentare dalla scheda Store. Nuove dipendenze o nuovi connettori restano da esaminare.
- **App salvate** — L'agente che crea un'app può salvarla in App e aggiornarla senza duplicarla. Le attività di modifica sono legate a una revisione per evitare di sovrascrivere cambiamenti più recenti. Salvare non equivale a pubblicare.
- **Immagini nei modelli** — Il selettore e la chat usano le stesse indicazioni sul supporto agli allegati immagine, anche per i profili personalizzati. La consultazione offline dei modelli Codex non avvia una ricerca di rete.
- **Browser interno** — Il menu apre gli strumenti di sviluppo della sola scheda attiva. In caso di errore di certificato, Talia mostra il problema e può chiedere una conferma esplicita. Se confermi, la scheda usa una sessione isolata senza i cookie e gli accessi già salvati. La deroga scade dopo al massimo cinque minuti e vale solo per l'origine e il certificato confermati. Le altre origini sono bloccate nella sessione isolata.
- **Chat e interfaccia** — Dopo un blocco operativo gli agenti possono presentare una scelta strutturata quando serve una decisione. Il selettore Team resta stabile quando riceve eventi duplicati. Nella barra laterale stretta il contrassegno Alfa e il contatore delle attività lasciano visibile «Nuova attività». La finestra delle note di rilascio mostra la formattazione Markdown.
- **Installazione su Windows e Linux** — Corretta la sincronizzazione dei file temporanei durante l'installazione di risorse Store su Windows. Su Linux il pacchetto Debian Alfa mantiene la dipendenza da Bubblewrap e conserva un'unica copia del modulo SQLite richiesto da Electron.

### Verifiche e limiti

- I test automatici coprono permessi, shell e flussi Store. Su macOS sono stati provati anche il cambio profilo e il recupero Store con profili sintetici. Nessun profilo reale è stato migrato e alcune installazioni precedenti possono richiedere una scelta manuale.
- **Windows** — La shell confinata lavora su una copia privata del progetto e richiede un volume NTFS con supporto alle transazioni per riportare le modifiche approvate nel progetto originale. La copia è soggetta a limiti di dimensione. Le sessioni della shell sganciate dalla chat e la rimozione di directory preesistenti restano fuori supporto. Restano da collaudare il pacchetto Windows su NTFS e il caso reale di installazione dallo Store.
- **Linux** — Il pacchetto Debian amd64 è stato costruito, installato e rimosso in emulazione. Restano da verificare l'avvio grafico e il confinamento su un desktop Linux nativo. Il DEB di Alfa è distinto dal canale stabile.
- Bitbucket è stato provato con risposte simulate, non su istanze Cloud o Data Center reali. Il supporto immagini non è stato collaudato con provider live.

## 0.18.0 — Discovery e permessi per-repository Bitbucket

### Novità
- **Connection per-repository** — i connettori Bitbucket Cloud e Data Center possono ora elencare le risorse tramite discovery (`owner/repository` su Cloud; `project` e `project/repository` su Data Center), aggiungerle con il pulsante **+** e assegnare per ciascuna **Lettura** o **Lettura e scrittura**.
- **Enforcement per-repo** — le scritture su una risorsa senza permesso vengono rifiutate (`connector_operation_not_allowed`); il default è sola lettura e gli aggiornamenti legacy vengono migrati a sola lettura, senza elevazione implicita.
- **Primo setup token → discovery** — il token appena digitato viene usato subito per la discovery (bozza cifrata protetta), senza richiedere un binding preliminare.

### Correzioni
- **Discovery sicura** — solo GET HTTPS stesso origin, redirect disabilitati, pagine limitate, `pageSize`/`pagelen`/`limit` applicati, allowlist fail-closed e nessuna elevazione oltre il token.

### Note
- Il collaudo end-to-end su rete Bitbucket reale resta a carico dell'utente; i test automatici usano forme mock.
- La release host abilita la UX di discovery; gli host precedenti mantengono il fallback fail-closed (sola lettura).

## 0.17.2 — Installazione Store su Windows

### Correzioni
- **Store su Windows** — corretto un secondo punto di sincronizzazione del registro installazioni che poteva causare EPERM durante l'installazione di agenti e skill. La pipeline verifica installazioni reali su un runner Windows.

### Note
- La soluzione al caso segnalato richiede ancora una prova sul PC interessato.

## 0.17.1 — Store, app e browser

### Novità
- Gli agenti possono salvare e aggiornare le proprie app attraverso il flusso di revisione esistente.
- Dopo un blocco di esecuzione, le scelte possono essere richieste tramite modulo.

### Correzioni
- **Store su Windows** — corretta la sincronizzazione dei file temporanei durante l'installazione di agenti e skill; la soluzione al caso EPERM segnalato richiede ancora una prova sul PC interessato.
- **Browser interno** — il consenso esplicito per certificati non validi indica l'errore rilevato e resta legato alla sessione e all'impronta del certificato.

### Note
- Il salvataggio delle app nella sezione App richiede ancora una verifica completa attraverso l'interfaccia.
- L'installazione Store su Windows richiede una prova reale sulla versione distribuita.

## 0.17.0 — Lavoro su Git, cartelle consapevoli e canale Alfa

### Novità
- **Worktree Git** — nuova scheda Git del pannello chat con aree Worktree e Rami, dashboard di divergenza e diff fra worktree e rami, creazione di un worktree su richiesta e associazione di un checkout Git alla chat come cartella di lavoro.
- **Cartelle autorizzate** — concedi a una cartella l'accesso in sola lettura o in lettura e scrittura, per un progetto, per una chat o per tutte le chat.
- **Consenso nell'app** — la richiesta di accesso a una cartella arriva in una finestra interna di Talia con percorso, motivo, livello e ambito, al posto del dialogo di sistema.
- **Cartelle nella barra laterale** — pannello «Cartelle» unificato con i soli tre ambiti, senza voci duplicate.
- **Percorsi di progetto** — i file delle chat di progetto restano nella cartella del progetto, non in quella personale.
- **Provider e Pensiero** — Gemini con login Google o abbonamento Antigravity, classificazione del ragionamento su OpenRouter e capacità Pensiero allineata sui modelli con cataloghi aggiornati.
- **Partecipanti e Team** — salva il team o salva con nome, editor dedicato e preset versionati.
- **Comando evoluto (opzionale)** — prompt progressivo del Commander con budget di round, condensazione della cronologia e stime di contesto per turno.
- **Moduli e input** — slider singolo o a intervallo e input nativi condivisi tra chat e agenti.
- **Canale Alfa** — prerelease private, profilo macOS dedicato, pacchetto Debian e avvio con marchio Talia-Alfa.
- **Scorciatoie da menu** — assegna `#`, `@` e `/` e ripristini i valori iniziali dalle Impostazioni.

### Correzioni
- **Chat di gruppo** — un agente può entrare in una chat occupata e il messaggio si accoda, senza perdere l'invio.
- **Interfaccia** — la barra laterale non scorre né lampeggia al cambio di modello o alla rimozione di un agente.
- **Store e connettori** — i pacchetti incompatibili col tuo Talia sono bloccati con invito ad aggiornare l'app; nei moduli dei connettori compaiono caselle, campi a scelta multipla e URL precompilati.
- **Focus** — riquadri come il task browser o il catalogo modelli non sottraggono più la tastiera alla chat.

### Note
- Versione candidata Alfa: distribuita come prerelease privata e soggetta a verifica su macOS, Windows e Linux prima di considerarla stabile.
- Il selettore worktree nel frontend non è ancora verificato a schermo; verifica runtime di inventario, deduplicazione e chat associate da completare.

## 0.16.3 — Un rilascio per macOS, Windows e Linux

- Windows x64 usa un installer NSIS con installazione guidata e scelta della cartella.
- La stessa versione comprende il DMG per Mac Apple Silicon e i pacchetti AppImage e Debian amd64 per Linux.

## 0.16.2 — Installer Debian per Linux

- Il pacchetto .deb per Debian e Ubuntu amd64 affianca l’AppImage. Offre l’installazione tramite il gestore dei pacchetti senza richiedere FUSE.

## 0.16.1 — Distribuzione AppImage per Linux x64

- Il pacchetto Linux include il launcher per avviare l’AppImage anche sui sistemi senza FUSE 2. La verifica controlla l’integrità del launcher insieme a quella dell’AppImage.

## 0.16.0 — Tasks, archivio delle chat e materiali di progetto

- **Ricerca condivisa in Tasks.** Progetti e ricerca si applicano a entrambe le schede. La vista automatica permette di scegliere tutte le attività non umane oppure soltanto quelle assegnate ad agenti e team.
- **Archivio sempre accessibile.** Puoi aprire le chat archiviate prima di «Mostra altro», anche nelle liste di progetto.
- **Cestino delle chat.** La cancellazione multipla mostra l’avanzamento fino alla conclusione e il riallineamento dei materiali consulta direttamente lo stato delle chat.

- Chat collegate a task: sposta le chat nel Cestino senza cancellare i task, oppure scegli di eliminare definitivamente anche i task indicati, con una conferma separata. I collegamenti dai task e dai thread tornano utilizzabili dopo il ripristino della chat.

- File di lavoro e mockup nelle cartelle `.talia`. Le chat di progetto con
  cartella assegnata usano la sua sottocartella `.talia`, mentre le chat senza
  progetto usano `~/.talia`. Letture, preview, revisioni e cestino riconoscono
  la nuova sede e recuperano gli artefatti precedenti conservandone l'identità.

- Pacchetti ZIP portabili di agenti e team: esportazione e importazione di agenti e team in un unico archivio ZIP, con verifica del contenuto all'importazione. Verificato con 53 test di feature; documentazione in `desktop/docs/portable-packages-zip.md`. Verifica live nella beta ancora da eseguire.

- Chat lunghe, in verifica locale. Memoria automatica a gruppi con scambi recenti
  in chiaro, recupero mirato dei dettagli tramite la ricerca esistente e log delle
  dimensioni del contesto. La memoria salvata sopravvive alla riapertura delle
  chat lunghe. Prove con provider sintetico, qualità e consumi reali da misurare.

- Aggiornamenti: piccolo avviso non modale ancorato al numero versione al primo rilevamento nella sessione, senza spostare il focus. Chiusura e rinvio mantengono il badge; clic sulla versione per riaprire. Download e riavvio restano espliciti.

- Antigravity: i tool interni del runtime (comandi, lettura e modifica file,
  ricerca web e altri) sono ora disattivati alla creazione della sessione con
  `enabledTools: []`. Il modello può agire solo con i tool di Talia, quindi i
  turni lunghi non si interrompono più con `ANTIGRAVITY_NATIVE_TOOL_REJECTED`
  quando sceglieva uno strumento proprio. Controllo fail-closed invariato.
  Verifica live nella beta ancora da eseguire.
- Antigravity: preriscaldamento del processo ACP. All'avvio, e dopo ogni chat
  che lo adotta, Talia prepara in background processo, login e una sessione
  vuota per il modello chat prioritario, senza alcun prompt. La prima chat
  nuova lo adotta senza rifare avvio, login e `session/new`. Prova live con
  account free: primo messaggio da circa 4 s di preparazione a 0 s, primo testo
  in circa 5 s. Riserva unica per profilo, durata 30 minuti; login scaduto
  scartato in silenzio. Dettagli in `desktop/docs/antigravity-provider-api.md`.

- Antigravity: le risposte host con a capo letterali o recinzioni markdown
  chiuse male vengono riparate senza perdita. Un envelope ancora invalido riceve
  una sola richiesta di correzione nella stessa sessione ACP, senza rispedire il
  prompt e senza duplicare il testo già mostrato; il veto al replay automatico
  resta per gli effetti incerti. Il log registra solo la categoria del difetto.
  Un `authenticate` -32603 senza marcatore, fuori dal login, diventa «accesso
  richiesto» senza tre tentativi di rete. L'avviso testuale «No capacity
  available for model …» non è più scambiato per JSON malformato: due nuovi
  tentativi brevi nella stessa sessione, poi errore temporaneo ripetibile. Anche
  uno strumento inesistente riceve la correzione. Prova live con account free:
  17 prompt, 2 risposte rotte (capacità esaurita e JSON con token spurio)
  riparate senza errori in chat. Enterprise non verificato. Dettagli in
  `desktop/docs/antigravity-provider-api.md`.

- Beta Git/SSH: in Piena fiducia la shell usa direttamente i file SSH esatti
  necessari a Git, incluse le identità locali se l'agente SSH è vuoto. Nelle
  altre modalità chiede un solo consenso per repository, remoto e risorse,
  riutilizzabile nella stessa attività. `git push` e le operazioni locali
  conservano i loro controlli distinti; una lettura diretta della chiave non
  eredita il consenso Git. Nessuna lettura generale di `.ssh`. Su macOS il `PATH`
  preferisce Homebrew Git ad Apple Git anche quando entrambi erano già
  elencati, preservando le voci custom dell'utente. Il gate copre anche
  `git -C repo ls-remote` da una chat con cartella diversa e i metadati dei
  worktree Git esterni alla cartella selezionata. Anche `gh` diretto riceve
  il solo file del portachiavi login necessario al token; nelle modalità con
  consenso la richiesta vale per il comando esatto. Git SSH e `gh api` reali
  sono passati nel profilo Seatbelt. Nell'app beta riavviata, Git `ls-remote`
  e `fetch` e `gh api user` sono riusciti dopo i consensi monouso. Dettagli in
  `doc/sandbox-autorizzazioni-filesystem.md`.

- Inner Browser: modale standard Talia per certificati personalizzati;
  casella di rischio e scelta umana **Procedi comunque** /
  **Annulla**. Errori di caricamento spiegati al posto della vista vuota.
  HTTPS senza certificato resta non apribile, senza downgrade automatico.
  Pin origine/porta/certificato, sessione isolata e limite di cinque minuti
  preservati. Candidato locale: prove e limiti in
  `desktop/docs/inner-browser-tls-warning-handoff.md`; nessuna nuova build.

- Privacy filesystem — rafforzamento post-QA (non distribuito): fail-closed
  se il confinamento letture non è disponibile (sandbox-exec assente o
  piattaforma senza sandbox equivalente: il comando viene rifiutato, mai
  eseguito non confinato); allowlist ristretta (niente `subpath /private`
  per metadata, `/Library` non più leggibile come dati, PATH preso solo
  dall'env della sandbox); motivo concreto obbligatorio in ogni contesto
  (richieste segnaposto tipo "motivo non specificato" sono bloccate prima
  del popup); grant di cartella persistenti e visibili per progetto e chat
  (`folderGrants.list/request/revoke`), solo lettura, revoca con stop
  confermato dei processi sessione attivi. Dettagli e limiti:
  desktop/docs/filesystem-privacy-audit.md.

- Privacy filesystem: la sandbox shell su macOS ora confina anche le letture
  (deny-by-default con allowlist esplicita) oltre alle scritture: workspace,
  allegati, grant espliciti e percorsi runtime di sistema e app; symlink e
  traversal risolti dal kernel fuori dalle radici sono negati. Le richieste
  di accesso esterno richiedono consenso motivato; i riferimenti a percorsi
  in file del workspace non autorizzano l'accesso. Limiti: non applicato alle
  modalità globali all_files_* (autorizzazione esplicita utente), solo macOS
  con sandbox-exec. Dettagli: desktop/docs/filesystem-privacy-audit.md.
- Privacy filesystem: la policy predefinita include Music, Pictures e Movies
  fuori dal workspace esplicito. La verifica del materiale pubblico non legge
  file già bloccati da regole non esentabili; le librerie multimediali esterne
  non vengono sondate per preparare grant di cartella. Correzione locale,
  non distribuita; origine del popup Apple Music attribuito a Warp non provata.
  Evidenze e limiti: desktop/docs/filesystem-privacy-audit.md.
- Candidato locale: avatar flottanti degli agenti al lavoro sopra il composer,
  con salto discreto disattivabile tramite movimento ridotto e navigazione
  al balloon con click o tastiera. Supportati più attori e rimozione degli
  indicatori al termine dell’attività. Verificati 30 controlli Chromium su
  fixture, 48 regressioni e typecheck; QA indipendente Electron 7/7 e stress
  layout 3/3 superati con backend reale e trasporti locali controllati.
  Provider commerciali, Windows/Linux e packaging non verificati.
  [Dettagli](desktop/docs/active-agent-avatars.md).

- Correzione indicatore contesto subagente: il popover si apre ancorato al
  balloon dell'attore cliccato, non più al composer di Commander in basso. Le
  percentuali frazionarie non vengono più arrotondate a zero dall'host
  (es. 73/55.808 token ora mostra ~0,13% invece di 0%). Sotto l'1% il pannello
  mostra fino a due decimali; il riempimento resta proporzionale senza soglie
  artificiali, quindi percentuali sub-pixel (es. 0,24% su 14 px) restano
  visivamente impercettibili. Verificati con host/storage reali e provider
  sintetico: probe 1/1, Electron 8/8, typecheck desktop/E2E; QA indipendente
  con misure proporzionali su più livelli. Nessun provider live né confronto
  col mock originale.
## 0.15.2 — connettori Store che ricordano la configurazione, chat trascinabili e uscita protetta

- **Connettori Store riconosciuti dopo la configurazione**: un pacchetto dello Store configurato, come Confluence, non resta più «Da configurare», mostra «Gestisci» e compare nella tendina `@` insieme agli altri connettori.
- **Configurazione con memoria**: riaprendo un connettore i dati salvati sono già compilati e il token resta nascosto; salvando senza riscriverlo Talia riusa quello salvato, anche nei connettori MCP personalizzati e nei template.
- **Chat trascinabili nella barra laterale**: trascina una chat tra le fissate per fissarla in quella posizione, o sull'Archivio per archiviarla; con una selezione multipla si spostano tutte insieme.
- **Uscita protetta con agenti al lavoro**: se un agente sta lavorando Talia chiede conferma prima di chiudersi; Cmd-Q su macOS e Ctrl-Q su Windows e Linux vanno tenuti premuti un secondo e mezzo. Un puntino verde accanto al pulsante di invio segnala che l'agente è al lavoro.
- **Build Windows più rapida**: il pacchetto portable usa una compressione veloce; il file scaricato è un po' più grande.

La versione mostrata accanto al logo è `v0.15.2`. Il trascinamento delle chat funziona con il mouse e dentro la stessa lista; l'Archivio accetta chat solo se ne contiene già almeno una. I connettori non sono stati provati con un servizio Atlassian reale.

- Connettori (#179, #180): stato del pacchetto letto dal collegamento cifrato;
  strumenti `*_store_connector_*` nella tendina `@`; segreti mascherati
  riusati al salvataggio; E2E `talia_store_connector_e2e_user_flow`.
- Sidebar (#181): `conversations.placePins` e `pin_order`.
- Uscita (#182): `quit_guard`, scorciatoia prolungata e submenu nativo macOS.
- CI (#183): `ELECTRON_BUILDER_COMPRESSION_LEVEL=1` per il portable Windows.

## 0.15.1 — dallo Store alla configurazione in un passo

- **Dopo l'installazione si apre la configurazione**: installando un connettore o un agente dallo Store, Talia apre subito il suo modulo di configurazione o la sua card, invece di tornare all'elenco delle fonti.
- **Connettori installati sempre visibili**: i connettori dello Store non ancora configurati, come SolidCraft o i pacchetti Atlassian, compaiono nella pagina Connettori in «Installati dallo Store», con «Configura» e «Rimuovi».

La versione mostrata accanto al logo è `v0.15.1`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Store (#177): `ResourceStore.openInstalled` usato da «Apri» e dopo una
  nuova installazione; `store_connectors` in `connectors.catalog`; tutti i
  template passano dal modulo generico con `store_package`.
- Build (#175, #176): manifest dei contenuti incorporati rigenerato.
  Non provato nell'app avviata.

## 0.15.0 — Store unico per i connettori, Antigravity più stabile e chat in blocco

- **Connettori dallo Store senza aggiornare l'app**: un connettore MCP pubblicato nello Store dichiara i campi che servono (token, indirizzo, cartelle) e Talia mostra un modulo per compilarli. I segreti restano cifrati sul dispositivo e niente parte finché non premi «Connetti».
- **Connettori tutti eliminabili, primo avvio pulito**: un profilo nuovo non mostra più connettori predefiniti come DingTalk, Lark, WeCom o la suite Craft. Quelli che aggiungi dallo Store, o che hai già collegato, restano e si tolgono con «Rimuovi»; lo Store resta la fonte da cui riaggiungerli.
- **Confluence, Jira e Bitbucket dallo Store**: pacchetti firmati per Cloud e Data Center, limitati agli spazi, progetti o repository scelti, con conferma prima di ogni scrittura. Si aggiornano dallo Store e si può tornare alla versione precedente.
- **Antigravity regge i lavori lunghi**: Talia ricorda a Gemini il formato di risposta a ogni turno, non chiude più il processo per un backslash fuori posto (percorsi Windows, regex) e prova fino a due correzioni prima di fermarsi. Prima, nei processi lunghi, il lavoro si interrompeva con `ANTIGRAVITY_INVALID_HOST_RESPONSE`.
- **Chat in blocco nella barra laterale**: Maiusc+clic seleziona un intervallo, Cmd/Ctrl+clic aggiunge o toglie; con il tasto destro archivi o ripristini più chat insieme.
- **Barra laterale più comoda**: tasto destro su chat e progetti con lo stesso menu del «⋯», archivio delle chat, progetti fissati riordinabili trascinandoli sull'intera lista.
- **Partecipanti e team nella chat**: tendina dei partecipanti con i team come preset, aggiunta e rimozione senza chiudere la tendina; pannello del progetto rivisto.
- **Task avviati in blocco**: una casella per selezionare tutti i task visibili di una colonna e avviarli insieme.
- **Ricerca agenti dello Store più affidabile**: gli agenti rimossi non compaiono più nei risultati e la tendina @ del composer è più larga.

La versione mostrata accanto al logo è `v0.15.0`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Connettori template (#173): campi dichiarati dal pacchetto (env, header,
  flag), `connectors.add_from_store`, modulo generico, rimozione con
  `store_package`. Elenco iniziale vuoto e `connectors.remove_listing`.
  Non provati con un pacchetto template pubblicato.
- Pacchetti connettore indipendenti (#170): manifest dichiarativi firmati,
  credenziali cifrate per versione, aggiornamento e ripristino; pacchetti
  Atlassian nello Store con `minHostVersion` 0.15.0. Non provati con istanze
  Atlassian reali.
- Connettori a token Atlassian (#167), ricerca agenti Store (#172), tendina @
  (#171), Antigravity (#168), barra laterale (#162, #164, #165, #166), chat e
  progetto (#163), task in blocco (#162).
- Le versioni precedenti mostrano i nuovi pacchetti dello Store come non
  compatibili finché non si aggiornano.

## 0.14.2 — task con esito, commenti e lavoro in parallelo

- **L'esito di ogni task**: quando un agente porta un task in revisione o lo completa scrive cosa ha fatto; la prima riga compare sulla card e il testo completo nel pannello del task, con il link alla conversazione.
- **Commenti sui task**: apri il pannello accanto alla board, leggi esiti e note, scrivi un commento; con «Commenta e rimetti in lavorazione» l'agente riprende nella stessa conversazione tenendo conto del tuo commento. Un clic su un'altra card mostra i suoi commenti; il doppio clic apre la modifica.
- **Task «Fermi»**: se un'esecuzione finisce senza esito il task lo dice, invece di restare in lavorazione in silenzio.
- **Più task insieme, sotto controllo**: scegli quanti task lavorano contemporaneamente e quanti avvii al giorno, per il progetto e in generale (anche «Nessun limite»). Prima l'avanzamento automatico poteva avviare un nuovo task ogni due minuti anche con il precedente ancora in corso.
- **Board più leggibile**: filtri rapidi con contatori (da revisionare, risposte nuove, fermi, in scadenza, assegnati a me), altri filtri a scomparsa, ordinamento e viste salvate; selezione multipla per cambiare stato, spostare in un altro progetto, assegnare, categorizzare, impostare la scadenza o eliminare più task insieme.
- **Stop sempre disponibile**: il pulsante di arresto compare quando lavora un agente qualsiasi, e un nuovo messaggio dopo un'interruzione non fallisce più con «sessione occupata».

La versione mostrata accanto al logo è `v0.14.2`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Task (#158): thread per task in `task_comments/<tid>/`, esito obbligatorio
  per review/done nel tool `todo_tasks` con azioni `comment` e
  `list_comments`, ripresa da commento con stato atteso, eventi
  `run_ended_without_outcome`/`run_failed`. Driver con slot reali,
  parallelismo e limite giornaliero per lista e globali, motivo dello stop
  visibile. Filtri, viste salvate, selezione multipla e spostamento tra
  progetti con copia verificata. Verificato con test e percorso Electron su
  profilo di prova; rimessa in lavorazione e parallelismo non ancora provati
  con un modello reale. L'eliminazione non usa il cestino.
- Chat (#156): stop visibile con qualunque attore occupato; la sessione
  attende fino a 30 secondi il rilascio del turno interrotto invece di
  rispondere `SESSION_BUSY`. Messaggio a un agente occupato non ancora provato
  a mano.
- Test (#157): suite renderer riallineata su beta; nessun effetto sull'app.

## 0.14.1 — risposte Antigravity riparate senza perdere il turno

- **Antigravity non perde più la risposta riparata**: quando Gemini sbaglia il formato dopo aver già mostrato il testo, la correzione nella stessa sessione non viene più scartata se riformula la frase; il testo già letto resta in chat e gli strumenti richiesti partono.
- **Chat più pulita**: le offerte di approvazione dei singoli lavori compaiono nella cronologia della chat invece che in un pannello fisso sopra i messaggi; una chat senza offerte non mostra nulla.

La versione mostrata accanto al logo è `v0.14.1`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Antigravity (#154): la richiesta di correzione riporta il testo già mostrato
  e chiede di iniziare con esso. Se il modello lo riformula comunque,
  `reconcileRepairedContent` conserva il testo mostrato (bozza completa) o
  accoda quello corretto (bozza parziale) invece di chiudere il turno con
  `ANTIGRAVITY_INVALID_HOST_RESPONSE` (`incompatible`). Log
  `ACP host response repaired` con `shown_text_kept: true`. Verificato con test
  che riproduce il caso reale e fallisce senza la correzione; non ancora
  provato dal vivo.
- Chat (#151): offerte host montate nella cronologia scorrevole e rimontate
  dopo il caricamento, senza intestazione globale né lista vuota; azioni per
  lavoro e controlli IPC/host invariati.
- CI (#153): packaging Windows più rapido (esclusioni Defender sul runner
  effimero); nessun effetto sull'app installata.

- Chat collegate a task: sposta le chat nel Cestino senza cancellare i task, oppure scegli di eliminare definitivamente anche i task indicati, con una conferma separata. I collegamenti dai task e dai thread tornano utilizzabili dopo il ripristino della chat.

- File di lavoro e mockup nelle cartelle `.talia`. Le chat di progetto con
  cartella assegnata usano la sua sottocartella `.talia`, mentre le chat senza
  progetto usano `~/.talia`. Letture, preview, revisioni e cestino riconoscono
  la nuova sede e recuperano gli artefatti precedenti conservandone l'identità.

- Pacchetti ZIP portabili di agenti e team: esportazione e importazione di agenti e team in un unico archivio ZIP, con verifica del contenuto all'importazione. Verificato con 53 test di feature; documentazione in `desktop/docs/portable-packages-zip.md`. Verifica live nella beta ancora da eseguire.

- Chat lunghe, in verifica locale. Memoria automatica a gruppi con scambi recenti
  in chiaro, recupero mirato dei dettagli tramite la ricerca esistente e log delle
  dimensioni del contesto. La memoria salvata sopravvive alla riapertura delle
  chat lunghe. Prove con provider sintetico, qualità e consumi reali da misurare.

- Aggiornamenti: piccolo avviso non modale ancorato al numero versione al primo rilevamento nella sessione, senza spostare il focus. Chiusura e rinvio mantengono il badge; clic sulla versione per riaprire. Download e riavvio restano espliciti.

- Antigravity: i tool interni del runtime (comandi, lettura e modifica file,
  ricerca web e altri) sono ora disattivati alla creazione della sessione con
  `enabledTools: []`. Il modello può agire solo con i tool di Talia, quindi i
  turni lunghi non si interrompono più con `ANTIGRAVITY_NATIVE_TOOL_REJECTED`
  quando sceglieva uno strumento proprio. Controllo fail-closed invariato.
  Verifica live nella beta ancora da eseguire.
- Antigravity: preriscaldamento del processo ACP. All'avvio, e dopo ogni chat
  che lo adotta, Talia prepara in background processo, login e una sessione
  vuota per il modello chat prioritario, senza alcun prompt. La prima chat
  nuova lo adotta senza rifare avvio, login e `session/new`. Prova live con
  account free: primo messaggio da circa 4 s di preparazione a 0 s, primo testo
  in circa 5 s. Riserva unica per profilo, durata 30 minuti; login scaduto
  scartato in silenzio. Dettagli in `desktop/docs/antigravity-provider-api.md`.

- Antigravity: le risposte host con a capo letterali o recinzioni markdown
  chiuse male vengono riparate senza perdita. Un envelope ancora invalido riceve
  una sola richiesta di correzione nella stessa sessione ACP, senza rispedire il
  prompt e senza duplicare il testo già mostrato; il veto al replay automatico
  resta per gli effetti incerti. Il log registra solo la categoria del difetto.
  Un `authenticate` -32603 senza marcatore, fuori dal login, diventa «accesso
  richiesto» senza tre tentativi di rete. L'avviso testuale «No capacity
  available for model …» non è più scambiato per JSON malformato: due nuovi
  tentativi brevi nella stessa sessione, poi errore temporaneo ripetibile. Anche
  uno strumento inesistente riceve la correzione. Prova live con account free:
  17 prompt, 2 risposte rotte (capacità esaurita e JSON con token spurio)
  riparate senza errori in chat. Enterprise non verificato. Dettagli in
  `desktop/docs/antigravity-provider-api.md`.

- Beta Git/SSH: in Piena fiducia la shell usa direttamente i file SSH esatti
  necessari a Git, incluse le identità locali se l'agente SSH è vuoto. Nelle
  altre modalità chiede un solo consenso per repository, remoto e risorse,
  riutilizzabile nella stessa attività. `git push` e le operazioni locali
  conservano i loro controlli distinti; una lettura diretta della chiave non
  eredita il consenso Git. Nessuna lettura generale di `.ssh`. Su macOS il `PATH`
  preferisce Homebrew Git ad Apple Git anche quando entrambi erano già
  elencati, preservando le voci custom dell'utente. Il gate copre anche
  `git -C repo ls-remote` da una chat con cartella diversa e i metadati dei
  worktree Git esterni alla cartella selezionata. Anche `gh` diretto riceve
  il solo file del portachiavi login necessario al token; nelle modalità con
  consenso la richiesta vale per il comando esatto. Git SSH e `gh api` reali
  sono passati nel profilo Seatbelt. Nell'app beta riavviata, Git `ls-remote`
  e `fetch` e `gh api user` sono riusciti dopo i consensi monouso. Dettagli in
  `doc/sandbox-autorizzazioni-filesystem.md`.

- Inner Browser: modale standard Talia per certificati personalizzati;
  casella di rischio e scelta umana **Procedi comunque** /
  **Annulla**. Errori di caricamento spiegati al posto della vista vuota.
  HTTPS senza certificato resta non apribile, senza downgrade automatico.
  Pin origine/porta/certificato, sessione isolata e limite di cinque minuti
  preservati. Candidato locale: prove e limiti in
  `desktop/docs/inner-browser-tls-warning-handoff.md`; nessuna nuova build.

- Privacy filesystem — rafforzamento post-QA (non distribuito): fail-closed
  se il confinamento letture non è disponibile (sandbox-exec assente o
  piattaforma senza sandbox equivalente: il comando viene rifiutato, mai
  eseguito non confinato); allowlist ristretta (niente `subpath /private`
  per metadata, `/Library` non più leggibile come dati, PATH preso solo
  dall'env della sandbox); motivo concreto obbligatorio in ogni contesto
  (richieste segnaposto tipo "motivo non specificato" sono bloccate prima
  del popup); grant di cartella persistenti e visibili per progetto e chat
  (`folderGrants.list/request/revoke`), solo lettura, revoca con stop
  confermato dei processi sessione attivi. Dettagli e limiti:
  desktop/docs/filesystem-privacy-audit.md.

- Privacy filesystem: la sandbox shell su macOS ora confina anche le letture
  (deny-by-default con allowlist esplicita) oltre alle scritture: workspace,
  allegati, grant espliciti e percorsi runtime di sistema e app; symlink e
  traversal risolti dal kernel fuori dalle radici sono negati. Le richieste
  di accesso esterno richiedono consenso motivato; i riferimenti a percorsi
  in file del workspace non autorizzano l'accesso. Limiti: non applicato alle
  modalità globali all_files_* (autorizzazione esplicita utente), solo macOS
  con sandbox-exec. Dettagli: desktop/docs/filesystem-privacy-audit.md.
- Privacy filesystem: la policy predefinita include Music, Pictures e Movies
  fuori dal workspace esplicito. La verifica del materiale pubblico non legge
  file già bloccati da regole non esentabili; le librerie multimediali esterne
  non vengono sondate per preparare grant di cartella. Correzione locale,
  non distribuita; origine del popup Apple Music attribuito a Warp non provata.
  Evidenze e limiti: desktop/docs/filesystem-privacy-audit.md.
- Candidato locale: avatar flottanti degli agenti al lavoro sopra il composer,
  con salto discreto disattivabile tramite movimento ridotto e navigazione
  al balloon con click o tastiera. Supportati più attori e rimozione degli
  indicatori al termine dell’attività. Verificati 30 controlli Chromium su
  fixture, 48 regressioni e typecheck; QA indipendente Electron 7/7 e stress
  layout 3/3 superati con backend reale e trasporti locali controllati.
  Provider commerciali, Windows/Linux e packaging non verificati.
  [Dettagli](desktop/docs/active-agent-avatars.md).

- Correzione indicatore contesto subagente: il popover si apre ancorato al
  balloon dell'attore cliccato, non più al composer di Commander in basso. Le
  percentuali frazionarie non vengono più arrotondate a zero dall'host
  (es. 73/55.808 token ora mostra ~0,13% invece di 0%). Sotto l'1% il pannello
  mostra fino a due decimali; il riempimento resta proporzionale senza soglie
  artificiali, quindi percentuali sub-pixel (es. 0,24% su 14 px) restano
  visivamente impercettibili. Verificati con host/storage reali e provider
  sintetico: probe 1/1, Electron 8/8, typecheck desktop/E2E; QA indipendente
  con misure proporzionali su più livelli. Nessun provider live né confronto
  col mock originale.

## 0.14.0 — automazioni nella stessa chat e Antigravity senza interruzioni

- **Automazioni nella stessa chat**: ogni esecuzione di un'automazione, pianificata o manuale, continua nella chat già usata invece di aprirne una nuova; si può scegliere per ogni automazione se riusare la chat (predefinito) o partire da zero.
- **Antigravity senza tool interni**: i comandi e gli strumenti propri del runtime Antigravity sono disattivati alla fonte, così i lavori lunghi non si fermano più con «tool nativo rifiutato».
- **Scopri Talia**: la home mostra insieme tutti e sei i suggerimenti.

La versione mostrata accanto al logo è `v0.14.0`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Antigravity: i tool interni del runtime (comandi, lettura e modifica file,
  ricerca web e altri) sono disattivati alla creazione della sessione con
  `enabledTools: []`. Il modello può agire solo con i tool di Talia. Prova live
  con account free: richiesta esplicita di usare i tool propri, filtro vecchio
  3/3 `view_file` eseguito, filtro nuovo 0/3. Controllo fail-closed invariato.
  Non ancora riprodotto sui compiti di progetto reali.
- Automazioni: binding persistente della chat di esecuzione per ogni task,
  modalità `persistent` (predefinita) o `fresh`, creazione serializzata per
  evitare chat duplicate e attribuzione del terminale per singola esecuzione.
- Scopri Talia: i sei suggerimenti sono visibili contemporaneamente; il clic
  inserisce la bozza senza invio automatico.

## 0.13.1 — Antigravity più affidabile e più rapido

- **Risposte Antigravity riparate**: un JSON imperfetto di Gemini o l'avviso di capacità esaurita non interrompono più la chat con «risposta host non valida»; Talia chiede una sola correzione nella stessa sessione e attende brevemente quando il modello è occupato.
- **Primo messaggio più rapido**: all'avvio Talia prepara in background processo, accesso e sessione Antigravity, così la prima chat nuova non attende circa 4 secondi di preparazione.
- **Accesso scaduto chiaro**: un login Antigravity non più valido mostra un messaggio di autenticazione invece di tre tentativi di rete.

La versione mostrata accanto al logo è `v0.13.1`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Antigravity: preriscaldamento del processo ACP. All'avvio, e dopo ogni chat
  che lo adotta, Talia prepara in background processo, login e una sessione
  vuota per il modello chat prioritario, senza alcun prompt. La prima chat
  nuova lo adotta senza rifare avvio, login e `session/new`. Prova live con
  account free: primo messaggio da circa 4 s di preparazione a 0 s, primo testo
  in circa 5 s. Riserva unica per profilo, durata 30 minuti; login scaduto
  scartato in silenzio. Dettagli in `desktop/docs/antigravity-provider-api.md`.

- Antigravity: le risposte host con a capo letterali o recinzioni markdown
  chiuse male vengono riparate senza perdita. Un envelope ancora invalido riceve
  una sola richiesta di correzione nella stessa sessione ACP, senza rispedire il
  prompt e senza duplicare il testo già mostrato; il veto al replay automatico
  resta per gli effetti incerti. Il log registra solo la categoria del difetto.
  Un `authenticate` -32603 senza marcatore, fuori dal login, diventa «accesso
  richiesto» senza tre tentativi di rete. L'avviso testuale «No capacity
  available for model …» non è più scambiato per JSON malformato: due nuovi
  tentativi brevi nella stessa sessione, poi errore temporaneo ripetibile. Anche
  uno strumento inesistente riceve la correzione. Prova live con account free:
  17 prompt, 2 risposte rotte (capacità esaurita e JSON con token spurio)
  riparate senza errori in chat. Enterprise non verificato. Dettagli in
  `desktop/docs/antigravity-provider-api.md`.

## 0.13.0 — lavoro in chat e accessi più chiari

- **Chat e progetti**: nuova attività in bozza, partecipanti e modelli più facili da scegliere; pannello progetto riunito e spazio di lavoro adattivo.
- **Team e agenti**: configurazione del team più compatta, trasferimento delle impostazioni di inferenza e copie personali degli agenti Store modificabili.
- **Accessi locali**: consensi motivati per file e cartelle, grant revocabili, sandbox di lettura più stretta e correzioni per Git SSH e `gh`.
- **Store e browser**: controlli più precisi sulle sorgenti del catalogo e consenso temporaneo per certificati personalizzati nell'Inner Browser.
- **Affidabilità**: recupero dei checkpoint Antigravity, anteprime file esplicite e correzioni per chat, contesto e navigazione.

La versione mostrata accanto al logo è `v0.13.0`. I pacchetti vengono verificati separatamente per ogni piattaforma; i test locali non equivalgono a una prova con account reali.

- Beta Git/SSH: in Piena fiducia la shell usa direttamente i file SSH esatti
  necessari a Git, incluse le identità locali se l'agente SSH è vuoto. Nelle
  altre modalità chiede un solo consenso per repository, remoto e risorse,
  riutilizzabile nella stessa attività. `git push` e le operazioni locali
  conservano i loro controlli distinti; una lettura diretta della chiave non
  eredita il consenso Git. Nessuna lettura generale di `.ssh`. Su macOS il `PATH`
  preferisce Homebrew Git ad Apple Git anche quando entrambi erano già
  elencati, preservando le voci custom dell'utente. Il gate copre anche
  `git -C repo ls-remote` da una chat con cartella diversa e i metadati dei
  worktree Git esterni alla cartella selezionata. Anche `gh` diretto riceve
  il solo file del portachiavi login necessario al token; nelle modalità con
  consenso la richiesta vale per il comando esatto. Git SSH e `gh api` reali
  sono passati nel profilo Seatbelt. Nell'app beta riavviata, Git `ls-remote`
  e `fetch` e `gh api user` sono riusciti dopo i consensi monouso. Dettagli in
  `doc/sandbox-autorizzazioni-filesystem.md`.

- Inner Browser: modale standard Talia per certificati personalizzati;
  casella di rischio e scelta umana **Procedi comunque** /
  **Annulla**. Errori di caricamento spiegati al posto della vista vuota.
  HTTPS senza certificato resta non apribile, senza downgrade automatico.
  Pin origine/porta/certificato, sessione isolata e limite di cinque minuti
  preservati. Candidato locale: prove e limiti in
  `desktop/docs/inner-browser-tls-warning-handoff.md`; nessuna nuova build.

- Privacy filesystem — rafforzamento post-QA (non distribuito): fail-closed
  se il confinamento letture non è disponibile (sandbox-exec assente o
  piattaforma senza sandbox equivalente: il comando viene rifiutato, mai
  eseguito non confinato); allowlist ristretta (niente `subpath /private`
  per metadata, `/Library` non più leggibile come dati, PATH preso solo
  dall'env della sandbox); motivo concreto obbligatorio in ogni contesto
  (richieste segnaposto tipo "motivo non specificato" sono bloccate prima
  del popup); grant di cartella persistenti e visibili per progetto e chat
  (`folderGrants.list/request/revoke`), solo lettura, revoca con stop
  confermato dei processi sessione attivi. Dettagli e limiti:
  desktop/docs/filesystem-privacy-audit.md.

- Privacy filesystem: la sandbox shell su macOS ora confina anche le letture
  (deny-by-default con allowlist esplicita) oltre alle scritture: workspace,
  allegati, grant espliciti e percorsi runtime di sistema e app; symlink e
  traversal risolti dal kernel fuori dalle radici sono negati. Le richieste
  di accesso esterno richiedono consenso motivato; i riferimenti a percorsi
  in file del workspace non autorizzano l'accesso. Limiti: non applicato alle
  modalità globali all_files_* (autorizzazione esplicita utente), solo macOS
  con sandbox-exec. Dettagli: desktop/docs/filesystem-privacy-audit.md.
- Privacy filesystem: la policy predefinita include Music, Pictures e Movies
  fuori dal workspace esplicito. La verifica del materiale pubblico non legge
  file già bloccati da regole non esentabili; le librerie multimediali esterne
  non vengono sondate per preparare grant di cartella. Correzione locale,
  non distribuita; origine del popup Apple Music attribuito a Warp non provata.
  Evidenze e limiti: desktop/docs/filesystem-privacy-audit.md.
- Candidato locale: avatar flottanti degli agenti al lavoro sopra il composer,
  con salto discreto disattivabile tramite movimento ridotto e navigazione
  al balloon con click o tastiera. Supportati più attori e rimozione degli
  indicatori al termine dell’attività. Verificati 30 controlli Chromium su
  fixture, 48 regressioni e typecheck; QA indipendente Electron 7/7 e stress
  layout 3/3 superati con backend reale e trasporti locali controllati.
  Provider commerciali, Windows/Linux e packaging non verificati.
  [Dettagli](desktop/docs/active-agent-avatars.md).

- Correzione indicatore contesto subagente: il popover si apre ancorato al
  balloon dell'attore cliccato, non più al composer di Commander in basso. Le
  percentuali frazionarie non vengono più arrotondate a zero dall'host
  (es. 73/55.808 token ora mostra ~0,13% invece di 0%). Sotto l'1% il pannello
  mostra fino a due decimali; il riempimento resta proporzionale senza soglie
  artificiali, quindi percentuali sub-pixel (es. 0,24% su 14 px) restano
  visivamente impercettibili. Verificati con host/storage reali e provider
  sintetico: probe 1/1, Electron 8/8, typecheck desktop/E2E; QA indipendente
  con misure proporzionali su più livelli. Nessun provider live né confronto
  col mock originale.

## 0.12.0 — contesto e strumenti più chiari

- **Contesto per destinatario e compattazione manuale**: Commander e agenti
  mostrano stime separate. Il popover permette di leggere i valori disponibili
  e avviare una compattazione con checkpoint persistente, con annullamento e
  ripristino del focus.
- **Prompt personali nel popup @**: ricerca, variabili e inserimento nella
  bozza restano disponibili senza invio automatico e senza occupare la barra
  inferiore del composer.
- **Modelli e agenti nel nuovo task**: il catalogo è filtrabile e mostra
  descrizioni e capacità di reasoning; la configurazione del modello si può
  copiare tra agenti. I conflitti di revisione chiedono conferma invece di
  forzare la creazione.
- **Inner Browser con certificati personalizzati**: il consenso vale per
  origine e certificato in una sessione temporanea; chiusura della scheda e
  scadenza revocano la fiducia.
- **Diagnostica più circoscritta**: i rifiuti HTTP 400 di openai-codex
  registrano soltanto la forma della richiesta già inviata, senza testo o
  credenziali. La causa dei rifiuti osservati resta da determinare.

Limiti: i test usano prevalentemente profili e provider sintetici; account
reali, collaudo assistivo completo e sostituzione di installazioni Windows o
Linux restano da verificare. Le note tecniche seguenti precisano le prove per
ciascuna modifica.

## Registro tecnico delle modifiche confluite nella 0.12.0

Le note cronologiche conservano verifiche e limiti delle singole tranche. Le
frasi sulla mancata build descrivono lo stato al momento degli interventi.

- Contesto e compattazione: il composer mostra sempre la stima di Commander,
  anche quando `To` cambia; ogni subagente ha il proprio indicatore compatto
  nell'header del balloon. Il refresh preserva il focus e l'annullamento della
  compattazione; Escape chiude il popover e ripristina il focus al trigger.
  Verificati Electron mirato 8/8, riproduttori 2/2 e typecheck E2E con IPC
  sintetico; nessun provider live né confronto col mock originale.

- Diagnostica interna per i rifiuti HTTP 400 di `openai-codex`: il log registra
  solo numero e tipi degli elementi della richiesta già inviata. Nessun testo,
  ID, argomento o credenziale viene conservato. La richiesta e il comportamento
  di retry restano invariati; la causa dei 400 osservati e la correzione restano
  da determinare dopo un nuovo caso reale. Nessuna nuova funzione utente o build.

- Progetto/Nuova attività: catalogo modelli standard filtrabile, descrizione su
  riga dedicata, reasoning a capacità reali e copia/incolla per agente incluso
  Commander. Aggiunta agenti corretta prima della creazione e persistente al
  riavvio. Risolti INFERENCE_TARGET_INVALID da metadati UI e STALE_REVISION:
  confronto e conferma esplicita recuperano la revisione senza creazioni forzate.
  QA indipendente Electron macOS 10/10, fixture sintetiche; nessun provider live,
  nuova build o verifica CLI/ACP dedicata.

- Corretto lo sfondo trasparente del popover del contesto: superficie opaca
  e testo usano i token semantici dei tre temi supportati. Verificati
  typecheck E2E, Electron isolato 6/6 e screenshot sopra il composer;
  provider sintetico, nessuna nuova build.

- La libreria dei prompt personali è disponibile nella scheda **Prompt** del
  popup aperto con **@**; non occupa più la barra inferiore dei composer.
  Ricerca, variabili e inserimento nella bozza sono mantenuti senza invio
  automatico. Escape e X chiudono il popup con focus al composer; Escape su una
  conferma chiude solo la conferma. Verificati journey Electron macOS isolato,
  test renderer e picker desktop/mobile, con ricollaudo QA indipendente
  completato. Verificata anche la consegna dello snapshot finale dei turni
  prima della chiusura IPC. Windows/Linux non verificati; la suite backend
  completa mantiene fallimenti riprodotti anche nella baseline.

Indicatore di stima del contesto per destinatario e compattazione manuale con checkpoint persistente, senza soglia minima. Il cerchio statico da 24 px si riempie dal basso; budget ignoto e stima incompleta sono espliciti. Commander e agenti hanno contesti separati; le righe team non sommano i budget. Cronologia condivisa e soglie automatiche preservate; solo un flush riuscito conferma il salvataggio.

Follow-up UI non rilasciato: il cerchio accanto a To è cliccabile e apre un popover sopra il composer con valori disponibili e compattazione manuale. Verificati typecheck, renderer 531/531, host 5/5, core 134/134 e E2E Electron 6/6; un E2E usa IPC/host/storage reali con provider sintetico e gli altri cinque IPC sintetico. Screenshot runtime acquisito; confronto diretto col mock non verificato perché il suo artefatto originale non era accessibile.

Ricollaudo indipendente: host **227/227**, core/sessione/checkpoint **134/134**, renderer **531/531**, Electron effimero **6/6**, typecheck desktop/E2E e diff check superati. Il primo run host ha avuto un timeout di quiescenza Codex, poi passato isolato e nella suite ripetuta: flakiness residua non risolta. Un caso Electron usa UI→IPC→host e storage reali con provider sintetico, cancel attivo e riavvio con transcript da disco; gli altri cinque usano IPC sintetico. Il caso annullato non salva un nuovo checkpoint. Nessun provider live, collaudo assistivo completo, packaging o nuova distribuzione verificati. Gli avvisi nativi precedenti non si sono riprodotti: causa non accertata; preflight bundled Node non certificato. Nessun bump versione. Dettagli in `docs/context-compaction-checkpoint.md`.

- Inner Browser: le pagine con certificato personalizzato/self-signed possono
  essere aperte dopo consenso esplicito in una sessione temporanea isolata,
  vincolata a origine e certificato. Nessuna fiducia globale o salvata: chiusura
  della scheda per revoca e scadenza automatica dopo cinque minuti.
  Cookie del profilo, popup e risorse di altre origini non sono disponibili.
  Integrazione sorgente autorizzata dal proprietario con limiti manuali noti.
  Typecheck, 62 test mirati ed E2E Electron automatico superati su macOS;
  il consenso nei test è simulato. Prova umana completa e revoca al cambio
  account restano non attestate; nessuna nuova build o distribuzione.
- Gli agenti senza dipendenze strumenti esplicite caricano progressivamente le
  capacità disponibili, senza precaricarle tutte. Il caricamento resta limitato
  al turno e non amplia permessi o dominio dell'agente; le dipendenze esplicite
  e la compatibilità Commander sono conservate.
- Le app rifiutano un contesto di modifica danneggiato o privato del tipo app:
  occorre riaprire la modifica dall'app. La visualizzazione resta tollerante,
  senza trasformare il recupero dei metadati in autorizzazione di modifica.
- Verifiche catalogo e binding: suite mirata 331/331, saved_apps 120/120 e
  typecheck main/core ed E2E superati su macOS, con recheck indipendente.
  Non attestati runtime Inner Browser, provider live, suite ampia e smoke EPERM.
  Nessuna nuova build inclusa.

- Team e Partecipanti: azioni compatte «Copia config.» e «Incolla config.»
  trasferiscono modello/provider, selezione runtime e Pensiero tra agenti e tra
  le due superfici nella stessa finestra. Non copiano prompt, identità, risorse
  o credenziali; configurazioni incompatibili sono rifiutate senza applicazioni
  parziali. Auto resta senza override.
- Editor Team ridisegnato con configurazione membri espandibile e azioni su
  riga separata: le descrizioni lunghe restano leggibili anche a 1024×645.
  Se il cambio modello invalida il Pensiero, avviso e reset ad Auto vengono
  persistiti insieme al modello anche nei Partecipanti.
- Prerequisito già presente sul main locale: capacità API/CLI versionate non
  scadono durante l'editing; TTL ACP conservati. Registrato il controllo delle
  deleghe nel catalogo strumenti Commander.

Verifiche locali su macOS: 18 percorsi Electron con profili effimeri e fixture,
5 test renderer Team Builder e typecheck. Non attestano provider live, Qwen Max,
Windows/Linux o il CSS della finestra QA manuale precedentemente aperta.
Il confronto i18n resta 46/47 anche sulla base immutata (2.210 differenze nelle
tabelle esistenti); nessuna nuova regressione rilevata nel confronto QA.
Nessuna nuova build o distribuzione inclusa.

## 0.11.1 — il team e i modelli, più facili da gestire

- Un team pronto dallo Store: puoi installare un team con gli agenti e le
  dipendenze dichiarate, poi personalizzare team e agenti. Lo Store Talia
  firmato raccoglie anche skill, connettori, app e il Manuale Talia.
- Specialisti più facili da trovare: Commander confronta gli agenti già in
  chat, quelli installati e quelli dello Store. Quando propone uno specialista
  da installare, la scelta resta tua. Per lavori composti suggerisce ruoli,
  dipendenze e verifiche senza avviare automaticamente nuovi agenti.
- Partecipanti e Team Builder più leggibili: la chat raccoglie i partecipanti
  in un pannello con ricerca e controlli per modello e Pensiero. Le card del
  Team Builder mostrano descrizione e avatar invece degli ID tecnici e aprono
  la configurazione nello stesso modo.
- Pensiero legato al modello scelto: i controlli mostrano gli effort nativi
  attestati per quel modello; Auto non invia un override. Se la capacità non è
  nota, l'app non inventa livelli. Il catalogo OpenRouter esclude le varianti
  asincrone con suffisso :batch dalla scelta per la chat.
- Lavoro in chat e Tasks più chiaro: Commander può ricevere nuovi messaggi
  mentre altri agenti lavorano. I Tasks includono assegnazioni a team e una
  vista Kanban con spostamento e ordine persistente. La sidebar segnala i
  lavori completati che non hai ancora aperto.
- Impostazioni e strumenti: la pagina dei modelli si chiama «Providers» e
  guida il collegamento degli account. Inner Browser è disponibile come
  connettore nativo; il workspace a schede resta una scelta sperimentale da
  attivare nelle impostazioni.

Limiti: le proposte di Commander non garantiscono una delega completata;
capacità modello sconosciute restano non configurabili. Le prove automatizzate
usano profili e provider simulati; gli account reali e l'aggiornamento di una
installazione Windows o Linux non sono stati qualificati in questa tranche.

## Registro tecnico delle modifiche confluite nella 0.11.1

Le note cronologiche seguenti conservano le verifiche e i limiti delle singole
tranche. Le frasi sulla mancata build descrivono lo stato al momento di ciascun
intervento.

- OpenRouter: il catalogo per la chat esclude le varianti asincrone con suffisso
  `:batch`, anche quando provengono da una cache precedente. La scelta manuale
  di questi ID è rifiutata; i modelli interattivi corrispondenti restano visibili.

- Team Builder e Partecipanti: le card degli agenti condividono identità,
  descrizione e pannello espandibile. Nel Team Builder gli ID tecnici degli
  agenti sono sostituiti da descrizioni, gli avatar sono quelli configurati e
  il Pensiero mostra gli effort nativi attestati dal modello. L'applicazione
  di un team a una chat esistente usa la transazione atomica del backend.
  Verificati 45 test renderer e 10 percorsi Electron su macOS con profili
  sintetici; provider live e altri sistemi operativi non verificati.

- Commander: l'indice prompt degli agenti con `routing_tags` usa i tag brevi
  invece di descrizione e profilo estesi. Gli agenti legacy senza tag
  conservano le informazioni precedenti; il workflow completo resta
  recuperabile su richiesta.

- Commander: per richieste utente composte, il runtime aggiunge una nota breve
  con specialisti già nella chat, dipendenze e prove richieste. Riusa il roster
  caricato per il prompt e non consulta lo Store né avvia agenti in automatico.
  I turni di ripresa dopo una delega non ricevono un nuovo preflight.

- Commander: `agent_match` propone una collaborazione compatta per competenze
  complementari, con dipendenze e controlli minimi di verifica. I requisiti
  di interazione nell'app non sono attestati da soli test statici o da preview
  simulate. Il piano è consultivo: non avvia agenti e non abilita istanze
  duplicate per modifiche al progetto. La prova nell'app resta da eseguire.

- Sviluppo: uno script collega `desktop/node_modules` del worktree a quello di
  `main` solo con lockfile identico e installazione verificata, evitando copie
  da gigabyte senza cambiare package manager o dipendenze dell'app.

- CI: la validazione Core non parte più automaticamente sulle pull request;
  resta disponibile manualmente e come prerequisito delle build. Le verifiche
  delle feature si eseguono in locale prima dell'integrazione.

- Chat: la gestione dei partecipanti della singola conversazione è nel pannello
  laterale «Partecipanti», aperto dal trigger nell'header. Il pannello elenca i
  partecipanti con lo stile compatto del roster, permette ricerca e invito tra
  gli agenti disponibili per la chat, scelta del modello e configurazione del
  thinking quando il runtime li supporta. Il controllo Thinking espone Auto
  e gli effort nativi attestati per l'esatto provider/modello: Auto non invia
  override; capacità sconosciute, non regolabili o non supportate restano
  esplicitate senza deduzioni sugli step del provider. Il
  pannello permette anche la rimozione accessibile del solo membro dalla chat.
  Rimuovere un partecipante non modifica il catalogo
  globale. Il pannello raccoglie anche le due policy «Commander può invitare
  altri membri» e «Consenti lavori in parallelo». Le policy restano modificabili
  solo dal proprietario; il gate backend del Commander resta vincolato alla prima
  policy. Catalogo e impostazioni globali degli agenti restano separati dalla
  gestione della singola chat. Il pulsante «Agenti» resta nella navigazione
  sinistra per il catalogo e la gestione globale, ripristinato dopo una
  regressione di navigazione. Prova GUI manuale e qualifica multipiattaforma da
  eseguire.

- Commander confronta gli agenti della chat, quelli installati e gli specialisti
  dello Store tramite tag sintetici firmati, con punteggi separati per idoneità
  e disponibilità. Per PR/merge/pull può lavorare direttamente; per richieste
  miste distingue implementazione e integrazione. Un agente Store richiede
  sempre la scelta dell’utente prima dell’installazione. L’indice è separato
  dal catalogo per conservare la compatibilità con Talia 0.11.0. Verifica
  automatica completata; prova nell’app e nuova build ancora da eseguire.

- Spostate nello Store le 29 schede Atlassian, Google, Microsoft e sviluppo
  selezionate. Il core mostra solo Figma e i quattro ID CLI incorporati; le
  schede installate dallo Store appaiono in Connettori come non disponibili
  finché non esiste autenticazione diretta. Nessun token, transport o codice
  eseguibile viene distribuito da queste schede. Il catalogo Store sale a 95
  pacchetti. Le definizioni storiche nel sorgente core non sono ancora state
  eliminate; il runtime Talia non le indicizza.

- Ridotto il catalogo Talia a 34 voci selezionate: servizi Google e Microsoft
  in tutte le categorie, Atlassian, Bitbucket, GitLab, GitHub, Hugging Face,
  Figma e i quattro ID CLI. Le 29 voci con autenticazione originale non ancora
  sostituita sono visibili ma disabilitate. I 16 preset MCP *Craft restano
  configurabili separatamente. Esclusi dal pacchetto Electron 34 contratti
  ecommerce non usati da Talia (54.109.132 byte di sorgenti); i sorgenti
  storici restano nel repository per una rimozione successiva. Nessuna build.

- Preparata su branch la versione sorgente 0.11.0 per lo Store unificato:
  agenti, skill, connettori, app e Manuale Talia 1.2.0 in Biblioteca. Primo
  avvio con tre agenti e sei skill; i preset MCP *Craft restano opzionali.
  Installazione CLI esplicita con SHA-256 per l'asset ufficiale FigCraft macOS;
  sugli altri target e sugli altri *Craft resta la procedura manuale. Nessun
  download automatico del CLI né stato connesso prima dell'handshake. Catalogo
  Store firmato e test mirati superati; runtime GUI e piattaforme non ancora
  qualificati. Nessuna build o pubblicazione.
- Team: rimosso dall'header della chat il pulsante «Team della chat». Un team
  può essere scelto solo prima della creazione di una nuova chat libera o di
  progetto: al primo invio aggiunge i suoi membri non già presenti. I membri
  restano normali partecipanti della chat e possono essere rimossi senza
  reinserimento automatico; l'aggiornamento o il distacco retroattivo del team
  da una chat esistente non è più disponibile dalla UI. Nessuna build.

- Inner Browser: connettore nativo permanente disponibile nei profili nuovi ed
  esistenti, selezionabile dalla scheda «Usa» e dai compositori chat. La scelta
  abilita il vero `inner_browser` condiviso con l'utente, non un server MCP:
  stato `native_available`, nessun trasporto o credenziale inventati.
  Rimozione/disabilitazione negate da UI e backend; gli altri connettori
  mantengono le proprie regole. Nessuna build o incremento versione.
  Contratto, QA locale e limiti: desktop/docs/inner-browser-connector.md.
  Recheck OAuth: isolato il mock API-key per evitare la gara fra due factory
  Vitest dello stesso modulo; nessuna modifica al runtime OAuth.

- Riconciliati i branch pendenti di pianificazione/form, modelli squadra,
  launcher isolati e recovery ACP preparatoria. Conservati Team Builder r9
  e materiali già in main. Versione sorgente invariata 0.10.0; nessuna build.
  Inventario, verifiche e residui esclusi: docs/integration-branches-2026-11-15.md.

- Materiali Talia: nucleo backend locale `.talia/` con classificazione esplicita,
  anteprima vincolata al target, protezione sconosciuti/riferimenti/chat attive e
  pulizia recuperabile con journal. Archivio conversazioni e documenti canonici
  non spostati. Pannello accessibile nel menu workspace di progetto, anteprima
  e conferme distinte, recupero locale, 19 cataloghi, nuovi materiali dichiarati
  via write_file e manifest shell classificati; hook delete/restore effettivi.
  QA indipendente macOS arm64 superato: 411 test e 17 scenari Electron,
  inclusi percorsi desktop/mobile; 2 test Windows-only saltati.
  Windows/Linux e scalabilità ancora da qualificare. Nessuna build.
  Contratti e limiti: desktop/docs/project-materials-api.md e project-materials-ui.md.
  Riparazione PM-QA-001: storage materiali non disponibile o `.talia` preesistente
  non classificata non impediscono bash ordinario; manifest tecnico effimero
  classificato o sola scansione workspace, senza adottare dati ignoti. Pulizie e
  scritture materiali esplicite restano fail-closed. Recheck indipendente superato;
  copertura e limiti in desktop/docs/project-materials-qa.md.

- Team Builder: il pannello per attore è ora fedele al mockup r9 approvato:
  modello value-first con valore corrente e chevron (stessa modale standard del
  catalogo), nessun select Pensiero duplicato, hero Pensiero centrato con reset
  e slider a quattro stop, una sola riga di stato, nessun pulsante di
  conferma/staging: ogni scelta valida si applica subito alla bozza e «Salva
  team» è l'unico commit. Il salvataggio blocca elencando attore e problema,
  aprendo le card coinvolte; riepiloghi sempre localizzati; card con avatar,
  badge runtime e rimozione circolare; layout responsive 320/390 px e zoom
  200%. Etichette in 19 lingue. Dettagli e limiti:
  desktop/docs/team-builder-model-thinking-ui.md.
- Team Builder: nel pannello per-agente la scelta del Pensiero usa il controllo
  value-first a quattro stop (Auto · Rapido · Bilanciato · Profondo) dell'anteprima
  approvata: valore corrente in evidenza con ripristino esplicito, stop mappati
  soltanto sui livelli attestati dalla capability del modello esatto, stop non
  disponibili visibili ma non selezionabili e saltati da tastiera, valore
  confermato divenuto non applicabile mostrato in avviso con salvataggio
  bloccato e nessuna correzione automatica. La scelta del modello continua ad
  aprire la modale standard del catalogo già usata nell'app (ricerca, filtri,
  account, stati selezionabili/non selezionabili). I default del team restano
  usati nelle nuove chat e restano modificabili per chat. Etichette in 19 lingue.
  Dettagli e limiti: desktop/docs/team-builder-model-thinking-ui.md.

- Team Builder: pannello compatto per attore. Ogni agente in «Agenti» mostra il
  riepilogo «Modello: … · Pensiero: …» e il pulsante «Configura», che apre il
  pannello unico modello + Pensiero dello stesso attore: il modello usa la
  modale standard del catalogo e il Pensiero il controllo a quattro stop, senza
  nuovi dialoghi. La sezione separata «Modelli e thinking» non esiste più; la
  scheda di Commander vive in «Coordinamento», accanto al prompt. L'espansione
  dei pannelli resta attiva tra i salvataggi e le card con scelte non confermate
  restano evidenziate. Tastiera (pulsanti nativi con aria-expanded/aria-controls),
  responsive e 19 lingue. Nessun cambiamento backend o dei default per chat.
  Dettagli: desktop/docs/team-builder-model-thinking-ui.md.

- Antigravity: recuperato il modulo sperimentale di diniego selettivo ACP,
  con correlazione e budget per prompt, senza replay o comandi nativi.
  Il gate resta hardcoded chiuso: nessun recupero nuovo attivo per l’utente
  finché non è qualificato il runtime reale. Nessuna build o bump.
  Contratti e limiti: desktop/docs/antigravity-native-recovery-notes.md.
- Workflow: documentate regole worktree/PR, note canoniche e promozione
  esplicita su build con SemVer crescente; nessuna nuova funzione utente.
  Il riesame del workspace rev4 conferma che i residui locali sono superati
  dai sorgenti già integrati, che vengono conservati senza regressioni.

- Flusso locale main/beta/build: due avvii sorgente isolati `talia-main` e
  `talia-beta`, copia iniziale opzionale e opaca della configurazione provider,
  anteprima terminale dei commit inclusi. Packaging solo con dispatch esplicito
  su build; validazione PR verso main/beta/build. Schermata novità beta e
  protezioni remote ancora da completare. Nessuna nuova distribuzione.
  Setup, verifiche e rollback: docs/contributing/beta-build-workflow.md.

- Team: nella creazione/modifica il modello per membro si configura nella
  sezione 3 «Modelli e thinking», subito dopo «Agenti» e visibile senza
  lunghi scroll (prima la sezione compariva senza numero dopo «Connettori»,
  oltre il bordo della finestra tipica); ogni riga agente mostra il modello
  configurato o «Eredita / predefinito». Nessuna modifica backend, IPC o
  storage; dettagli: desktop/docs/team-default-modelli-ui.md.

- Team: il default modello per membro configurato nel Team Builder («Modelli
  e thinking») è ora visibile nel pannello «Squadra di questa chat» della
  bozza nuova e di progetto, con nome team, revisione del template e modello
  di partenza di Commander e di ogni membro; la presenza manuale di un agente
  senza override continua a preservare la chat (il template non si applica in
  silenzio) e il pannello lo dichiara. Il modello predefinito della chat
  mostra il template del Commander quando non c'è scelta esplicita. Per gli
  agenti runtime ACP (Antigravity/Hermes) il Team Builder dichiara che la
  scelta modello resta dentro la chat con sessione attiva: nessun default
  simulato a livello team. Team eliminato con bozza allegata: avviso esplicito.
  Nessuna modifica backend, IPC o storage; nessun provider live.
  Dettagli, prove e limiti: desktop/docs/team-default-modelli-ui.md.

- Deleghe agenti: il cooldown conserva la causa account (credito/billing,
  rate limit temporaneo, autenticazione, permessi), invece di convertirla in
  selezione modello indisponibile. Il coordinatore riceve una causa sanitizzata
  e l’indicazione di non cambiare agente sullo stesso credito esaurito;
  alternative indipendenti già autorizzate preservate. Causa ignota esplicita.
  Verifica sintetica e limiti: desktop/docs/provider-error-propagation.md.
  Nessuna verifica del saldo reale, nuova build o modifica dei provider.

- Impostazioni: la pagina «Modelli» ora si chiama «Providers». Collegamento
  API/OAuth ed endpoint personalizzati senza obbligo di modello;
  il modello si sceglie nel catalogo della chat, anche tramite ID manuale per
  endpoint personalizzati e OpenRouter. Per custom senza catalogo (Ollama,
  LM Studio e simili), nome/ID modello facoltativo anche nel form provider,
  persistente e selezionabile in chat senza perdere le altre voci salvate.
  Profili senza modello persistenti e
  configurazioni precedenti preservate. Nessuna nuova build.
  Dettagli e limiti: desktop/docs/provider-settings.md.

- Tasks: la sezione italiana si chiama Tasks; terminologia, categorie e aiuto
  aggiornati nei 19 cataloghi. Categorie facoltative condivise per account,
  gestione di nome/colore, archiviazione e ripristino non distruttivi.
  Bacheca ed Elenco riusano gli stessi task, con ricerca e filtri categoria/agente
  combinati, conteggi, reset e preferenze per account; + apre l'editor nello
  stato della colonna. Invariati stati, conferme, Human, allegati, chat e driver.
  Le traduzioni non sono certificate da madrelingua. Nessuna build o
  sincronizzazione cloud aggiunta. Prove e limiti: desktop/docs/tasks-categories-ui.md.
- Workspace a schede: le istanze divise conservano tutte le informazioni e i
  controlli dell'header. Le bozze «Nuova attività» hanno una barra con modello,
  destinatario, squadra, agenti/modelli, avanzate, costi e guida; l'header
  delle chat va a capo nei pannelli stretti senza troncare titolo, progetto,
  membri, costi o azioni; il pannello dettagli resta affiancato e non copre
  più il toggle. Rinomina ed eliminazione aggiornano subito le linguette e il
  link progetto apre la pagina nella finestra principale. Attivazione invariata
  solo da Impostazioni → Generali → «Workspace a schede (sperimentale)».
  Dettagli in desktop/docs/adaptive-workspace.md.
- Kanban: trascinamento tra colonne, ordine verticale persistente, alternativa
  da tastiera, responsabile Human e filtro Tutti/Human/Agenti. Play visibile
  sostituisce il comando nel menu; matita per Modifica/Elimina. Human non è
  avviabile e il server impedisce le modifiche degli agenti ai suoi task.
  Due nuovi percorsi Electron globali/progetto verificati anche a viewport stretto.
  Corretto anche l'avvio dei task assegnati: entra nella chat soltanto l'agente
  responsabile, senza iscrivere gli altri agenti del progetto o del catalogo.
  Tutti i 18 percorsi Electron board/Human superati dopo riproduzione del difetto.
  Dettagli in desktop/docs/kanban-human-ui.md; nessuna nuova build.
- Parità agente/team (backend): un team globale può essere assegnatario di un
  task di progetto o Todos (`owner_team`/`owner_team_id`/`owner_team_revision`
  con CAS esplicito sulla revisione), di una riga della task board/Kanban di
  conversazione (riferimento tipizzato `assignee_team`, esecuzione resta di
  Commander coordinatore) e destinatario di un'attività pianificata
  (`TaskRecipient` kind `team` con apply esplicito alla conversazione creata).
  Le menzioni `@team` nei messaggi utente instradano a Commander con
  applicazione esplicita del team alla chat (membri, modello/thinking e
  risorse con i contratti esistenti); nessun nuovo attore, nessun broadcast
  implicito, inviti/permessi/approvazioni invariati. Team eliminato o risorse
  mancanti → errore esplicito (`owner_team_invalid`, `GROUP_NOT_FOUND`,
  `CHAT_BUSY`, `GROUP_ALREADY_BOUND`), nessun degrado silenzioso. Contratto
  per il frontend in `desktop/docs/team-parita-backend.md`. La delega di
  Commander supporta anche il team come bersaglio: `dispatch_to` con
  `team:<id>` (o nome univoco) applica il team alla chat e nomina Commander
  coordinatore (ricevuta, mai risposta di un worker fittizio, mai broadcast);
  `hand_off_to` verso un team è rifiutato con errore tipizzato
  (`TEAM_TARGET_UNSUPPORTED`, nessun attore esecutore); nel composer
  `@team:<id>` indirizza il team esplicitamente anche in omonimia con un
  agente.

- Parità agente/team (frontend): ovunque si sceglie un assegnatario o un
  destinatario è ora selezionabile anche un team, con la semantica conservativa
  del backend (team template, Commander coordinatore, nessun broadcast). Todos
  e task di progetto: menu assegnatario con sezione team, chip dedicata,
  selettore `team:<id>` nell'editor con CAS sulla revisione del catalogo e
  messaggi dedicati per `owner_team_invalid`/`owner_team_stale`/`owner_not_bound`.
  Kanban/task board: righe team raggruppate a sé con nome persistito e badge,
  avviso «Team non trovato» solo con catalogo letto, pulsante «Riassegna» sulle
  righe in coda (Commander, agenti membri, team) con mappa esplicita degli
  errori di apply e resync. Attività pianificate: destinatario team
  (`TaskRecipient` kind `team`) con chip dedicata ed errore dedicato se il team
  non esiste più. Composer: tab «Team» nel picker (quattro anchor) che inserisce
  sempre il riferimento tipizzato `@team:<id>` (contratto §8.4: non ambiguo con
  agenti omonimi o nomi team duplicati, stabile a rinomine), mostrato come chip
  leggibile col nome del team nel composer; il bus instrada a Commander, applica
  il team e coordina — nessun worker avviato né broadcast, e l'hand-off
  terminale a un team non è supportato (`TEAM_TARGET_UNSUPPORTED`). UI IT/EN e
  test renderer dedicati (board, Todos, picker, automazioni, chip menzione).
  Dettagli e limiti in `desktop/docs/team-parita-frontend.md`;
  QA E2E indipendente superata il 14 novembre 2026; integrazione in `main`
  tramite pull request autorizzata dall'utente.

- Team Builder: area ragionamento Commander sempre riconoscibile, anche con
  ereditarietà/automatico. Slider discreto sui livelli canonici (3 o più quando
  supportati), valore ereditato del modello esplicito risolto in sola lettura;
  nessun cursore fittizio per default ignoto. Personalizzazione confermata nella
  bozza, Default/Spento separati dai livelli; limite a due livelli dichiarato.
  Budget token e runtime non ordinali conservano i controlli nativi. Prove locali
  Electron IT/EN desktop/mobile, nessuna attestazione provider live.

- Team Builder: i testi modello/thinking sono presenti in tutte le 19 tabelle
  locali. L'italiano resta l'unica traduzione completa; le altre lingue ricevono
  gli stessi testi inglesi come fallback esplicito, secondo la convenzione del
  repository, con placeholder preservati e inserimento al medesimo punto
  ordinale di `en.json`. Il confronto automatico delle chiavi con `main` mostra
  solo i gap preesistenti, estranei alla feature. Nessuna traduzione certificata
  nelle altre lingue; prove e hash nel diario di completamento i18n.

- Team Builder, backend: preferenze modello e thinking per membro, incluso
  Commander, persistite nei template e negli snapshot. Bozze esplicite e
  impostazioni dei membri esistenti hanno precedenza; commit inferenza/roster
  recuperabile, catalogo e capability canonici senza nuovi permessi o login.
  Controlli frontend dinamici per attore disponibili nel pannello Team, con
  conferma nella bozza distinta dal salvataggio del team, ereditarietà esplicita,
  anteprima effetti e preservazione delle impostazioni già presenti. Il
  compositore non promuove il fallback a override in una bozza team senza
  modello esplicito. Prove locali Electron; QA indipendente del delta superata
  localmente, nessuna certificazione provider live o regressione globale verde.

- Team Builder: recovery dei nuovi journal isolato per chat. Un journal
  corrotto non blocca le chat sane; la chat coinvolta resta protetta da
  `RECOVERY_REQUIRED`, senza scartare dati incerti. Compatibilità conservativa
  con i journal precedenti; se il vecchio file non contiene più un'identità
  ricostruibile il blocco resta esteso al profilo. Recheck QA indipendente aperto.

- Team Builder nel pannello Agenti: crea squadre globali al profilo con agenti,
  skill e istanze connettore e, se serve, istruzioni solo per Commander. Salva
  il modello senza modificare chat, poi controlla l'anteprima prima di usarlo
  in una chat esistente o nella bozza libera/di progetto. Gli aggiornamenti
  sono espliciti; scollegare conserva membri e cronologia. Selezionare risorse
  non concede permessi e non connette servizi. UI IT/EN, temi e layout stretto.
  Verifiche dedicate Electron con fixture sintetiche; QA indipendente
  superata il 14 novembre 2026; regressioni complete ancora aperte, nessuna
  compatibilità CLI con risorse o servizio live certificata. I dati v1 sono leggibili; il downgrade a vecchi
  writer non è supportato. Nessuna build o modifica di versione in questa tranche.

- Nella sidebar, le chat con un lavoro completato ma non ancora visualizzato
  mostrano una spunta cerchiata accanto al titolo, con etichetta accessibile.
  Il segnale persiste al riavvio e si rimuove quando la cronologia viene
  effettivamente caricata fino all'ultima pagina e la fine del risultato è
  visibile con finestra attiva, non aprendo un messaggio storico né se il
  caricamento fallisce. Dopo un errore si può ritentare cliccando la stessa
  chat, senza duplicare richieste pendenti. Gli altri esiti conservano il
  puntino di attenzione esistente. Nessuna nuova build prodotta.

## 0.11.0 — Store unificato e team di agenti

- Il sorgente Electron usa lo Store Talia firmato per agenti, skill, connettori,
  app e Biblioteca. Il Manuale Talia è disponibile offline e installabile.
- I team dello Store installano agenti e dipendenze dichiarate; team e agenti
  restano personalizzabili. Commander può proporre uno specialista con scelta
  esplicita di installazione nella chat.
- Il confronto degli agenti usa tag firmati separati dal catalogo e distingue
  idoneità da disponibilità. PR, merge e pull possono restare a Commander;
  richieste miste possono dividere implementazione e integrazione.
- Questa sezione descrive il sorgente 0.11.0. Nessuna nuova build o verifica
  multipiattaforma è inclusa in questo aggiornamento.

## 0.10.0 — workspace a schede nelle Impostazioni

- In Impostazioni → Generali è disponibile «Workspace a schede (sperimentale)».
  La scelta è persistente sul dispositivo/profilo di installazione e ha effetto
  solo al prossimo avvio manuale. Nessun riavvio automatico o ricreazione delle
  viste/chat nella sessione corrente.
- `TALIA_ADAPTIVE_WORKSPACE=1` continua a forzare l'attivazione e prevale sulla
  preferenza; la UI spiega come rimuovere questa forzatura. Default disattivato.
- Verificati sorgenti Electron macOS arm64, persistenza, entrambi i versi del
  cambio al riavvio e controllo UI desktop/390 px. Packaging e collaudo del
  pacchetto restano da eseguire: le app già installate non acquisiscono questo
  controllo prima di una distribuzione successiva.
  Dettagli e limiti: `desktop/docs/workspace-settings.md`.
- Rimossa la card fissa «Manuale Talia» sopra la Biblioteca. Il documento resta
  nell'albero dei file con indicizzazione invariata; apertura e ripristino
  esplicito restano disponibili nello Store.

- «Piano guidato» riusa il contesto, raccoglie solo i dati mancanti nei form
  e distingue raccolta informazioni, revisione, rinvio e approvazione del piano.
- Form chat con schede radio per domini brevi, selezione multipla, testo libero,
  focus ed errori accessibili, stato di invio e layout responsive nei tre temi.
- Select lunghi: ID interni preservati e nomi accessibili della domanda
  associati al controllo e alla lista, anche durante apertura e selezione.
- Risorsa opzionale `guided-plan` 0.2.0 nei sorgenti ready/builtin e nel worktree
  risorse. Nessun aggiornamento di skill installate o pubblicazione Store.

## 0.9.4 — novità e miglioramenti

- Le chat di progetto possono scegliere direttamente gli agenti globali installati
  e abilitati, con ricerca e checkbox. Solo gli agenti selezionati diventano membri:
  non occorre associarli prima al progetto. Allineati menu @ e responsabile attività.
- Lo Store verifica gli aggiornamenti all'apertura mantenendo il controllo manuale.
- Gli agenti globali sono disponibili anche come responsabili di attività e
  automazioni di progetto, senza associazioni preventive.
- Il manuale Talia è consultabile dalla nuova chat e dalla Biblioteca, con
  ripristino esplicito dallo Store e stato dell'indicizzazione visibile.
  «Scopri Talia» prepara una bozza senza inviarla. Manuale e skill guida sono
  indipendenti e rimovibili; la guida ora si chiama Talia, senza duplicati legacy.
- Aggiunta la skill opzionale «Piano guidato» alle risorse di prima installazione:
  raccoglie le informazioni e richiede conferma del piano prima di agire.
- Nelle Avanzate della chat, «Consenti lavori in parallelo» controlla nuove
  ammissioni senza fermare lavori già ammessi. Conservate approvazioni e gestione
  degli esiti incerti; istanze dello stesso agente e runtime CLI non qualificati
  restano soggetti ai rispettivi gate, non abilitati indiscriminatamente.
- I provider con chiave API possono essere collegati prima di scegliere il modello:
  la scelta esplicita avviene nel catalogo della chat, con aggiornamento automatico
  della cache assente o scaduta. Nessun modello viene scelto implicitamente.
- Su macOS è disponibile il download del DMG compatibile con verifica dimensione,
  SHA-256 e immagine. La sostituzione dell'app resta manuale e Gatekeeper attivo.
- Antigravity permette di ripetere l'accesso dagli account configurati senza perdere
  i modelli; conserva più a lungo i processi inattivi e le continuazioni compatibili,
  con timeout basati sull'attività. Account e conversazioni restano isolati.
- Le novità della versione installata si aprono automaticamente una sola volta
  per versione, con memoria locale conservata tra i riavvii.
- Una piccola icona accanto alla versione permette di riaprire le novità.
  Il pulsante della versione continua ad aprire il controllo aggiornamenti.
  Le note mancanti sono segnalate, senza mostrare quelle di altri rilasci.
- Il pacchetto locale macOS Apple Silicon include il runtime ChromaDB verificato,
  per chi usa quel backend in Biblioteca. SQLite resta predefinito; nessun
  cambio backend o migrazione automatica.
- Corrette traduzioni mancanti delle nuove superfici e raccordi di caricamento
  del renderer, inclusa l'apertura del manuale senza errori di inizializzazione.

Limiti: qualifica live dei provider e nuove build Windows/Linux/macOS Intel non
attestate da questo consolidamento. Il download pubblico del manuale dipende
dalla pubblicazione dello Store. I controlli locali non equivalgono a tali verifiche.

## 0.9.3

- Antigravity riusa le sessioni compatibili per conversazione e modello e invia
  soltanto i nuovi messaggi, anche nei cicli con strumenti. Modifiche della
  cronologia richiedono ricostruzione; le richieste concorrenti restano isolate.
- Gli orari dei messaggi seguono il fuso del dispositivo anziché quello di Shanghai.
- Nel browser integrato puoi selezionare elementi o aree e aggiungere commenti
  alla bozza della chat. L'IA può evidenziare temporaneamente un elemento
  osservato senza cliccarlo o inserire testo.
- I progetti supportano più cartelle disponibili, conservate alla riapertura.
  Le nuove chat rispettano la cartella principale scelta; le richieste di
  permesso spiegano perché serve l'accesso e perché le cartelle disponibili non bastano.
- Store e runtime nativi condividono le impostazioni di rete configurate,
  inclusi proxy/PAC e certificati, evitando percorsi di rete separati.

Distribuzione verificata all'epoca: macOS Apple Silicon. Latenza e autenticazione
Google in ambiente aziendale restavano da verificare; le build remote delle
altre piattaforme erano bloccate prima dell'esecuzione.

## 0.8.3

- Collegamento Antigravity Personale / Gemini Enterprise (anteprima), con progetto
  e regione conservati per discovery modelli e chat.
- Gli errori generici ACP dopo callback non sono più classificati automaticamente
  come login mancante; messaggi sicuri senza dettagli sensibili upstream.
- Build locale macOS Apple Silicon. La callback Enterprise sul computer remoto,
  gli account e l’inferenza Google reali restano da verificare.

## 0.8.2

- Google Antigravity è un provider dedicato nelle Impostazioni, con installazione
  verificata del runtime ACP ufficiale, accesso Google e scelta esplicita dei
  modelli restituiti per account. Non è più nascosto sotto Google Gemini.
- Aggiornamento modelli, cambio modello e scollegamento; errori di runtime,
  account, piano e quota distinti. Nessun modello o successo di login inventato.
- Adattatore chat ACP con isolamento account e negazione degli strumenti nativi:
  gli strumenti applicativi mantengono i gate del core Talia.
- Distribuzione locale macOS Apple Silicon, firma ad-hoc, download manuale.
  Account Google, inferenza e strumenti live non ancora qualificati; nessuna
  dichiarazione di parità con Codex/Anthropic. Release e feed precedenti conservati.

## 0.3.0

- Selettore chat in modale con ricerca, provider/account, tariffe API, capacità,
  contesto e distinzione fra input del modello e supporto effettivo dell’app.
- Catalogo OpenRouter aggiornabile con tutte le modalità di output, ricerca
  sull’intero elenco e modelli non adatti alla chat visibili ma non selezionabili.

- Ogni chat conserva provider e versione del modello indipendenti; nuove chat
  e chat di progetto ricevono la scelta della propria bozza.
- Corretto un falso conflitto che impediva il ritorno a Codex con profili legacy
  privi di timestamp opzionali; credenziali e default globali preservati.
- I collegamenti in abbonamento non mostrano importi per richiesta né tariffe API
  nel catalogo. Gli eventuali costi OpenRouter precedenti restano separati.
- Modelli non più disponibili richiedono una scelta esplicita, senza fallback
  silenzioso verso un altro provider. La scelta resta persistita dopo riavvio.


## 0.2.0

- Aggiunto il pulsante Costo nella conversazione con crediti OpenRouter
  effettivamente riportati, dettaglio per modello e registro persistente.
- Distinti costi noti, zero, importi assenti e totali parziali. Le tariffe del
  catalogo non vengono presentate come spesa effettiva.
- Nessuna ricostruzione automatica delle spese precedenti: il riepilogo copre
  solo le richieste registrate. Nessuna conversione valutaria implicita.


## 0.1.1

- Spostati i pulsanti ? delle sette sezioni all’estrema destra della barra,
  come ultima azione dopo gli altri controlli. Contenuti e modali invariati.


## 0.1.0

- Aggiunte guide contestuali tramite pulsante ? accanto ai titoli di
  Connettori, Abilità, Team IA, Auto, Da fare, App e Biblioteca.
- Contenuti specifici in italiano e inglese, esempi dei file di una skill e
  istruzioni per coinvolgere più agenti tramite menzioni @ nella stessa chat.
- Riutilizzata la modale accessibile: chiusura con pulsante/Esc e ripristino
  del focus; apertura singola e nessuna chiamata a modelli o servizi.
- Layout verificato a 900×700; corretto restringimento del titolo Team IA
  che rendeva il pulsante guida coperto dal sottotitolo.


## 0.0.3

- I file credenziali illeggibili, malformati o con schema non supportato non
  vengono trattati come profili vuoti: errore esplicito e avviso in impostazioni,
  modifiche rifiutate e contenuti preservati. Conservati metadati legacy validi.
- Corretta l’autenticazione dei servizi immagini locali senza token: non viene
  più inviato un header costruito dalla stringa `undefined`.
- Verificato il percorso Image Studio con provider HTTP locale, file effettivo,
  pixel/anteprima, esportazione e persistenza dopo riavvio.
- Documentazione progressiva dell’architettura Electron per la futura
  migrazione Tauri/Rust. Nessuna dichiarazione di migrazione completata.


## 0.0.2

- Recupero installazioni estensioni: dialogo nativo di retry/diagnosi/uscita,
  senza aggirare validazione o cancellare le evidenze.
- Verificati in Electron il workflow Video Studio con approvazioni dalla chat,
  esportazione reale e ripresa del rendering dopo arresto forzato.
- Corretti redirect e lifecycle delle risposte di rete in Electron, inclusi
  upload, multipart, streaming e annullamento; credenziali rimosse nei passaggi
  tra origini. Verifica nativa e regressioni: 108 test passati.
- Snapshot sorgente indipendente e versione identica tra runtime, ambiente
  e interfaccia; pubblicazione del puntatore subordinata alla prova della copia.


## 0.0.1 — prima release di prova

Prima release di prova del clone desktop. È un checkpoint utilizzabile per la
valutazione e il feedback; non certifica stabilità né parità funzionale completa
con Orkas. Consultare [la nota della release](docs/release-0.0.1.md) per ambito
e limiti.

Politica: patch per correzioni compatibili, minor per nuove funzioni e cambiamenti
incompatibili documentati prima della 1.0; major per incompatibilità dopo la 1.0.

- Identità applicativa indipendente 0.0.1 e controllo dei manifest sincronizzati.
- Avvio sviluppo/release con profilo e credenziali condivisi.
- Compatibilità mantenuta per agenti e skill bundled verificati.
- Cataloghi estensioni, prompt personali, discovery modelli e stime costi:
  stato e limiti nei documenti di verifica, senza dichiarare parità completa.

## 0.4.0

- Modelli e provider distinti per agente nella stessa chat, con persistenza e ripristino ereditarietà.
- Pannello Agenti e modelli con aggiunta partecipanti, catalogo ricercabile e runtime CLI in sola lettura.
- Modello effettivo sulle nuove risposte e costi API attribuiti per agente, mantenendo il totale e i record legacy.
- Scelta fissata per turno e ripresa dopo riavvio; configurazioni non disponibili falliscono senza fallback.
- Verifica Electron con trasporti locali e profili di test isolati.

## 0.4.1

- Guida Chat dal punto interrogativo all’estrema destra della barra: aggiunta agenti, assegnazioni modello per chat, CLI, risposte e costi.
- Verificati apertura, chiusura, focus e scorrimento della guida in italiano e inglese a 900×700.

## 0.4.2

- Agenti e modelli nella sidebar e nel menu A: della nuova chat, prima del primo messaggio.
- Preparazione senza richieste ai modelli, conservando bozza, destinatari, risorse e allegati.
- Protezioni contro doppio clic, invio concorrente, navigazione e cambio account.
- Pannello centrato e contenuto nella finestra con comandi di aggiunta sempre accessibili.

## 0.4.3

- Pulsante Agenti e modelli direttamente nel compositore della nuova chat, senza dipendere da pannelli laterali.
- Guida aggiornata; verificati configurazione prima dell’invio, bozza/allegati, riavvio e primo modello dal nuovo ingresso.

## 0.5.0

- Chat avanzata configura agenti e modelli in una bozza locale persistente senza creare conversazioni o inviare richieste. Salva e Annulla separati.
- Elenco ricercabile con selezione multipla; destinatari A: indipendenti dalla configurazione.
- Scheda Agenti nella sidebar destra per modificare default, assegnazioni e partecipanti; rimosso il collegamento sinistro.
- Primo invio crea una sola chat con configurazione validata; bozza consumata solo all’accettazione. Recupero esplicito per invii incerti e allegati parzialmente trasferiti.
- Guida aggiornata, catalogo condiviso e controlli di accessibilità/layout.

## 0.5.1

- Chat avanzata e riepilogo spostati fuori dal riquadro del messaggio; riepilogo nascosto quando la configurazione è vuota.
- Sedici preset MCP delle Craft Apps ufficiali, incluso FigCraft, configurabili personalmente nella sezione Connettori.
- Salvataggio del preset disconnesso: installazione CLI e percorsi restano scelte dell’utente; primo avvio soltanto con Connetti.
- Gruppi riutilizzabili in Team IA e salvataggio dei partecipanti come gruppo registrati nel backlog, con ereditarietà del modello della chat come comportamento futuro predefinito.

## 0.6.0

- Totale dei costi API registrati sempre visibile nella chat, anche cambiando il modello predefinito verso un abbonamento.
- Resoconto con subtotali per agente e provider/modello, richieste, token disponibili e cronologia espandibile dei periodi di utilizzo.
- I passaggi A → B → A conservano periodi distinti e costi effettivi, con dettaglio del turno e delle richieste. Aggiornamenti durante il lavoro preservano le espansioni.
- Fatturazione e metadati acquisiti dal runtime della richiesta. Abbonamenti distinti dagli importi API mancanti e dati storici leggibili senza riscrittura.
