import { readSettings, policyFor } from "./settings.mjs";
import { fromHost } from "./host-form.mjs";
const host = process.env.TALIA_MCP_FORM_V1;
const saved = host === undefined ? await readSettings() : fromHost(host);
import { start } from "./server.mjs";
import { profilePolicy } from "./aliases.mjs";
const policy = saved
  ? policyFor(saved)
  : profilePolicy(
      process.env.TALIA_CHROME_PROFILES,
      process.env.TALIA_CHROME_DEFAULT,
      process.env.TALIA_CHROME_REQUIRED,
    );
await start(undefined, undefined, policy);
