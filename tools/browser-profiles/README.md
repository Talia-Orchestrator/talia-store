# Browser Profiles MCP · programma locale 0.3.4

Il connettore dello Store 0.3.4 configura il programma. Installa questo programma su ogni computer che deve aprire un browser. Richiede Node.js 22.16 o successivo e npm. Usa il terminale del desktop con lo stesso utente di Talia, senza sudo.

## Quando serve Playwright Extension?

**Solo per Chrome esistente.** Se vuoi ritrovare gli accessi e le sessioni che hai già in Chrome, segui questi passaggi.

1. In Chrome passa al profilo che vuoi usare. Apri la [pagina ufficiale di Playwright Extension](https://chromewebstore.google.com/detail/playwright-extension/mmlmfjhmonkocbjadbfplnigmagldckm) e installa l’estensione in quel profilo. Ripeti per ogni profilo esistente che vuoi collegare.
2. In Talia scegli **Chrome esistente**. Nel menu **Profilo** seleziona il nome e la cartella, ad esempio “Lavoro · Profile 3”. Talia legge solo i nomi e gli identificativi locali da Chrome. Salva e riconnetti per riutilizzare la scelta. Il nome nel progetto rimane l’alias da usare in chat.
3. Per decidere a ogni sessione scegli **Scegli alla prima azione**. Per questa opzione su Linux serve KDialog o Zenity. Se il profilo non compare, verifica che sia disponibile su questo computer e riapri Modifica. Autorizza la connessione in Chrome solo nel profilo previsto.

**Chrome dedicato, Chromium e Firefox funzionano senza estensione.** Usano profili separati. Assegnare lo stesso nome di un profilo personale non ne importa gli accessi.

## Linux e macOS

Dalla radice del repository talia-store esegui

```sh
cd tools/browser-profiles
npm run setup
```

Il comando reinstalla le dipendenze dal lockfile, prova la connessione MCP senza aprire un browser e crea o aggiorna il proprio comando in `~/.local/bin`. Conserva la cartella del repository. Se il programma esiste già e proviene da un'altra installazione, il comando si ferma senza sovrascriverlo.

In Talia apri **Connettori → Browser Profiles MCP → Modifica**. Incolla nel percorso del programma il percorso assoluto stampato alla fine di setup. Salva e connetti. Non copiare il percorso di un altro computer.

- **Chrome** richiede Google Chrome installato. Per un profilo esistente serve anche Playwright Extension.
- **Chromium e Firefox** richiedono i browser gestiti. Nella stessa cartella esegui `npx playwright install --no-shell chromium firefox`. Su Linux, se mancano librerie di sistema, consulta i requisiti Playwright per la tua distribuzione.
- **Linux** usa `~/.local/share/talia-browser-mcp` per i profili dedicati e la configurazione locale. Il programma di avvio conserva i riferimenti alla sessione grafica del terminale di installazione, inclusi DISPLAY e il percorso di XAUTHORITY se presenti. Non copia il contenuto del file. Se cambi sessione grafica, percorso del repository o installazione Node, ripeti il setup. Configura i profili direttamente in Talia. Il selettore esterno .command è per macOS.

La verifica MCP conferma la disponibilità degli strumenti. Per provare anche il browser apri una pagina con il profilo scelto.
