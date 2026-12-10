// Node resolve hook: maps "@/x" to src/x.ts and adds ".ts" to extension-less relative imports.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");

function withTs(file) {
  for (const candidate of [file, `${file}.ts`, `${file}.tsx`, path.join(file, "index.ts")]) {
    if (existsSync(candidate) && !candidate.endsWith(path.sep)) {
      try {
        if (!candidate.endsWith(".ts") && !candidate.endsWith(".tsx") && existsSync(path.join(candidate, "index.ts")))
          continue;
      } catch {}
      return candidate;
    }
  }
  return null;
}

export async function resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) {
    const file = withTs(path.join(root, specifier.slice(2)));
    if (file) return next(pathToFileURL(file).href, context);
  }
  if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    const base = path.dirname(fileURLToPath(context.parentURL));
    const file = withTs(path.resolve(base, specifier));
    if (file) return next(pathToFileURL(file).href, context);
  }
  return next(specifier, context);
}
