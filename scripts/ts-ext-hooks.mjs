import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Test-only resolve & load hooks for `npm test` and `npm run test:consult-contract`.
 *
 * Resolves:
 *  - `@/...` workspace path aliases -> `<repo>/...(.ts)`
 *  - extensionless relative `./foo` / `../foo` -> `.ts`
 *  - `.json` imports without explicit `with { type: "json" }` attributes in Node 22 ESM
 */
export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const sub = specifier.slice(2);
    const candidates = [
      join(REPO_ROOT, sub),
      join(REPO_ROOT, `${sub}.ts`),
      join(REPO_ROOT, `${sub}.tsx`),
    ];
    for (const c of candidates) {
      if (existsSync(c)) {
        return { url: pathToFileURL(c).href, shortCircuit: true };
      }
    }
  }

  if (
    context.parentURL &&
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    !/\.[cm]?[jt]sx?$/.test(specifier) &&
    !specifier.endsWith(".json")
  ) {
    const ts = new URL(`${specifier}.ts`, context.parentURL);
    if (existsSync(fileURLToPath(ts))) {
      return { url: ts.href, shortCircuit: true };
    }
  }

  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json")) {
    const raw = readFileSync(fileURLToPath(url), "utf8");
    return {
      format: "json",
      source: raw,
      shortCircuit: true,
    };
  }
  return nextLoad(url, context);
}
