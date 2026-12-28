import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { existingChrome } from "./settings.mjs";

async function dialog(items, signal, alias) {
  const title = "Browser Profiles MCP · " + alias;
  const prompt = "Scegli il profilo Chrome per questa sessione. Serve Playwright Extension nel profilo scelto.";
  const options = { signal, timeout: 120000 };
  if (process.platform === "darwin") {
    const { stdout } = await promisify(execFile)("/usr/bin/osascript",
      ["-l", "JavaScript", join(import.meta.dirname, "picker.js"), "existing-chrome-picker", title, prompt, ...items.map(item => item.label)],
      options);
    const label = stdout.trim();
    return items.find(item => item.label === label)?.id;
  }
  const kde = existsSync("/usr/bin/kdialog");
  if (!kde && !existsSync("/usr/bin/zenity"))
    throw Error("Per scegliere il profilo installa kdialog o zenity, oppure indica la cartella in Modifica.");
  const pairs = items.flatMap(item => [item.id, item.label]);
  try {
    const { stdout } = await promisify(execFile)(kde ? "/usr/bin/kdialog" : "/usr/bin/zenity",
      kde ? ["--title", title, "--menu", prompt, ...pairs]
          : ["--list", "--title", title, "--text", prompt, "--column", "ID", "--column", "Profilo", "--hide-column=1", "--print-column=1", ...pairs],
      options);
    return stdout.trim();
  } catch (error) {
    if (error.code === 1) return null;
    throw error;
  }
}

// L’elenco resta sul computer. All’agente arriva solo l’esito dell’azione.
export async function chooseExisting(alias, signal, list = existingChrome, ask = dialog) {
  const items = await list();
  if (!items.length) throw Error("Nessun profilo Chrome trovato su questo computer.");
  let id;
  try {
    id = await ask(items, signal, alias);
  } catch (error) {
    // Gli errori di execFile possono contenere tutta la lista nei parametri.
    if (signal?.aborted || error.killed) return null;
    throw Error("Impossibile aprire il selettore locale. Su Linux verifica kdialog o zenity. In alternativa indica il profilo in Modifica.");
  }
  if (!id || signal?.aborted) return null;
  if (!items.some(item => item.id === id)) throw Error("Profilo Chrome non disponibile.");
  return { kind: "chrome", name: id };
}
