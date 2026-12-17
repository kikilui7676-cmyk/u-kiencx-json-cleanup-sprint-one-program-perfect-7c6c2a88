import sys
import json


def main():
    raw = sys.stdin.buffer.read()
    if not raw.strip():
        sys.stdout.buffer.write(b"[]\n")
        return
    records = json.loads(raw)
    seen = {}
    seen_get = seen.get
    for record in records:
        rid = record["id"]
        if seen_get(rid) is None:
            seen[rid] = record
    survivors = [record for _, record in sorted(seen.items())]
    out = json.dumps(survivors, separators=(",", ":"), ensure_ascii=False)
    sys.stdout.buffer.write(out.encode("utf-8"))
    sys.stdout.buffer.write(b"\n")


if __name__ == "__main__":
    main()
