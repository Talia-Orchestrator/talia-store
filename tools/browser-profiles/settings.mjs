import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { join, dirname } from "node:path";
import { folder, chromeState } from "./platform.mjs";
import { randomUUID } from "node:crypto";
import { argumentsFor } from "./profiles.mjs";
const path = join(folder, "browser-profiles.json");
export const initial = {
  rows: [{ alias: "talia", kind: "dedicated", name: "Talia" }],
  preferred: "talia",
  strict: false,
};
export async function readSettings(file = path) {
  try {
    return JSON.parse(await readFile(file, "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    return null;
  }
}
export function policyFor(data) {
  if (
    !Array.isArray(data?.rows) ||
    !data.rows.length ||
    typeof data.strict !== "boolean"
  )
    throw Error("Aggiungi almeno un profilo.");
  const entries = new Map(),
    used = new Set();
  for (const { alias, kind, name: input } of data.rows) {
    if (typeof alias !== "string" || !/^[a-z][a-z0-9_-]{0,39}$/.test(alias))
      throw Error(
        "Usa un nome breve in minuscolo, senza spazi. Inizia con una lettera.",
      );
    if (entries.has(alias))
      throw Error("Il nome “" + alias + "” è già presente.");
    const choose = kind === "chrome" && input === "";
    const fallback = alias === "talia" && kind === "dedicated" ? "Talia" : alias;
    const name = input === "" && kind !== "chrome" ? fallback : input;
    if (!choose && (typeof name !== "string" || !name.trim() || name.trim() !== name))
      throw Error("Completa il profilo di “" + alias + "”.");
    // I nomi visibili vengono risolti nella cartella locale prima dell’avvio.
    if (kind !== "chrome" || name.length > 48 || /[\\/\x00-\x1f]/.test(name))
      argumentsFor({ kind, name });
    const target = kind + ":" + name.normalize().toLowerCase();
    if (!choose && used.has(target))
      throw Error("Il profilo “" + name + "” è già associato a un nome.");
    used.add(target);
    entries.set(alias, { kind, name });
  }
  if (!entries.has(data.preferred))
    throw Error("Scegli il profilo predefinito.");
  return {
    aliases: [...entries.keys()],
    required: data.strict,
    resolve(value) {
      const key = value === undefined && !data.strict ? data.preferred : value;
      if (!entries.has(key)) throw Error("Profilo assente o non autorizzato.");
      return { key, profile: entries.get(key) };
    },
  };
}
export async function saveSettings(data, file = path) {
  policyFor(data);
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  const tmp = file + "." + randomUUID();
  await writeFile(tmp, JSON.stringify(data, null, 2), {
    flag: "wx",
    mode: 0o600,
  });
  await rename(tmp, file);
}
export async function existingChrome() {
  const state = await readSettings(chromeState);
  return Object.entries(state?.profile?.info_cache ?? {})
    .filter(([id]) => /^(Default|Profile [0-9]+)$/.test(id))
    .map(([id, p]) => ({ id, label: id + " · " + String(p.name || "Chrome").replace(/[\r\n\t]/g, " ").trim() }));
}
export async function dedicatedNames() {
  const { readdir } = await import("node:fs/promises");
  const profiles = join(folder, "Profiles");
  const names = {};
  for (const kind of ["dedicated", "chromium", "firefox"]) {
    const dir =
      kind === "dedicated" ? profiles : join(profiles, ".managed", kind);
    const list = await readdir(dir, { withFileTypes: true }).catch((e) => {
      if (e.code === "ENOENT") return [];
      throw e;
    });
    names[kind] = list
      .filter((d) => d.isDirectory() && !d.name.startsWith("."))
      .map((d) => d.name);
  }
  return names;
}
