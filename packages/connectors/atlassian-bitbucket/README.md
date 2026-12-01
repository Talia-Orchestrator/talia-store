# Bitbucket Cloud

Connector for Bitbucket Cloud (https://api.bitbucket.org), limited to the
selected repository resources. Supports read operations and, behind explicit
confirmation, pull request comments.

## Risorse (campo «Resources»)

Il campo liste di risorse accetta la forma **proprietario/repository** (es.
`PROGETTO/repo`). Ogni voce deve corrispondere a una risorsa consentita:

- l'elemento ha la forma `proprietario/repository` su una sola riga;
- il proprietario è il workspace (username) Bitbucket Cloud;
- una voce non presente tra le risorse consentite produce l'errore
  «risorsa non valida o non tra quelle consentite».

Per Bitbucket Server / Data Center usare il connettore dedicato
`atlassian-bitbucket-datacenter` (indirizzo dell'istanza e `progetto/repository`).

## Configurazione

- Indirizzo (HTTPS): `https://api.bitbucket.org`.
- Token: app password Bitbucket con accesso in lettura ai repository selezionati.
- Scritture: non necessarie per la sola lettura; abilitalo solo per i commenti
  alle pull request (sempre con conferma).

Nessuna credenziale è inclusa nel pacchetto né scritta nei log.
