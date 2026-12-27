'use strict';

const path = require('node:path');

// I pacchetti storici restano disponibili come artifact, mentre le nuove
// connessioni Atlassian indipendenti sostituiscono le schede non supportate.
// I tre riferimenti CLI sono rimossi dalla vetrina su richiesta del maintainer.
function includeConnectorPackage(directory) {
  return !['atlassian', 'bitbucket', 'dingtalk', 'feishu', 'wecom'].includes(path.basename(directory));
}

module.exports = { includeConnectorPackage };
