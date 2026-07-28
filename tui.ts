import * as p from "@clack/prompts";
import { spawnSync } from "node:child_process";
import { readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(fileURLToPath(import.meta.url));

// ── Folder navigation ─────────────────────────────────────────────────────────

async function selectScript(): Promise<string | symbol> {
  let currentPath = "";

  while (true) {
    const dir = join(ROOT, "scripts", currentPath);
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );

    const options: { value: string; label: string }[] = [];

    if (currentPath) {
      options.push({ value: "__back__", label: "← back" });
    }

    for (const entry of entries) {
      if (entry.isDirectory()) {
        const value = currentPath ? `${currentPath}/${entry.name}` : entry.name;
        options.push({ value: `__dir__${value}`, label: `${entry.name}/` });
      }
    }

    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith(".ts")) {
        const name = entry.name.slice(0, -3);
        const value = currentPath ? `${currentPath}/${name}` : name;
        options.push({ value, label: name });
      }
    }

    const message = currentPath ? `scripts/${currentPath}/` : "scripts/";
    const selected = await p.select({ message, options });

    if (p.isCancel(selected)) return selected;

    const value = selected as string;

    if (value === "__back__") {
      currentPath = currentPath.includes("/")
        ? currentPath.slice(0, currentPath.lastIndexOf("/"))
        : "";
    } else if (value.startsWith("__dir__")) {
      currentPath = value.slice("__dir__".length);
    } else {
      return value;
    }
  }
}

// ── Per-script option prompts ─────────────────────────────────────────────────
// Add an entry here whenever a script grows new flags.

type OptionFn = () => Promise<string[] | symbol>;

const SCRIPT_OPTIONS: Record<string, OptionFn> = {
  "economy/skill-gem-prices": async () => {
    const args: string[] = [];

    const threshold = await p.text({
      message: "Chaos threshold",
      placeholder: "25",
      defaultValue: "25",
      validate: (v: string | undefined) =>
        !v || isNaN(parseFloat(v)) || parseFloat(v) < 0
          ? "Must be a non-negative number"
          : undefined,
    });
    if (p.isCancel(threshold)) return threshold;
    if (String(threshold) !== "25") args.push("-t", String(threshold));

    const corrupted = await p.confirm({
      message: "Include corrupted gems?",
      initialValue: false,
    });
    if (p.isCancel(corrupted)) return corrupted;
    if (corrupted) args.push("--corrupted");

    const all = await p.confirm({
      message: "Include all gems? (default: Divine Font transfigured only)",
      initialValue: false,
    });
    if (p.isCancel(all)) return all;
    if (all) args.push("--all");

    return args;
  },
};

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  p.intro("poe-tools");

  const scriptName = await selectScript();

  if (p.isCancel(scriptName)) {
    p.cancel("Cancelled.");
    process.exit(0);
  }

  let extraArgs: string[] = [];

  const optionFn = SCRIPT_OPTIONS[scriptName as string];
  if (optionFn) {
    const result = await optionFn();
    if (p.isCancel(result)) {
      p.cancel("Cancelled.");
      process.exit(0);
    }
    extraArgs = result as string[];
  }

  const cmd = ["scripts/" + scriptName + ".ts", ...extraArgs].join(" ");
  p.outro("Running: " + cmd);

  spawnSync("npx", ["tsx", `scripts/${scriptName}.ts`, ...extraArgs], {
    stdio: "inherit",
    cwd: ROOT,
  });
}

main().catch(err => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
