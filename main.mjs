// JSON cleanup: keep the first record for each id, then sort the
// survivors by ascending numeric id. Records are kept as the exact
// objects JSON.parse produced, so every field is preserved untouched.
import { readFileSync } from "node:fs";

// Valid input is a JSON array (possibly empty); the guard also maps
// an empty or whitespace-only stdin to [] instead of a parse error.
const input = readFileSync(0, "utf8");
const records = /\S/.test(input) ? JSON.parse(input) : [];

// One pass: a Map keyed by id, set only when the id is unseen, so the
// first occurrence wins and later duplicates are dropped as read.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) {
    firstById.set(record.id, record);
  }
}

// Compare ids directly instead of subtracting: at the safe-integer
// extremes a subtraction is no longer exact, while this always
// returns exactly -1, 0, or 1 -- and negatives order numerically,
// never lexicographically ("-10" before "-2" before "1").
const cleaned = [...firstById.values()].sort(
  (a, b) => (a.id > b.id) - (a.id < b.id),
);
process.stdout.write(JSON.stringify(cleaned) + "\n");
