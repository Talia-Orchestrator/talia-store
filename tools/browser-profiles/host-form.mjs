import { policyFor } from "./settings.mjs";

// Il contratto del modulo ha precedenza sul file condiviso. Errori espliciti, mai un altro profilo.
export function fromHost(raw) {
  try {
    const {profiles, strict} = JSON.parse(raw);
    const data = {rows: profiles.items, preferred: profiles.default, strict};
    policyFor(data);
    return data;
  } catch {
    throw Error("Configurazione del connettore non valida. Riapri Modifica in Talia.");
  }
}
