import { displayEnv, folder } from "./platform.mjs";
import { mkdir, readFile, writeFile, lstat, rename, rm } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const windows = process.platform === "win32";
const dir = windows ? join(folder, "bin") : join(homedir(), ".local", "bin");
const suffix = windows ? ".cmd" : "";
const target = join(dir, "talia-browser-profiles" + suffix);
const marker = windows ? "@echo off\r\nrem Talia Browser Profiles MCP launcher v1\r\n" : "#!/bin/sh\n# Talia Browser Profiles MCP launcher v1\n";
const quote = value => "'" + value.replaceAll("'", "'\\''") + "'";

// Usa lo stesso Node dell'installazione anche quando il desktop ha un PATH ridotto.
async function install() {
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const stat = await lstat(target).catch(error => {
    if (error.code !== "ENOENT") throw error;
  });
  if (stat && (!stat.isFile() || !(await readFile(target, "utf8")).startsWith(marker)))
    throw Error("Comando già presente, lasciato invariato: " + target);
  const temp = target + "." + randomUUID() + suffix;
  // L'installazione avviene dal terminale della sessione grafica dell'utente.
  const display = displayEnv();
  if (process.platform === "linux" && !display.DISPLAY && !display.WAYLAND_DISPLAY)
    console.warn("Sessione grafica assente. Ripeti npm run setup dal terminale del desktop prima di navigare.");
  const exports = Object.entries(display)
    .map(([key, value]) => 'if [ -z "$' + key + '" ]; then export ' + key + '=' + quote(value) + '; fi\n')
    .join("");
  const batchPath = value => '"' + value.replaceAll("%", "%%") + '"';
  const script = windows
    ? marker + "setlocal DisableDelayedExpansion\r\nchcp 65001 >nul\r\n" +
      batchPath(process.execPath) + " " + batchPath(join(import.meta.dirname, "main.mjs")) + "\r\n"
    : marker + exports + 'cd ' + quote(import.meta.dirname) + ' || exit 1\nexec ' +
    quote(process.execPath) + ' main.mjs "$@"\n';
  await writeFile(temp, script, { flag: "wx", mode: 0o700 });
  const client = new Client({ name: "launcher-check", version: "1" });
  try {
    await client.connect(new StdioClientTransport({
      command: temp,
      env: { TALIA_MCP_FORM_V1: JSON.stringify({
        profiles: { items: [{ alias: "talia", name: "Talia", kind: "dedicated" }], default: "talia" },
        strict: false,
      }) },
    }));
    const { tools } = await client.listTools();
    if (!tools.some(t => t.name === "browser_change_profile")) throw Error("Strumenti MCP mancanti.");
    await client.close();
    await rename(temp, target);
    console.log("Connessione MCP verificata con %d strumenti.", tools.length);
    console.log("Percorso del programma da usare in Talia:\n" + target);
  } finally {
    await client.close().finally(() => rm(temp, { force: true }));
  }
}
install().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
