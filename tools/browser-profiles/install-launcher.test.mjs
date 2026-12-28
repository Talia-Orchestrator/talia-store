import { test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { mkdtemp, rm, writeFile, readFile, symlink, unlink } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

test("Installazione ripetibile, comando esistente e link protetti", { skip: process.platform === "win32" }, async () => {
  const home = await mkdtemp(join(tmpdir(), "Talia d'uso "));
  const target = join(home, ".local/bin/talia-browser-profiles");
  const run = () => promisify(execFile)(process.execPath, [join(import.meta.dirname, "install-launcher.mjs")],
    { cwd: home, env: { HOME: home, PATH: "/usr/bin:/bin" }, timeout: 30000 });
  try {
    assert.ok((await run()).stdout.includes(target));
    await run();
    await writeFile(target, "personalizzato");
    await assert.rejects(run, /lasciato invariato/);
    assert.equal(await readFile(target, "utf8"), "personalizzato");
    await unlink(target);
    await symlink("inesistente", target);
    await assert.rejects(run, /lasciato invariato/);
  } finally {
    await rm(home, { recursive: true, force: true });
  }
});

import { pathsFor, displayEnv } from "./platform.mjs";
test("Linux usa i percorsi utente e inoltra solo la sessione grafica", () => {
  assert.deepEqual(pathsFor("linux", "/home/test"), {
    folder: "/home/test/.local/share/talia-browser-mcp",
    chromeState: "/home/test/.config/google-chrome/Local State",
  });
  const session = { DISPLAY: ":1", XAUTHORITY: "/tmp/X auth", WAYLAND_DISPLAY: "wayland-0", XDG_RUNTIME_DIR: "/run/user/1000" };
  assert.deepEqual(displayEnv("linux", { ...session, TOKEN: "secret", TALIA_MCP_FORM_V1: "{}" }), session);
  assert.deepEqual(displayEnv("darwin", session), {});
});

import { resolveChrome, argumentsFor } from "./profiles.mjs";
import { policyFor } from "./settings.mjs";
test("Un nome Chrome esistente seleziona la cartella esatta senza creare un profilo dedicato", async () => {
  const dir = await mkdtemp(join(tmpdir(), "state-"));
  const file = join(dir, "Local State");
  const info_cache = { Default: {name: "Privato"}, "Profile 3": {name: "Lavoro"} };
  const save = () => writeFile(file, JSON.stringify({profile:{ info_cache }}));
  try {
    await save();
    const policy = policyFor({rows:[{alias:"social",kind:"chrome",name:"lavoro"}],preferred:"social",strict:false});
    const {profile} = policy.resolve("social");
    assert.deepEqual(argumentsFor(await resolveChrome(profile,file)), ["--extension","--profile-dir-name","Profile 3"]);
    await assert.rejects(resolveChrome({...profile,name:"Profile 9"},file), /assente/);
    info_cache.Default.name = "Lavoro";
    await save();
    await assert.rejects(resolveChrome(profile,file), /ambiguo/);
    assert.equal((await resolveChrome({...profile,name:"Profile 3"},file)).name,"Profile 3");
  } finally { await rm(dir,{recursive:true,force:true}); }
});
