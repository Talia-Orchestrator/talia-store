import { argumentsFor } from "./profiles.mjs";
const pattern = /^[a-z][a-z0-9_-]{0,39}$/;
export function profilePolicy(list = "", preferred = "", strict = "") {
  const profiles = new Map();
  for (const entry of list.split(";")) {
    if (!entry.trim()) continue;
    const [alias, value, ...extra] = entry
      .split("=")
      .map((part) => part.trim());
    if (!pattern.test(alias) || !value || extra.length || profiles.has(alias))
      throw Error(
        "Alias non valido o duplicato. Esempio: social=Social; lavoro=chrome:Profile 1",
      );
    const profile = value.startsWith("chrome:")
      ? { kind: "chrome", name: value.slice(7) }
      : { kind: "dedicated", name: value };
    argumentsFor(profile);
    if (
      [...profiles.values()].some(
        (p) =>
          p.kind === profile.kind &&
          p.name.normalize().toLowerCase() ===
            profile.name.normalize().toLowerCase(),
      )
    )
      throw Error("Profilo associato a più alias");
    profiles.set(alias, profile);
  }
  if (!profiles.size)
    profiles.set("talia", { kind: "dedicated", name: "Talia" });
  const fallback = preferred.trim() || (profiles.has("talia") ? "talia" : "");
  if (fallback && !profiles.has(fallback))
    throw Error("Alias predefinito assente dalla lista");
  if (!["", "yes", "no"].includes(strict))
    throw Error("Usa yes oppure no per la richiesta del profilo");
  const required = strict === "yes" || !fallback;
  return {
    aliases: [...profiles.keys()],
    required,
    resolve(value) {
      const key = value === undefined && !required ? fallback : value;
      if (!profiles.has(key))
        throw Error(
          "Profilo assente o non autorizzato. Chiedi all’utente quale alias usare.",
        );
      return { key, profile: profiles.get(key) };
    },
  };
}
