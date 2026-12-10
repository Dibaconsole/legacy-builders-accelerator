// Exports the shared domain data (form schema, rubric, curriculum, onboarding, seed) to the
// Laravel backend repository so both sides validate against the same definitions.
// Usage: npm run export:backend-data
// The backend folder defaults to ../legacy-builders-accelerator-backend (override with BACKEND_DIR).
import { register } from "node:module";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
register(pathToFileURL(path.join(here, "ts-alias-loader.mjs")).href);

const src = (p) => pathToFileURL(path.join(here, "..", "src", p)).href;
const { applicationSections, documentKindOptions } = await import(src("data/application-form.ts"));
const { admissionsRubric } = await import(src("data/admissions.ts"));
const { onboardingSteps, requiredSteps, selfServiceSteps } = await import(src("data/onboarding.ts"));
const { createSeed, buildSprints } = await import(src("data/seed.ts"));
const { roles, permissions, rolePermissions } = await import(src("constants/roles.ts"));

const backendDir = path.resolve(process.env.BACKEND_DIR ?? path.join(here, "..", "..", "legacy-builders-accelerator-backend"));
if (!existsSync(path.join(backendDir, "artisan"))) {
  console.error(`Laravel backend not found in ${backendDir}. Set BACKEND_DIR=/path/to/backend.`);
  process.exit(1);
}
const out = path.join(backendDir, "resources", "data");
mkdirSync(out, { recursive: true });
const write = (name, data) => writeFileSync(path.join(out, name), JSON.stringify(data, null, 2) + "\n");

write("application-form.json", applicationSections);
write("document-kinds.json", documentKindOptions.map((o) => o.value));
write("admissions-rubric.json", admissionsRubric);
write("onboarding.json", { steps: onboardingSteps, required: requiredSteps, selfService: selfServiceSteps });
write("curriculum.json", buildSprints());
write("roles.json", { roles, permissions, rolePermissions });
write("seed.json", createSeed());
console.log(`Exported backend data to ${out}`);
