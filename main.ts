// JSON Cleanup Sprint: One Program, Perfect Output — make.fun entry.
// Writes the entry program (the text the judge weighs) to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set, for
// local checks). Deterministic: no network, no randomness, no clock.
// Node standard library only.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY = `// JSON cleanup: first record per id wins, sorted by numeric id.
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

process.stdout.write(JSON.stringify(sorted) + "\\n");`;

function selfCheck(text: string): void {
  const chars = [...text].length;
  // Gate: 1-1000 characters; the trailing newline written below counts.
  if (chars < 1 || chars + 1 > 1000)
    throw new Error(`gate: ${chars} chars, need 1-999`);
  if (!text.trim()) throw new Error("gate: whitespace only");
  // The entry must be the whole program: stdin in, first-wins Map,
  // exact numeric comparator, JSON array out, stdlib only, no logging.
  const required = [
    'import { readFileSync } from "node:fs";',
    'JSON.parse(readFileSync(0, "utf8"))',
    "if (!firstById.has(record.id)) firstById.set(record.id, record);",
    "a.id < b.id ? -1 : a.id > b.id ? 1 : 0",
    'process.stdout.write(JSON.stringify(sorted) + "\\n");',
  ];
  for (const term of required) {
    if (!text.includes(term)) throw new Error(`missing: ${term}`);
  }
  // No logging, no CommonJS; "a.id - b.id" may appear only in the
  // comment explaining why the comparator avoids subtraction.
  for (const banned of ["console.log", "require("]) {
    if (text.includes(banned)) throw new Error(`banned in entry: ${banned}`);
  }
}

selfCheck(ENTRY);
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), ENTRY + "\n", "utf8");
console.log(`wrote ${[...ENTRY].length} chars to ${join(outDir, "entry.txt")}`);
