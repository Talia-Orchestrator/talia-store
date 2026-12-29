// Il processo padre non deve passare il dizionario ai selettori o ai browser.
export function takeTokens(env, policy) {
  const raw = env.TALIA_MCP_ROW_SECRETS_V1;
  delete env.TALIA_MCP_ROW_SECRETS_V1;
  delete env.PLAYWRIGHT_MCP_EXTENSION_TOKEN;
  const tokens = new Map();
  if (raw === undefined) return tokens;
  try {
    const data = JSON.parse(raw);
    if (!data || Array.isArray(data) || typeof data !== "object") throw Error();
    const ids = new Set(policy.aliases.map(alias => policy.resolve(alias).profile)
      .filter(p => p.kind === "chrome").map(p => p.name));
    for (const [key, value] of Object.entries(data)) {
      const id = /^profiles\.name:(Default|Profile [0-9]+)$/.exec(key)?.[1];
      if (!id || !ids.has(id) || typeof value !== "string") throw Error();
      const token = value.trim().replace(/^PLAYWRIGHT_MCP_EXTENSION_TOKEN=/, "");
      if (!/^[A-Za-z0-9_-]{32,128}$/.test(token)) throw Error();
      tokens.set(id, token);
    }
    return tokens;
  } catch {
    throw Error("Token Playwright non valido. Controlla il profilo e sostituisci o rimuovi il token in Modifica.");
  }
}

export function extensionEnv(tokens, configured, resolved) {
  if (configured?.kind !== "chrome" || resolved.kind !== "chrome" ||
      !configured.name || configured.name !== resolved.name) return {};
  const token = tokens.get(resolved.name);
  return token ? { PLAYWRIGHT_MCP_EXTENSION_TOKEN: token } : {};
}

export function redact(value, tokens) {
  if (!tokens.size || value == null) return value;
  let json = JSON.stringify(value);
  for (const token of tokens.values()) json = json.replaceAll(token, "[redacted]");
  return JSON.parse(json);
}
