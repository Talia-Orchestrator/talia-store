# Bitbucket Data Center / Server

Connector for Bitbucket Data Center e Server (istanza aziendale), limitato ai
repository selezionati. Supporta letture e, dietro conferma esplicita, commenti
alle pull request con **permessi per repository**.

## Risorse (campo «Resources»)

Il campo liste di risorse accetta la forma **progetto/repository** (es.
`PROGETTO/repo`). Ogni voce deve corrispondere a una risorsa consentita:

- l'elemento ha la forma `progetto/repository` su una sola riga;
- il progetto è il tasto di progetto Bitbucket Data Center / Server;
- una voce non presente tra le risorse consentite produce l'errore
  «risorsa non valida o non tra quelle consentite».

Per Bitbucket Cloud usare il connettore `atlassian-bitbucket` (indirizzo
`https://api.bitbucket.org` e `proprietario/repository`).

## Discovery dei repository (1.3.1)

Con un token valido il connettore **scopre i repository accessibili** in due
passi: `GET /rest/api/latest/projects` (progetti visibili) quindi
`GET /rest/api/latest/projects/{key}/repos` (repository del progetto;
paginazione Data Center `nextPageStart`, limitata e delimitata dal runtime).
Le voci sono `progetto/repository` e possono essere aggiunte al campo Risorse
dal selettore. Se la discovery non è disponibile (host precedente al contratto
`discovery`), il campo resta un elenco di righe da compilare a mano.

## Permessi per repository

- **Default = Lettura** per ogni repository aggiunto.
- **Lettura e scrittura** (commenti alle pull request, sempre con conferma) è
  una scelta **esplicita per repository**, mai globale.
- Gli host precedenti al contratto per-repo vedono il connettore in **sola
  lettura** (fail-closed: nessuna elevazione implicita delle configurazioni
  esistenti).

## Configurazione

- Indirizzo (HTTPS): base dell'istanza Bitbucket Data Center / Server (es.
  `https://bitbucket.acme.com`), senza credenziali nell'indirizzo.
- Token: PAT Bitbucket Data Center / Server con accesso in lettura ai
  repository selezionati (senza email); non disattivare la verifica TLS del
  certificato proxy, usare i certificati CA dell'azienda.
- Scritture: non necessarie per la sola lettura; abilitalo solo per i commenti
  alle pull request (sempre con conferma).

Nessuna credenziale è inclusa nel pacchetto né scritta nei log.
