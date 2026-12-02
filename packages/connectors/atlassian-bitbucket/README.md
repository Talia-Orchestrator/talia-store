# Bitbucket Cloud

Connector for Bitbucket Cloud (https://api.bitbucket.org), limited to the
selected repository resources. Supports read operations and, behind explicit
confirmation, pull request comments with **per-repository permissions**.

## Risorse (campo «Resources»)

Il campo liste di risorse accetta la forma **proprietario/repository** (es.
`PROGETTO/repo`). Ogni voce deve corrispondere a una risorsa consentita:

- l'elemento ha la forma `proprietario/repository` su una sola riga;
- il proprietario è il workspace (username) Bitbucket Cloud;
- una voce non presente tra le risorse consentite produce l'errore
  «risorsa non valida o non tra quelle consentite».

Per Bitbucket Server / Data Center usare il connettore dedicato
`atlassian-bitbucket-datacenter` (indirizzo dell'istanza e `progetto/repository`).

## Discovery dei repository (1.4.0)

Con un token valido il connettore **scopre i repository accessibili** via
`GET /2.0/repositories?role=member` (solo i repository visibili al token,
nessuna elevazione oltre il token; paginazione Cloud `next`, limitata e
delimitata dal runtime). Le voci sono `proprietario/repository` e possono
essere aggiunte al campo Risorse dal selettore. Se la discovery non è
disponibile (host precedente al contratto `discovery`), il campo resta un
elenco di righe da compilare a mano.

## Permessi per repository

- **Default = Lettura** per ogni repository aggiunto.
- **Lettura e scrittura** (commenti alle pull request, sempre con conferma) è
  una scelta **esplicita per repository**, mai globale.
- Gli host precedenti al contratto per-repo vedono il connettore in **sola
  lettura** (fail-closed: nessuna elevazione implicita delle configurazioni
  esistenti).

## Configurazione

- Indirizzo (HTTPS): `https://api.bitbucket.org`.
- Token: app password Bitbucket con accesso in lettura ai repository selezionati.
- Scritture: non necessarie per la sola lettura; abilitalo solo per i commenti
  alle pull request (sempre con conferma).

Nessuna credenziale è inclusa nel pacchetto né scritta nei log.
