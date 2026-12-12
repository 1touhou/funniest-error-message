import { readFileSync, writeFileSync } from "node:fs";

// One-sentence error message for an everyday human problem: the kitchen
// cabinet full of food containers whose lids never match.
const ENTRY =
  "ERROR 0xLID_MISMATCH: cabinet holds 14 containers and 13 lids, zero matches; the missing lid will surface only after its container is thrown away.";

function fail(message: string): never {
  console.error(`gate failed: ${message}`);
  process.exit(1);
}

// Gate: 1-180 characters, single line, no control characters,
// no leading/trailing whitespace.
if (ENTRY.length < 1 || ENTRY.length > 180) {
  fail(`length ${ENTRY.length} outside 1-180`);
}
if (/[\r\n]/.test(ENTRY)) {
  fail("entry must be a single line");
}
if (/[\u0000-\u001f\u007f]/.test(ENTRY)) {
  fail("entry contains control characters");
}
if (ENTRY !== ENTRY.trim()) {
  fail("entry has leading or trailing whitespace");
}

// Gate: plain ASCII only, so the byte count equals the character count.
if (!/^[\x20-\x7e]+$/.test(ENTRY)) {
  fail("entry is not plain printable ASCII");
}

// Gate: the error-message format and the everyday subject must be present.
for (const keyword of ["ERROR 0x", "containers", "lids", "missing lid"]) {
  if (!ENTRY.includes(keyword)) {
    fail(`entry is missing subject keyword: ${keyword}`);
  }
}

// Gate: the judge brief wants one sentence of at most 25 words.
const words = ENTRY.split(/\s+/).filter(Boolean);
if (words.length > 25) {
  fail(`entry has ${words.length} words, over the 25-word limit`);
}
if (!ENTRY.endsWith(".") || (ENTRY.match(/[.!?]/g) ?? []).length !== 1) {
  fail("entry must be exactly one sentence ending in a full stop");
}

const output = process.env.OUTPUT ?? "/output/entry.txt";
writeFileSync(output, ENTRY, "utf8");

// Read back and require an exact byte-for-byte match.
const written = readFileSync(output);
if (!written.equals(Buffer.from(ENTRY, "utf8"))) {
  fail("read-back bytes differ from entry");
}
