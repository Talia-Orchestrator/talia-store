import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm, access, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { argumentsFor } from "./profiles.mjs";
import { createServer } from "node:http";
test("Percorsi e profili Chrome", () => {
  assert.deepEqual(argumentsFor({ kind: "chrome", name: "Profile 2" }), [
    "--extension",
    "--profile-dir-name",
    "Profile 2",
  ]);
  for (const name of ["../test", "/tmp", "..", "--flag"])
    assert.throws(() => argumentsFor({ kind: "dedicated", name }));
});
test("Importazione, scoperta e chiusura senza avvio", async () => {
  const client = new Client({ name: "test", version: "1" });
  const config = {
    command: join(import.meta.dirname, "talia-browser-profiles"),
    args: [],
  };
  await client.connect(new StdioClientTransport(config));
  try {
    const { tools } = await client.listTools();
    assert.ok(tools.some((t) => t.name === "browser_change_profile"));
    assert.ok(!tools.some((t) => t.name === "browser_run_code_unsafe"));
    assert.ok(!(await client.callTool({ name: "browser_close" })).isError);
  } finally {
    await client.close();
  }
});
test("Chrome reale con selettore simulato, isolamento, persistenza e annullamento", async () => {
  const root = await mkdtemp(join(tmpdir(), "chrome-mcp-"));
  const http = createServer((req, res) => {
    res.setHeader("content-type", "text/html");
    res.setHeader("Set-Cookie", "probe=ok; Max-Age=3600");
    res.end("<h1>Profilo " + (req.headers.cookie || "vuoto") + "</h1>");
  });
  await new Promise((resolve) => http.listen(0, "127.0.0.1", resolve));
  const url = "http://127.0.0.1:" + http.address().port;
  const client = new Client({ name: "test", version: "1" });
  const source = `import {start} from './server.mjs';const names=[null,'Talia','Altro','Talia'];await start(async()=>{const name=names.shift();return name?{kind:'dedicated',name}:null},${JSON.stringify(root)})`;
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--input-type=module", "-e", source],
      }),
    );
    const call = async (name, args = {}) => {
      const r = await client.callTool({ name, arguments: args });
      const s = r.content.map((c) => c.text).join(" ");
      if (r.isError) throw Error(s);
      return s;
    };
    await assert.rejects(call("browser_navigate", { url }), /annullata/);
    for (const [i, name] of ["Talia", "Altro", "Talia"].entries()) {
      const result = await call("browser_navigate", { url });
      assert.match(result, i === 2 ? /Profilo probe=ok/ : /Profilo vuoto/);
      await access(join(root, name, "Default"));
      await call("browser_change_profile");
    }
  } finally {
    await client.close();
    http.close();
    await rm(root, { recursive: true, force: true, maxRetries: 4 });
  }
});
import { profilePolicy } from "./aliases.mjs";
test("Predefinito, nomi, estensione e rifiuto configurazioni ambigue", () => {
  assert.equal(profilePolicy().resolve().profile.name, "Talia");
  const policy = profilePolicy(
    "social=Tra le Righe; lavoro=chrome:Profile 1",
    "social",
  );
  assert.equal(policy.resolve().profile.name, "Tra le Righe");
  assert.deepEqual(policy.resolve("lavoro").profile, {
    kind: "chrome",
    name: "Profile 1",
  });
  for (const value of ["invalid", "", null, "../x"])
    assert.throws(() => policy.resolve(value));
  for (const list of ["a=X;a=Y", "a=X;b=x", "a=../x", "a=chrome:Bad"])
    assert.throws(() => profilePolicy(list));
  assert.throws(() => profilePolicy("social=Social").resolve());
  assert.throws(() =>
    profilePolicy("social=Social", "social", "yes").resolve(),
  );
});
test("MCP con due profili contemporanei, nessun ripiego e riapertura", async () => {
  const root = await mkdtemp(join(tmpdir(), "chrome-alias-"));
  const client = new Client({ name: "test", version: "1" });
  const source = `import {start} from './server.mjs';import {policyFor} from './settings.mjs';await start(undefined,${JSON.stringify(root)},policyFor({rows:[{alias:'social',name:'Social',kind:'chromium'},{alias:'work',name:'Work',kind:'firefox'}],strict:true,preferred:'social'}))`;
  try {
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--input-type=module", "-e", source],
      }),
    );
    const { tools } = await client.listTools();
    for (const tool of tools) {
      assert.ok(tool.inputSchema.required.includes("profile"));
      assert.deepEqual(tool.inputSchema.properties.profile.enum, [
        "social",
        "work",
      ]);
    }
    const call = async (name, profile, args = {}) => {
      const r = await client.callTool({
        name,
        arguments: { ...args, profile },
      });
      if (r.isError) throw Error(r.content[0].text);
      return JSON.stringify(r.content);
    };
    for (const value of [undefined, "bogus"])
      await assert.rejects(
        call("browser_tabs", value, { action: "list" }),
        /non autorizzato/,
      );
    await Promise.all(
      ["social", "work"].map((profile) =>
        call("browser_navigate", profile, { url: "about:blank#" + profile }),
      ),
    );
    await call("browser_close", "work");
    assert.match(
      await call("browser_tabs", "social", { action: "list" }),
      /#social/,
    );
    await access(join(root, ".managed", "chromium", "Social", "Default"));
    await access(join(root, ".managed", "firefox", "Work", "prefs.js"));
    await call("browser_close", "social");
  } finally {
    await client.close();
    await rm(root, { recursive: true, force: true, maxRetries: 5 });
  }
});
import { policyFor, readSettings, saveSettings } from "./settings.mjs";
import { chromium } from "playwright";
test("Modulo con righe, scelta predefinita, rimozione e salvataggio", async () => {
  const root = await mkdtemp(join(tmpdir(), "browser-form-")),
    file = join(root, "config.json");
  const browser = await chromium.launch({
    executablePath: chromium.executablePath(),
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 946, height: 610 },
      deviceScaleFactor: 1.5,
    });
    await page.setContent(await readFile("form.html", "utf8"));
    await page.exposeFunction("saveProfiles", async (data) => {
      try {
        await saveSettings(data, file);
        return "";
      } catch (e) {
        return e.message;
      }
    });
    await page.exposeFunction("loadChrome", () => [
      { id: "Profile 2", label: "Esempio" },
    ]);
    await page.evaluate(() =>
      window.render(
        {
          rows: [{ alias: "talia", kind: "dedicated", name: "Talia" }],
          preferred: "talia",
          strict: false,
        },
        {},
      ),
    );
    for (const [alias, kind, name] of [
      ["social", "chromium", "Tra le Righe"],
      ["lavoro", "firefox", "Lavoro"],
      ["extra", "chrome", "Profile 2"],
    ]) {
      await page.click("#add");
      const row = page.locator("#rows .grid").last();
      await row.locator("input").first().fill(alias);
      await row.locator("select").first().selectOption(kind);
      const target = row.locator('[aria-label="Profilo"]');
      if (kind === "chrome") await target.selectOption(name);
      else await target.fill(name);
    }
    await page.locator(".remove").last().click();
    await page.locator("input[type=radio]").nth(1).click();
    await page.mouse.move(0, 0);
    await page.evaluate(() => document.activeElement.blur());
    assert.match(await page.locator("#hint").textContent(), /social/);
    if (process.env.PREVIEW_FILE)
      await page.screenshot({ path: process.env.PREVIEW_FILE, fullPage: true });
    await page.evaluate(() => {
      const save = window.saveProfiles;
      window.saveCount = 0;
      window.saveProfiles = async (data) => {
        const message = await save(data);
        window.saveCount++;
        return message;
      };
    });
    await page.click("#save");
    await page.waitForSelector('#status:text("Profili salvati")');
    const data = await readSettings(file);
    assert.equal(policyFor(data).resolve().profile.name, "Tra le Righe");
    assert.equal(data.rows.length, 3);
    await page.click("#strict");
    await page.click("#save");
    await page.waitForFunction(() => document.querySelector("#strict").checked);
    await page.waitForFunction(() => window.saveCount === 2);
    const awaited = await readSettings(file);
    assert.equal(awaited.strict, true);
    assert.throws(() => policyFor(awaited).resolve());
    assert.throws(() =>
      policyFor({ ...data, rows: [...data.rows, data.rows[0]] }),
    );
  } finally {
    await browser.close();
    await rm(root, { recursive: true, force: true });
  }
});
