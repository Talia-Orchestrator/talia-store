# Rimozione dei riferimenti CLI dalla vetrina

Su richiesta esplicita del maintainer, il catalogo non pubblica più
`talia-connectors/dingtalk`, `talia-connectors/feishu` e `talia-connectors/wecom`.
Gli altri connettori restano invariati. Il filtro condiviso da build e
validazione impedisce che una rigenerazione ripubblichi i tre riferimenti.

**Comunicazione** resta il raggruppamento della lista, ora vuoto.
Non viene rimossa né introdotta alcuna categoria tecnica: il catalogo non
definisce questa tassonomia per i connettori e l'indice categorie riguarda
agenti e skill.

Sorgenti e artifact storici restano disponibili: il delisting non disinstalla
risorse esistenti e non cambia il contratto dei client precedenti.
Il sito non contiene una seconda lista dei tre connettori da aggiornare.

Per annullare il delisting, ripristinare il filtro precedente e i test,
rigenerare il catalogo e i due indici e firmare nuovamente tutti gli envelope.
Per un rollback immediato, ripristinare insieme catalogo, indici e relative
firme dal commit precedente, mantenendo gli artifact storici.
