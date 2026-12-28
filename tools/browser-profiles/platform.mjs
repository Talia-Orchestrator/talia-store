import { homedir } from "node:os";
import { join, win32 } from "node:path";

export function pathsFor(platform, home, local) {
  if (platform === "win32") {
    const base = local || win32.join(home, "AppData", "Local");
    return {
      folder: win32.join(base, "Talia Browser MCP"),
      chromeState: win32.join(base, "Google", "Chrome", "User Data", "Local State"),
    };
  }
  const linux = platform === "linux";
  const support = join(home, "Library/Application Support");
  return {
    folder: linux ? join(home, ".local/share/talia-browser-mcp") : join(support, "Talia Browser MCP"),
    chromeState: linux ? join(home, ".config/google-chrome/Local State") : join(support, "Google/Chrome/Local State"),
  };
}
export const { folder, chromeState } = pathsFor(process.platform, homedir(), process.env.LOCALAPPDATA);

// MCP non eredita la sessione grafica Linux. Non copiare token o altre variabili.
export function displayEnv(platform = process.platform, env = process.env) {
  if (platform !== "linux") return {};
  const keys = ["DISPLAY", "XAUTHORITY", "WAYLAND_DISPLAY", "XDG_RUNTIME_DIR", "XDG_SESSION_TYPE"];
  return Object.fromEntries(keys.filter(key => env[key]).map(key => [key, env[key]]));
}
