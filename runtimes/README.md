# Runtime esterni

Il canale `runtimes/antigravity/<versione>.json` pubblica i metadati per l’installazione automatica dal pannello account di Talia. È separato dal catalogo delle estensioni, che non installa eseguibili. Il software resta sui server Google e si applicano le [condizioni Antigravity](https://antigravity.google/terms/).

Per ogni versione importare i campi identificativi e la distribuzione dal [registro ACP](https://github.com/agentclientprotocol/registry/blob/main/antigravity-acp/agent.json), verificare piattaforme, origine e SHA-256 con `npm test`. Pubblicare un file nuovo senza sovrascrivere le versioni esistenti. Il client vincola il digest del file completo e usa solo URL e checksum, senza eseguire istruzioni dal manifesto.
