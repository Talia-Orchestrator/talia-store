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
    command: join(import.meta.dirname, "talia-chrome-profiles"),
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
  const source = `import {start} from './server.mjs';import {profilePolicy} from './aliases.mjs';await start(undefined,${JSON.stringify(root)},profilePolicy('social=Social;work=Work'))`;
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
    await access(join(root, "Social", "Default"));
    await access(join(root, "Work", "Default"));
    await call("browser_close", "social");
  } finally {
    await client.close();
    await rm(root, { recursive: true, force: true, maxRetries: 5 });
  }
});
