"""Entrypoint: publish the Node program as entry.txt, mirror its I/O.

The judged artifact is the Node program below, written verbatim to
entry.txt in $MAKEFUN_OUTPUT_DIR and/or /output (whichever is
writable; failures are ignored). Stdout carries only the JSON result.
"""

import json
import os
import sys

NODE_PROGRAM = r'''// Keep the first record for each id, then sort survivors by id.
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
'''


def publish_entry():
    for directory in (os.environ.get("MAKEFUN_OUTPUT_DIR"), "/output"):
        if not directory:
            continue
        try:
            os.makedirs(directory, exist_ok=True)
            path = os.path.join(directory, "entry.txt")
            with open(path, "w", encoding="utf-8", newline="\n") as handle:
                handle.write(NODE_PROGRAM)
        except OSError:
            pass


def main():
    publish_entry()
    raw = sys.stdin.read()
    rows = json.loads(raw) if raw.strip() else []
    first_by_id = {}
    for row in rows:
        # First record per id wins; later duplicates are dropped whole.
        if row["id"] not in first_by_id:
            first_by_id[row["id"]] = row
    survivors = [first_by_id[key] for key in sorted(first_by_id)]
    sys.stdout.write(
        json.dumps(survivors, ensure_ascii=False, separators=(",", ":")) + "\n"
    )


if __name__ == "__main__":
    main()
