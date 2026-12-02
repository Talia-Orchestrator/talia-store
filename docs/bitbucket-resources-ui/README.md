# Risorse Bitbucket come tag — componente e demo

Stato: worktree `fix/bitbucket-dedupe-corporate` (store, history). **Stato aggiornato
(dic. 2026)**: il componente è montato nel modulo host reale e la **release host
0.18.0** (tag `v0.18.0-main.49.1`, build `46298caa`) è pubblicata con discovery e
permessi per-repo; i pacchetti Store Cloud 1.4.1 / DC 1.3.1 con `discovery` e
permessi per-repo dichiarano `minHostVersion = 0.18.0-main.49.1` (build prerelease
esatta della release pubblicata; fix 2026-12-02, vedi
`docs/bitbucket-connector-discovery-store.md` §8).
Questa nota accompagna [bitbucket-connector-dedupe.md](../bitbucket-connector-dedupe.md)
e risponde alla richiesta: «hai migliorato la UI/UX? gli oggetti dovrebbero essere tag».

## Relazione con il deliverable precedente

Il report precedente aveva migliorato la **guida testuale** (`field_help`) e il
**packer**, non la UI del campo Risorse. La verifica qui sotto lo conferma:
- `connector.json` 1.3.0 / 1.2.0 contenevano solo `field_help` (testo) e nessun
  componente nuovo;
- il modulo host delle Risorse resta un campo di testo riga-per-riga;
- non esisteva un editor a tag per queste risorse.

Questa consegna aggiunge l'**editor a tag** come componente separato e
riusabile, con validazione sintattica fail-closed, demo HTML e test.

## Perché non è un semplice «restyling»

Il valore è nella rappresentazione **una voce = un tag**: l'utente vede subito
cosa ha già inserito, può rimuoverlo con un clic e riceve un errore spiegato se
il formato è sbagliato (il caso della rete aziendale). È un cambiamento di
semantica del campo Risorse, non solo di colore.

## Cosa è stato implementato

File (nella cartella `docs/bitbucket-resources-ui/`):

| File | Ruolo |
| --- | --- |
| `chip-editor-core.js` | Validazione sintattica pura (Cloud e Data Center), senza DOM. CommonJS + browser. |
| `chip-editor.js` | Componente UI a tag (chip): aggiunta/rimozione immediata, paste multiplo, Backspace, errore spiegato, cambio modalità Cloud↔DC. |
| `chip-editor.css` | Stile coerente con il tema: fondo caldo `#fffefa`, focus `#d79b31`, bordi `#e4e1d8`. |
| `demo.html` | Pagina HTML statica che mostra il componente in azione. |
| `host-integration/resources-chip-field-host.js` | **Wrapper host**: monta il componente come campo del modulo Connettori (scope `repository`), mantenendo la serializzazione riga-per-riga delle config salvate. Pure functions testabili in Node. |
| `host-integration/config-form-preview.html` | **Anteprima del modulo integrato** (non la demo separata): cornice Connettore + URL + campo Risorse montato + valore persistito riga-per-riga + placeholder token. |
| `host-integration/INTEGRATION.md` | Contratto di integrazione, boundary di sicurezza e verifica. |

Contratto/regole:

- **Formato Cloud**: `proprietario/repository` (workspace = proprietario).
- **Formato DC/Server**: `progetto/repository` (chiave progetto = progetto).
- **Una voce per riga = un tag**. Niente `https://`, niente spazi, una sola barra.
- La sola **chiave di progetto non è una risorsa valida** per DC: serve `progetto/repository`.
- **Allowlist**: il componente **non** verifica l'appartenenza alle risorse
  consentite: quella resta dell'host (`connector_resource_outside_scope` →
  «risorsa non valida o non tra quelle consentite»).
- Il componente **non invia né salva nulla**: espone `getValue()/setValue()/
  validate()` per l'integrazione host.
- **Accessibilità**: `role=list/listitem`, errori con `role=alert`, focus
  visibile `#d79b31`, aggiunta da tastiera (Invio, virgola, punto-e-virgola),
  Backspace su campo vuoto per rimuovere l'ultimo tag, etichette ARIA per i bottoni.

## Come verificarlo

1. Apri `docs/bitbucket-resources-ui/demo.html` nel browser.
2. Digitare `acme-mobile/app` → Invio → tag aggiunto.
3. Provare `PROGETTO/repo` in modalità Cloud → valido (workspace possibile);
   in modalità DC → valido (chiave progetto + repo).
4. Provare `PAY` in modalità DC → errore «Formato Data Center / Server: ... Manca la barra».
5. Provare un URL incollato → errore «senza https://».
6. Cambiare modalità → i tag già presenti vengono ricontrollati.

Test deterministici:

```sh
node --test --test-name-pattern "Bitbucket resources" tests/store.test.cjs
node --test tests/store.test.cjs       # 16/16 pass
```

Il test scrive anche un **round-trip** dei due manifest Bitbucket con il packer,
quindi la guida `field_help` aggiornata resta pubblicabile.

### Verifica preview (eseguita)

- Preview browser sulla `demo.html` (desktop 1440×900): **0 errori runtime,
  0 elementi con contrasto sotto AA, 15 token colore, 0 colori hardcoded nel
  componente**; 7 elementi focusabili con sequenza Tab: modalità → rimozione
  dei due tag → input → Aggiungi → Copia elenco.
- Chrome headless (`--dump-dom`) sul file: 2 chip con testo `acme-mobile/app`
  e `acme-mobile/api`, 1 input, 1 bottone Aggiungi, 1 Copia elenco, 2 opzioni
  modalità, ruoli `list/listitem/alert/status/radiogroup` presenti.
- I due warning «standalone field produced no observable outcome» riguardano
  la digitazione in un campo senza submit: comportamento atteso, non un errore.

L'analisi visiva vera (pixel) non è stata eseguita da qui: la verifica è basata
sul DOM e sui controlli automatici, non su screenshot interpretati.

## Aggiornamenti ai manifest

`packages/connectors/atlassian-bitbucket/connector.json` e
`packages/connectors/atlassian-bitbucket-datacenter/connector.json`:
- guida `resources` riscritta: «una voce per riga — ogni riga è un tag»,
  esempio corretto distinto (Cloud `acme-mobile/app`, DC `PAY/repo-pagamenti`);
- il campo `field_help` è già accettato dal packer (correzione precedente) e
  con questi aggiornamenti passa il round-trip.

## Anteprima integrata nel modulo Connettori

La richiesta «non possiamo metterla nei connettori?» è affrontata in
`host-integration/`:

- **`host-integration/config-form-preview.html`** — anteprima del **modulo
  integrato**: cornice del Connettore + campo Risorse montato tramite il wrapper
  + valore persistito riga-per-riga + placeholder token. Apri nel browser.
- **`host-integration/resources-chip-field-host.js`** — wrapper host: monta il
  componente al posto del campo di testo riga-per-riga, mantenendo la stessa
  serializzazione (`una risorsa per riga`) delle configurazioni salvate → nessuna
  migrazione. `parseSaved` non scarta voci invalide (le segnala).
- **`host-integration/INTEGRATION.md`** — contratto, bound di sicurezza e verifica.

Test integration (no DOM):

```sh
node --test tests/bitbucket-resources-host.test.cjs
```

> **Demo ≠ runtime host**: l'anteprima integrata è una replica locale del
> modulo, non il runtime Talia (il vero modulo host non è in questo workspace).
> Il mount sul form reale resta il passo d'integrazione host, da eseguire lì con
> i contratti `src/main/features/connectors/*` e `src/renderer/modules/resource-store.js`.

## Limiti dichiarati

- **Demo ≠ runtime host**: la demo è statica e ispezionabile; l'integrazione
  nel modulo host non è stata fatta (contratto app/host non letto da qui, e
  nessuna verifica possibile sul network aziendale).
- La verifica «risorsa consentita» è **solo dell'host**: il componente non
  allarga alcun permesso e non bypassa nulla.
- Il **gate sintattico** qui è una soglia prudente di formato, non una
  sostituzione dell'allowlist host.
- La **fusione dei due connettori** in una voce resta un cambiamento di
  contratto host, non risolto da questo lavoro.
