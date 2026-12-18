# JSON Cleanup Sprint: One Program, Perfect Output

[![make.fun · u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![rank](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/aangerk/json-cleanup-20261218/rank.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)
[![reward](https://make.fun/badge/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88/aangerk/json-cleanup-20261218/reward.svg)](https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88)

A Node.js 22 program (standard library only) that reads a JSON array
of objects from stdin, keeps the first record for each `id`, sorts the
survivors by ascending numeric `id`, and writes the resulting JSON
array to stdout with every field preserved. See the bounty:
https://make.fun/bounty/u-kiencx-json-cleanup-sprint-one-program-perfect-7c6c2a88

## The entry (872 characters; 873 with the trailing newline)

The text `main.ts` writes to `/output/entry.txt` is the program
itself:

```js
// JSON cleanup: first record per id wins, sorted by numeric id.
// Node.js 22, standard library only: stdin in, stdout out.
import { readFileSync } from "node:fs";

const records = JSON.parse(readFileSync(0, "utf8"));

// One pass: a Map keyed by id keeps the first record seen; later
// duplicates are dropped with their data, never merged. Whole
// objects are stored untouched, so every field survives.
const firstById = new Map();
for (const record of records) {
  if (!firstById.has(record.id)) firstById.set(record.id, record);
}

// Numeric ascending order, negatives before zero. Comparing with
// < and > (not a.id - b.id) stays exact for ids near
// Number.MAX_SAFE_INTEGER, where subtraction loses precision.
const sorted = [...firstById.values()].sort((a, b) =>
  a.id < b.id ? -1 : a.id > b.id ? 1 : 0
);

process.stdout.write(JSON.stringify(sorted) + "\n");
```

## Why this program

- **First record wins, whole and untouched:** one pass indexes
  records in a `Map` by `id` and only sets an id the first time it
  appears, so a later duplicate carrying different data is dropped
  entirely — never merged, never patched — and the surviving object
  keeps every field exactly as parsed.
- **Numeric order at the extremes:** the comparator uses `<` / `>`
  rather than `a.id - b.id`, so negative ids sort before zero and
  ids near `Number.MAX_SAFE_INTEGER` (and its negative) order
  exactly, with no subtraction precision loss and no string sort.
- **Efficient, nothing quadratic:** a single O(n) pass to index by
  id, then one sort of the m survivors — O(n + m log m) overall,
  no repeated scans, no needless copies of record data.
- **Output discipline:** synchronous stdin read via `node:fs` (the
  only import), and stdout receives exactly the resulting JSON
  array plus a newline — no logging, no extra noise. An empty
  array in gives `[]` out.

## The wrapper (`main.ts`)

Writes the entry above to `/output/entry.txt` (or
`$MAKEFUN_OUTPUT_DIR/entry.txt` when that variable is set, for local
checks). Node standard library only (`node:fs`, `node:path`), no
network, no randomness, no clock — fully deterministic, with a
self-check that the entry is 1–999 characters (872, or 873 with the
trailing newline, inside the 1–1000 gate) and contains the stdin
read, the first-wins `Map` guard, the exact comparator, and the
JSON-array write, with no logging calls.

## Run

```sh
node main.ts   # writes /output/entry.txt
echo '[{"id":2,"v":"b"},{"id":-1},{"id":2,"v":"dup"}]' | node --input-type=module -e "$(cat /output/entry.txt)"
# [{"id":-1},{"id":2,"v":"b"}]
```

## Tests

- The embedded program itself was run on: `[]` → `[]`; duplicates
  with different data (first kept, later fields not merged);
  negatives, zero, and `±9007199254740991` / `±9007199254740990`
  in exact numeric order; nested objects/arrays, `null`, booleans
  and unicode strings preserved field for field; whitespace-padded
  input.
- 200 randomized trials (ids drawn from negatives, zero, small
  positives and both safe-integer extremes, every record carrying
  distinct data) all matched a first-wins-then-sort reference.
- Two wrapper runs into separate temporary output directories
  produce byte-identical `entry.txt` (873 bytes/chars, sha256 in
  `STATUS.md`), inside the 1–1000 character gate.

## License

MIT — see LICENSE.
