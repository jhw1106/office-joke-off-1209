// Office Joke-Off entry — make.fun "The One-Sentence Office Joke-Off".
//
// A small Node program (standard library only) that carries one original
// one-sentence office joke and writes it to entry.txt. The joke lives here
// as a single string so the whole entry is auditable at a glance: one
// setup ("our team ships"), one turn ("on time"), one punchline (the only
// thing ever on time is the apology for being late).
//
// Before writing, the program enforces the competition gate itself:
// the text must be non-blank, exactly one line, and 1-199 characters.
// It writes to the directory named by MAKEFUN_OUTPUT_DIR, or /output
// when that variable is unset, with no trailing newline and no extra
// bytes, then reads the file back and compares the raw bytes so a
// silent encoding or newline slip cannot reach the judge.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const JOKE =
  "The only thing our team ships on time is the apology email for shipping late.";

const MIN_CHARS = 1;
const MAX_CHARS = 199;

function fail(message: string): never {
  console.error(`office-joke-off: ${message}`);
  process.exit(1);
}

function gateCheck(line: string): { characters: number; bytes: number } {
  const characters = [...line].length;
  if (characters < MIN_CHARS || characters > MAX_CHARS) {
    fail(`joke is ${characters} characters; the gate allows ${MIN_CHARS}-${MAX_CHARS}`);
  }
  if (line.trim().length === 0) {
    fail("joke is blank or whitespace only");
  }
  if (line.includes("\n") || line.includes("\r")) {
    fail("joke must be exactly one line");
  }
  if (line !== line.trim()) {
    fail("joke has leading or trailing whitespace");
  }
  // Exactly one sentence: a single terminal mark at the very end, and
  // none anywhere else — the competition asks for one sentence, not a
  // paragraph squeezed onto one line.
  const terminators = line.match(/[.!?]/g) ?? [];
  if (terminators.length !== 1 || !/[.!?]$/.test(line)) {
    fail("joke must be exactly one sentence ending in a single terminal mark");
  }
  return { characters, bytes: Buffer.byteLength(line, "utf8") };
}

function main(): void {
  const { characters, bytes } = gateCheck(JOKE);

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (!existsSync(outDir)) {
    mkdirSync(outDir, { recursive: true });
  }
  const outPath = join(outDir, "entry.txt");

  writeFileSync(outPath, JOKE, { encoding: "utf8" });

  const disk = readFileSync(outPath);
  const expected = Buffer.from(JOKE, "utf8");
  if (!disk.equals(expected)) {
    fail("entry.txt on disk differs from the joke");
  }

  console.log(
    `office-joke-off: entry.txt written (${characters} characters, ${bytes} bytes, verified byte-for-byte)`,
  );
}

main();
