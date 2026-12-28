import { existsSync } from "node:fs";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { folder, chromeState } from "./platform.mjs";
import { join } from "node:path";
import { mkdir, readdir, readFile } from "node:fs/promises";

const root = join(folder, "Profiles");
const valid = (name) => /^[\p{L}\p{N}][\p{L}\p{N} _-]{0,47}$/u.test(name);
const directory = /^(Default|Profile [0-9]+)$/;
export async function resolveChrome(profile, statePath = chromeState) {
  if (profile.kind !== "chrome") return profile;
  const state = await readFile(statePath, "utf8").then(JSON.parse).catch(() => null);
  const entries = Object.entries(state?.profile?.info_cache ?? {});
  const normalize = value => String(value ?? "").trim().normalize().toLowerCase();
  const matches = entries.filter(([id, entry]) => directory.test(id) &&
    (directory.test(profile.name) ? id === profile.name : normalize(entry.name) === normalize(profile.name)));
  if (matches.length !== 1)
    throw Error("Profilo Chrome assente o ambiguo. Indica la cartella mostrata in chrome://version, ad esempio Profile 1.");
  return { kind: "chrome", name: matches[0][0] };
}
export function argumentsFor(profile, base = root) {
  if (
    profile.kind === "chrome" &&
    /^(Default|Profile [0-9]+)$/.test(profile.name)
  )
    return ["--extension", "--profile-dir-name", profile.name];
  if (["chromium", "firefox"].includes(profile.kind) && valid(profile.name)) {
    const executable = "/Applications/Chromium.app/Contents/MacOS/Chromium";
    const args = [
      "--browser",
      profile.kind,
      "--user-data-dir",
      join(base, ".managed", profile.kind, profile.name),
    ];
    if (profile.kind === "chromium" && existsSync(executable))
      args.push("--executable-path", executable);
    return args;
  }
  if (profile.kind === "dedicated" && valid(profile.name))
    return ["--browser", "chrome", "--user-data-dir", join(base, profile.name)];
  throw Error("Profilo non valido");
}
export async function chooseProfile(signal) {
  await mkdir(root, { recursive: true, mode: 0o700 });
  const names = (await readdir(root, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && valid(d.name))
    .map((d) => d.name)
    .sort();
  const create = "＋ Crea profilo dedicato";
  const existing = "Scegli un profilo Chrome esistente (richiede estensione)";
  async function dialog(items) {
    const { stdout } = await promisify(execFile)(
      "/usr/bin/osascript",
      ["-l", "JavaScript", join(import.meta.dirname, "picker.js"), ...items],
      { signal, timeout: 180000 },
    );
    return stdout.trim();
  }
  const choice = await dialog([
    "Talia",
    ...names.filter((n) => n !== "Talia"),
    create,
    existing,
  ]);
  if (!choice) return null;
  if (choice === existing) {
    const state = JSON.parse(
      await readFile(chromeState, "utf8"),
    );
    const profiles = Object.entries(state.profile?.info_cache ?? {}).filter(
      ([id]) => /^(Default|Profile [0-9]+)$/.test(id),
    );
    if (!profiles.length) throw Error("Nessun profilo Chrome disponibile");
    const labels = profiles.map(
      ([id, p]) =>
        id +
        " · " +
        String(p.name || "Chrome")
          .replace(/[\r\n]/g, " ")
          .trim(),
    );
    const selected = await dialog(labels);
    if (!selected) return null;
    return { kind: "chrome", name: profiles[labels.indexOf(selected)][0] };
  }
  if (choice !== create) return { kind: "dedicated", name: choice };
  const name = await dialog([]);
  if (!name) return null;
  if (name === "Talia") return { kind: "dedicated", name };
  if (!valid(name))
    throw Error(
      "Nome non valido. Usa lettere, numeri, spazi, trattini o underscore.",
    );
  await mkdir(join(root, name), { mode: 0o700 });
  return { kind: "dedicated", name };
}
