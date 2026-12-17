// JSON cleanup: keep the first record per id, sort survivors by
// ascending numeric id, write the array back out.
//
// Reads the whole of stdin as one JSON array. Records are objects
// with an `id` field; every other field is preserved untouched.

type Rec = { id: number; [key: string]: unknown };

function cleanup(records: Rec[]): Rec[] {
  const firstById = new Map<number, Rec>();
  for (const rec of records) {
    // Records are objects, never undefined, so one lookup decides:
    // absent id -> this record is the first and wins.
    if (firstById.get(rec.id) === undefined) {
      firstById.set(rec.id, rec);
    }
  }
  const survivors = Array.from(firstById.values());
  // Compare, don't subtract: subtraction rounds distinct huge ids
  // (past 2^53) to a zero difference and leaves them unordered.
  survivors.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  return survivors;
}

function main(): void {
  // Collect raw chunks and decode once at the end; appending to a
  // growing string re-copies the prefix on every chunk.
  const chunks: Buffer[] = [];
  process.stdin.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });
  process.stdin.on("end", () => {
    const input = Buffer.concat(chunks).toString("utf8");
    const records = JSON.parse(input) as Rec[];
    const out = cleanup(records);
    process.stdout.write(JSON.stringify(out) + "\n");
  });
}

main();
