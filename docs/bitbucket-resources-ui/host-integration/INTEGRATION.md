# Integrazione nel modulo Connettori — campo Risorse a tag/chip

Stato: worktree `fix/bitbucket-dedupe-corporate` (store, history). **Stato aggiornato
(dic. 2026)**: il wrapper è integrato nel modulo host reale e la **release host
0.18.0** è pubblicata con discovery + selettore per-repo; i pacchetti Store con il
contratto `discovery` sono in `feature/bitbucket_discovery_store_20261202`.
Complementa `../README.md` e `../bitbucket-connector-dedupe.md`: qui si integra
l'editor a tag **come campo del modulo Connettori**, non come demo separata.

## Cosa risolve la richiesta «non possiamo metterla nei connettori?»

La demo separata (`../demo.html`) serviva solo a mostrare il componente. Questa
cartella aggiunge il **wrapper host** che monta il componente al posto del campo
di testo riga-per-riga, mantenendo la **serializzazione delle configurazioni
salvate** (una risorsa per riga) e quindi nessuna migrazione.

| File | Ruolo |
| --- | --- |
| `resources-chip-field-host.js` | Wrapper host: monta `chip-editor.js` col contratto di serializzazione del modulo Connettori. Pure functions testabili in Node. |
| `config-form-preview.html` | Anteprima **del modulo integrato** (cornice Connettore + URL + campo Risorse montato + persiste riga-per-riga + placeholder token). Self-contained (moduli inlined) → si apre da file o servita in locale. |

## Contratto di integrazione

- **Value salvato** = stringa `una risorsa per riga` (identica al campo text
  attuale). `parseSaved()` ricostruisce i tag; `getText()` produce la stringa da
  persistere. Configurazioni salvate restano valide senza migrazione.
- **`parseSaved` non scarta voci invalide**: le preserva e le segnala, così
  l'utente vede cosa correggere (perdita silenziosa = vietata).
- **Point d'appoggio (host)**: il modulo Connectors renderizza il campo
  `Resources` per `scope === 'repository'` come righe di testo. Qui il
  replacement avviene sul nodo del campo: `mount(target, { value, mode, onChange })`.
  Cambiare la modalità Cloud ⇄ Data Center ri-valida i tag (una voce in formato
  errato viene marcata, non scartata).

## Boundary di sicurezza (non modificabile)

- **Credenziali e allowlist restano dell'host**: il wrapper non legge né modifica
  token e non allarga permessi.
- L'appartenenza a una risorsa **consentita** resta dell'host
  (`connector_resource_outside_scope` → «risorsa non valida o non tra quelle
  consentite»): qui si verifica **solo la sintassi locale** (`isSyntaxValid`),
  mai la allowlist.
- Cloud = `proprietario/repository`; Data Center = `progetto/repository`. La sola
  **chiave di progetto non è una risorsa valida**.
- Il wrapper non invia né salva: espone `getText()/getValue()/setValue()/
  validate()`.

## Verifica

Test deterministica dei soli pure function (no DOM):

```sh
node --test tests/bitbucket-resources-host.test.cjs        # nuovi test integration
node --test tests/store.test.cjs                            # suite store (16/16)
```

Anteprima integrata:

- Apri `docs/bitbucket-resources-ui/host-integration/config-form-preview.html`
  (self-contained) oppure, se il server locale è attivo:
  `http://127.0.0.1:8745/host-integration/config-form-preview.html`.
- I tag Cloud (`acme-mobile/app`) si vedono; incollare/caricare una config salvata
  aggiorna il campo e il valore persistito riga-per-riga.

## Limiti dichiarati

- **È una anteprima locale del modulo integrato, non il runtime Talia**: l'host
  vero (`src/main/features/connectors/*`, `src/renderer/modules/resource-store.js`)
  non è presente in questo workspace, quindi il mount sul form reale non è stato
  eseguito né verificato a runtime; il codice è fornito e verificato in isolamento.
- Il token e la verify «risorsa consentita» restano dell'host (niente bypass).
- Rete aziendale e istanza reale non verificabili da qui.
- La fusione dei due connettori resta un requisito separato (vedi
  `../bitbucket-connector-dedupe.md`), non risolto da questo lavoro.