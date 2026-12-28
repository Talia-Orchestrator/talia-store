import { start } from "./server.mjs";
import { profilePolicy } from "./aliases.mjs";
const policy = profilePolicy(
  process.env.TALIA_CHROME_PROFILES,
  process.env.TALIA_CHROME_DEFAULT,
  process.env.TALIA_CHROME_REQUIRED,
);
await start(undefined, undefined, policy);
