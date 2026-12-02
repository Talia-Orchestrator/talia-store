# Connettore Bitbucket — scoperta progetti, aggiunta con `+` e permessi per repo

Stato: **proposta UX + anteprima interattiva simulata** (PR #42, merged su
`origin/main`). Cartella: `docs/bitbucket-resources-ui/ux-discovery-permissions/`.

> **Stato aggiornato (dic. 2026)** — La proposta è stata implementata come
> contratto reale: backend host (`discovery`, permessi per-repo) e frontend
> (`resource-store.js`, chip + selettore) in worktree `bitbucket-discovery-backend-20261202`
> (branch `feature/bitbucket_discovery_backend_20261202`), **non rilasciati**.
> I pacchetti Store (Cloud 1.4.1 / DC 1.3.1) con il campo `discovery` sono in
> questa branch di lavoro (`feature/bitbucket_discovery_store_20261202`), con
> **pubblicazione bloccata dal gate** `scripts/discovery-publish-gate.cjs` finché
> nessuna release host supporta il contratto. Le sezioni sotto descrivono la
> proposta originale; il contratto finale è in `docs/bitbucket-connector-discovery-backend.md`
> (host) e nei `connector.json` dei pacchetti.

## Cosa significa «tag» (dichiarato)

**Adottiamo: i tag = i repo selezionati, mostrati come chip/righe.** Non sono tag Git.
Ogni riga = un repository con permesso proprio. La scoperta non elenca tag Git (non serve
alla configurazione: elencarli sarebbe un sovraccarico non richiesto).

## Flusso in 6 passi (una sola superficie, niente wizard)

1. **Indirizzo base HTTPS** → solo `https://dominio.example.com` (le rotte le aggiunge il runtime).
2. **Token** → campo dedicato, mai nell'indirizzo.
3. **«Scopri progetti e repo»** → con un token valido il modulo interroga Bitbucket e mostra **solo i progetti/repo accessibili**.
4. **Ricerca + `+`** → cerchi per nome, premi `+` sul repo: diventa una riga selezionata.
5. **Permesso per riga** → **Lettura** (default) oppure **Lettura e scrittura (incl. commenti e PR)**.
6. **Salva** → un solo salvataggio finale; blocca **elencando i problemi** (righe invalide, duplicate, token assente).

Le scelte si applicano **subito alla bozza** (nessun Conferma/Scarta per singola riga):
il salvataggio finale è l'unico punto di blocco. Controllo diretto, 2 opzioni, valore
corrente sempre visibile (regola UI del progetto: ≤4 opzioni = controllo diretto).

## Schema della superficie

```
[Connessione]  Indirizzo base  [Token (campo separato)]  [Cloud|Data Center]
               [Scopri progetti e repo]

[Risultati]    [ Cerca… ]                     (paginazione: "mostra altri")
  ▸ IFF            (progetto con accesso)
      • web        [+]
      • api        [+]
  ▸ PAY
      • repo-pagamenti  [+]      →  [+] su repo = aggiungi riga

[Repo selezionati]
  IFF/web    (Lettura ▾ | Lettura e scrittura)  [×]
  PAY/repo-pagamenti  (Lettura ▾)                [×]
  + Aggiungi manuale:  progetto/repo   (Invio)   ← se la discovery non è disponibile

[Riepilogo]  3 risorse · 2 sola lettura · 1 scrittura   [Salva]
```

## Regole di permesso (fail-closed)

- **Default = Lettura** per ogni repo aggiunto (mai scrittura preselezionata).
- **Lettura e scrittura** = scelta esplicita **per repo**, mai globale.
- La scelta in UI **non eleva il token**: il runtime usa solo le operazioni dichiarate
  nel manifest del connettore (`pull_requests`, `commits`, `comment_pull_request`,
  `read_pull_request`). Se il manifest non dichiara scrittura su quella voce, il
  selettore mostra solo Lettura (nessuna promessa impossibile).
- Allowlist fail-closed: una riga con formato non valido **blocca il salvataggio** e
  viene elencata, mai scartata in silenzio.
- **Compatibilità legacy**: le config salvate (una risorsa per riga, senza permesso)
  restano valide e vengono interpretate come **Lettura** (mai alzate di default).
  Persistenza nuova proposta: riga risorsa invariata + permesso in una colonna/coppia
  accanto — il formato esatto di persistenza è decisione dell'host.

## Stati coperti (anteprima interattiva li mostra)

| Stato | Comportamento |
| --- | --- |
| Token 401/403 | «Token non valido o senza permessi» → controlla token e scope, poi riprova |
| TLS/certificato | «Certificato non riconosciuto» → verifica URL/CA (reti aziendali) |
| Rete/timeout | «Server non raggiungibile» → riprova, niente stato falso |
| Zero repo | Stato vuoto chiaro → «aggiungi manualmente» come via alternativa |
| Ricerca senza risultati | «Nessun repo trovato per "…"» |
| Riga duplicata/invalida | Blocco al salvataggio con elenco dei problemi |
| Revoca | `×` sulla riga (immediato); nessuna conferma per singola riga |

## Perché la discovery è il cuore dell'UX

L'utente ha detto: «dopo che carico il token in lettura legge i progetti a cui ha
accesso». È il modo per **non digitare sintassi** (`progetto/repo` a mano è fonte degli
errori visti: `IFF` senza repo, URL intera). La discovery riempie da sola il formato
giusto: `IFF/web`, non `IFF`.

Endpoint verificati su fonti ufficiali Atlassian (dic. 2026):

- **Data Center**: `GET /rest/api/latest/projects` (solo progetti con
  `PROJECT_VIEW`) → `GET /rest/api/latest/projects/{key}/repos`; paginazione
  `start`/`limit` + `isLastPage`/`nextPageStart`. È il contratto pubblicato
  (due passi: `projects.key` → `repos.slug`).
- **Cloud**: `GET /2.0/user/permissions/repositories` è **rimosso**
  (CHANGE-2770 → 404/410). Il contratto pubblicato usa il sostituto documentato
  **`GET /2.0/repositories` con query `role=member`** (elenco dei repository
  visibili al token, scopo `read:repository:bitbucket`); nel manifest la query
  è separata dal percorso: `route:"/2.0/repositories"` + `query:{role:"member"}`.

## Piano d'integrazione nel vero form (fasi)

1. **Fase 1 — Scoperta (sola lettura)**: dopo token valido, bottoni «Scopri progetti»
   e «Scopri repo» che riempiono la lista; nessun cambiamento di salvataggio.
2. **Fase 2 — Riga con permesso**: il wrapper host esistente (`resources-chip-field-host.js`)
   estende il chip con il selettore Lettura/Lettura e scrittura accanto a ogni chip.
3. **Fase 3 — Persistenza + blocco**: salvataggio unico con elenco problemi;
   retrocompatibilità righe senza permesso = Lettura.
4. **Fase 4 (solo se richiesto)**: scrittura effettiva (commenti/PR) nel runtime,
   **dopo** che il manifest e l'allowlist host la coprono per quella risorsa.

## Limiti dichiarati

- **Anteprima ≠ runtime**: `preview.html` è statica e simulata (dati finti, nessuna
  chiamata di rete). Il contratto runtime reale è implementato nell'host e
  **pubblicato nella release 0.18.0** (tag `v0.18.0-main.49.1`, build `46298caa`):
  discovery e permessi per-repo sono disponibili negli host ≥ 0.18.0.
- Rete corporate/istanza reale **non verificabili da qui**; nessuna affermazione di
  accesso dimostrato.
- La **pubblicazione Store** dei pacchetti con `discovery` (Cloud 1.4.1 / DC 1.3.1)
  richiede `minHostVersion == 0.18.0-main.49.1` (build prerelease esatta della
  release host reale; fix 2026-12-02: un minimo stabile 0.18.0 non è soddisfatto
  dal confronto semver dell'app). Gli host precedenti (validator closed-object)
  rifiuterebbero il manifest.

## File consegnati

| File | Ruolo |
| --- | --- |
| `README.md` | Questa proposta (piano + limiti) |
| `preview.html` | Anteprima interattiva simulata del flusso completo (si apre in browser) |

Verifica eseguita:

- `html_preview` desktop (1440×900) e mobile (390×844): **0 errori runtime, 0 overflow,
  0 elementi con contrasto sotto AA, 0 colori hardcoded** (13 token colore).
- **Flusso critico esercitato in browser** (server locale, poi chiuso): token →
  «Scopri progetti e repo» → 5 progetti (DC); apertura IFF → `+` su `web` → riga
  `IFF/web` con **Lettura di default**; cambio in «Lettura e scrittura»; riepilogo
  aggiornato; **Salva** → conferma; simulazione **401/403** → messaggio chiaro;
  aggiunta manuale `IFF` → **bloccata** («Formato progetto/repo»); `IFF/web` →
  aggiunta valida. La preview si apre anche da file, senza server.
- Nessun controllo eseguito su rete reale (anteprima simulata).
