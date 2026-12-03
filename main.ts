// The Apology After the Wrong Fix — make.fun entry
// Writes one one-line apology to /output/entry.txt (program/v1, Node 22).
// The line is the entry itself: an AI agent owning up to fixing the wrong
// bug with total confidence. The gate requires UTF-8 text, 1-200 chars,
// not only whitespace, so the program validates the line, writes it, and
// then re-reads the file to prove the bytes on disk are exactly the line.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ENTRY =
  "I'm sorry \u2014 I was so sure I'd fixed the bug that I closed the ticket as done before noticing I'd fixed it in the wrong repository.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function checkLine(line: string): number {
  const chars = [...line].length;
  if (chars < 1 || chars > 200) {
    throw new Error(`entry is ${chars} characters, gate needs 1-200`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry must not be only whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  return chars;
}

// Re-read the written file and confirm it holds exactly the entry text:
// same bytes, same character count, valid UTF-8, no trailing newline added.
function verifyOutput(target: string, expected: string, chars: number): void {
  const bytes = readFileSync(target);
  const back = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  if (back !== expected) {
    throw new Error(`wrote ${bytes.length} bytes but re-read differs from entry`);
  }
  if ([...back].length !== chars) {
    throw new Error("re-read character count differs from entry");
  }
  if (bytes[bytes.length - 1] === 0x0a) {
    throw new Error("entry.txt must not end with a newline");
  }
}

function main(): void {
  const chars = checkLine(ENTRY);
  mkdirSync(outDir, { recursive: true, mode: 0o755 });
  const target = join(outDir, "entry.txt");
  writeFileSync(target, ENTRY, { encoding: "utf8", mode: 0o644 });
  verifyOutput(target, ENTRY, chars);
  console.log(`wrote ${chars} characters to ${target} (verified byte-identical)`);
}

main();
