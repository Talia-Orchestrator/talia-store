import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import { rm } from "node:fs/promises";
import { argumentsFor } from "./profiles.mjs";
import { folder } from "./platform.mjs";
import { homedir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const command = process.platform === "win32"
  ? join(folder, "bin", "talia-browser-profiles.cmd")
  : join(homedir(), ".local/bin/talia-browser-profiles");
const server = createServer((req, res) => {
  res.setHeader("Content-Type", "text/html");
  res.end("<h1>Test Talia OK</h1>");
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
try {
  for (const kind of ["dedicated", "chromium", "firefox"]) {
    const profile = { alias: "probe", name: "Probe-" + randomUUID(), kind };
    const client = new Client({ name: "probe", version: "1" });
    try {
      await client.connect(new StdioClientTransport({
        command, env: { TALIA_MCP_FORM_V1: JSON.stringify({
          profiles: { items: [profile], default: "probe" }, strict: false,
        }) },
      }));
      console.log(process.platform, kind, client.getServerVersion(), (await client.listTools()).tools.length);
      const result = await client.callTool({ name: "browser_navigate",
        arguments: { url: "http://127.0.0.1:" + server.address().port } });
      if (result.isError) console.error(JSON.stringify(result.content).slice(0, 1600));
      assert.match(JSON.stringify(result.content), /Test Talia OK/);
      console.log("Navigazione verificata", kind);
      const closed = await client.callTool({ name: "browser_close", arguments: {} });
      assert.ok(!closed.isError);
    } finally {
      await client.close();
      const args = argumentsFor(profile);
      const root = args[args.indexOf("--user-data-dir") + 1];
      try {
        await rm(root, { recursive: true, force: true, maxRetries: 6 });
      } catch (error) {
        console.error(kind, error.code);
        process.exitCode = 1;
      }
    }
  }
} finally {
  server.close();
}
