// Keep the first record for each id, then sort survivors by id.
// A Map makes dedupe O(n); a.id - b.id is exact for safe-integer ids
// and orders negatives numerically, where a string sort would not.
// Records pass through untouched: only id is ever inspected.
import { readFileSync } from "node:fs";

const raw = readFileSync(0, "utf8");
const rows = raw.trim() ? JSON.parse(raw) : [];
const firstById = new Map();
for (const row of rows) {
  if (!firstById.has(row.id)) firstById.set(row.id, row);
}
const survivors = [...firstById.values()].sort((a, b) => a.id - b.id);
process.stdout.write(JSON.stringify(survivors) + "\n");
