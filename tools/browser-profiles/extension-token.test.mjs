import test from "node:test";
import assert from "node:assert/strict";
import { takeTokens, extensionEnv, redact } from "./extension-token.mjs";
import { policyFor } from "./settings.mjs";

const a = "a".repeat(43), b = "b".repeat(43);
const policy = policyFor({rows: [
  { alias: "a", kind: "chrome", name: "Profile 3" },
  { alias: "b", kind: "chrome", name: "Default" }
], preferred: "a", strict: false });
const envFor = data => ({ TALIA_MCP_ROW_SECRETS_V1: JSON.stringify(data) });
test("Token riservati alla cartella fissa, isolati dagli altri processi e dalle risposte", () => {
  const env = envFor({"profiles.name:Profile 3": a, "profiles.name:Default": "PLAYWRIGHT_MCP_EXTENSION_TOKEN="+b});
  env.PLAYWRIGHT_MCP_EXTENSION_TOKEN = "unused";
  const tokens = takeTokens(env, policy);
  assert.deepEqual(env, {});
  const p = policy.resolve("a").profile, q = policy.resolve("b").profile;
  assert.deepEqual(extensionEnv(tokens,p,p), {PLAYWRIGHT_MCP_EXTENSION_TOKEN:a});
  assert.deepEqual(extensionEnv(tokens,q,q), {PLAYWRIGHT_MCP_EXTENSION_TOKEN:b});
  for (const other of [undefined, q, {...p,name:""}, {...p,kind:"dedicated"}, {...p,kind:"firefox"}])
    assert.deepEqual(extensionEnv(tokens,other,p), {});
  assert.deepEqual(redact({text:a,more:[b]},tokens),{text:"[redacted]",more:["[redacted]"]});
});
test("Token non valido o destinazione assente senza esposizione del valore", () => {
  for (const bad of [{"profiles.name:Profile 4":a},{"profiles.name:Default":"bad!"},null])
    assert.throws(() => takeTokens(envFor(bad),policy), /^Error: Token Playwright non valido/);
  assert.equal(takeTokens({},policy).size,0);
});
