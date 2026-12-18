# Jira Cloud e Data Center

Apri [Jira per SDK HTTP v2](../examples/connector-sdk-v2/jira.json) nell’editor JSON di Talia. Prova l’anteprima e installa la copia locale. Il profilo usa le operazioni del connettore Jira 1.2.0 e aggiunge aiuti in italiano e inglese. La sorgente pubblicata resta invariata. L’host con supporto ai progetti mostra la tabella anche al pacchetto esistente. Una copia locale ha credenziali separate.

1. Per Cloud usa la base HTTPS del sito, email e token API compatibile con il sito. Per Data Center includi il percorso di contesto e scegli PAT / Bearer per il token personale.
2. **Verifica e carica progetti** legge l’elenco, inclusi i metadati dei progetti esclusi necessari alla configurazione. Il test non verifica la scrittura. Cerca per nome, chiave o ID nei risultati caricati.
3. Scegli la lettura di tutti i progetti visibili al token, anche futuri, con eventuali esclusioni, oppure abilita solo i progetti scelti. Abilita la scrittura solo dove vuoi creare ticket. Salva. Ogni creazione richiede conferma.
4. Le regole usano la chiave corrente. Dopo una rinomina controlla le eccezioni. Per un perimetro stabile usa solo i progetti scelti. Prima di esportare lo ZIP verifica i testi e le costanti del documento. Account e permessi locali restano sul dispositivo.

## English

Open the [HTTP SDK v2 example](../examples/connector-sdk-v2/jira.json) in the JSON editor. Preview and install a local copy. Use your HTTPS site, email and site-compatible API token on Cloud. Include the context path and select PAT / Bearer for a personal token on Data Center.

**Test and load projects** reads directory metadata, including excluded projects for configuration. Search loaded rows by name, key or ID. Choose all token-visible projects including future ones with exclusions, or selected projects only. Enable creation per project and save. Each issue requires confirmation and Jira permissions. Review key-based rules after renames. Check all constants before exporting the ZIP.

## Derivare un modello SDK da un pacchetto HTTP

Il convertitore generico usa il packer locale per verificare la sorgente. Emette il nome e il manifesto HTTP nel formato SDK v2. Non richiede il Core. Per preparare un modello che esponga solo operazioni GET esegui

```sh
node tools/connector-template.cjs packages/connectors/atlassian-jira --read-only > jira-read.json
```

Ometti `--read-only` per conservare le operazioni scrivibili. Prima di importare il JSON verifica le costanti, aggiorna gli aiuti per la variante e scegli un ID distinto per installare due copie. Il filtro elimina le operazioni diverse da GET e gli aiuti dedicati alla scrittura. Non può riconoscere informazioni private inserite nei testi liberi o nelle rotte.
