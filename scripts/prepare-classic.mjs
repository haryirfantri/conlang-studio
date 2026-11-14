/* Editable classic sources live outside the distribution directory. */
import { cpSync, mkdirSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve, dirname } from "node:path";
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const source = resolve(root, "src/classic"),
  dist = resolve(root, "dist");
mkdirSync(dist, { recursive: true });
for (const entry of readdirSync(source, { withFileTypes: true })) {
  if (!entry.isFile() || !/^.*\.(js|css)$/.test(entry.name))
    throw Error("Unexpected classic source: " + entry.name);
  cpSync(resolve(source, entry.name), resolve(dist, entry.name));
}
console.log(
  "Prepared classic distribution modules without changing script order.",
);
