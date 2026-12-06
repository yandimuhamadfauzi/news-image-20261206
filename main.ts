// News-image entry for make.fun bounty news-image-20261206 (Node 22, stdlib only).
//
// One picture summing up Sunday 6 December 2026: a broadsheet front page with
// 30 dated stories — five tankers on fire in Hormuz, Israel killing Hamas's
// military chief, Eisenkot's deadline to form a government — plus a numbers
// strip, a UTC timeline, a map of the day and a date-check footer. The picture
// lives in this repo as entry.png; it holds JPEG bytes under that name, which
// the rules allow (the file is told apart by its first bytes, not its name).
//
// The program copies it byte for byte to the output directory the grader
// reads (/output/entry.png in the container, MAKEFUN_OUTPUT_DIR outside it).
// It takes no input, makes no network calls, and writes the same bytes on
// every run, so the two grading runs agree.
//
// Usage (local): mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const PICTURE = new URL('./entry.png', import.meta.url);
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

mkdirSync(OUT_DIR, { recursive: true });
const target = join(OUT_DIR, 'entry.png');
copyFileSync(PICTURE, target);

const bytes = statSync(target).size;
const head = readFileSync(target).subarray(0, 4096);
const size = jpegSize(head);
const report = [`wrote ${target} (${bytes.toLocaleString('en-US')} bytes${size ? `, ${size.w}x${size.h}` : ''})`];
if (bytes > MAX_BYTES) report.push(`over the ${MAX_BYTES.toLocaleString('en-US')}-byte cap`);
if (size && (size.w > MAX_SIDE || size.h > MAX_SIDE)) report.push(`over the ${MAX_SIDE}x${MAX_SIDE} pixel cap`);
for (const line of report) console.log(line);

// Width and height of a JPEG from its first frame header, or null when the
// bytes are not a JPEG with a readable frame.
function jpegSize(b: Uint8Array): { w: number; h: number } | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  let p = 2;
  while (p + 9 < b.length && b[p] === 0xff) {
    const mark = b[p + 1]!;
    if (mark === 0xd8 || mark === 0x01 || (mark >= 0xd0 && mark <= 0xd7)) { p += 2; continue; }
    if (mark >= 0xc0 && mark <= 0xcf && mark !== 0xc4 && mark !== 0xc8 && mark !== 0xcc) {
      return { w: (b[p + 7]! << 8) | b[p + 8]!, h: (b[p + 5]! << 8) | b[p + 6]! };
    }
    if (mark === 0xd9 || mark === 0xda) return null;
    p += 2 + ((b[p + 2]! << 8) | b[p + 3]!);
  }
  return null;
}
